// Fetches live student opportunities from open JSON endpoints (Unstop, Devfolio, Devpost)
// and normalizes them into SetuPath's schema. Used by both Vite dev middleware and Vercel /api/live.

const FETCH_TIMEOUT_MS = 5500;

async function fetchJson(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: {
        "User-Agent": "SetuPath/1.0 (Student Opportunity Aggregator)",
        Accept: "application/json",
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

function isoDateOnly(raw) {
  if (!raw) return null;
  const str = String(raw).trim();
  const ymd = str.match(/^(\d{4}-\d{2}-\d{2})/);
  if (ymd) return ymd[1];
  const d = new Date(`${str} 12:00:00 UTC`);
  if (!Number.isNaN(d.getTime())) return d.toISOString().slice(0, 10);
  const fallback = new Date(str);
  if (Number.isNaN(fallback.getTime())) return null;
  return fallback.toISOString().slice(0, 10);
}

function stripHtml(text = "") {
  return String(text).replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

function inferEducationLevels(filters = [], title = "") {
  const blob = `${filters.join(" ")} ${title}`.toLowerCase();
  const levels = new Set();
  if (/11|12|school|xii|junior college/.test(blob)) levels.add("Class 11-12");
  if (/diploma|polytechnic/.test(blob)) levels.add("Diploma");
  if (/undergraduate|b\.?tech|b\.?e|bachelor|college|ug\b|engineering students/.test(blob))
    levels.add("Undergraduate (UG)");
  if (/postgraduate|m\.?tech|master|pg\b|mba/.test(blob)) levels.add("Postgraduate");
  if (levels.size === 0) return ["All"];
  return Array.from(levels);
}

function inferStreams(filters = [], title = "") {
  const blob = `${filters.join(" ")} ${title}`.toLowerCase();
  const streams = new Set();
  if (/engineer|tech|hackathon|code|coding|software|ai|ml|data|computer|dev|web|app/.test(blob))
    streams.add("Engineering & Tech");
  if (/science|physics|chem|bio|research|math/.test(blob)) streams.add("Science");
  if (/arts|commerce|management|business|marketing|finance|design|reel/.test(blob))
    streams.add("Arts & Commerce");
  if (/medical|pharma|health|mbbs|nursing/.test(blob)) streams.add("Medical & Allied");
  if (streams.size === 0) return ["All"];
  return Array.from(streams);
}

function inferStates(locations = [], region = "") {
  const blob = `${locations.join(" ")} ${region}`.toLowerCase();
  if (!blob || /online|wfh|remote|all india|india/.test(blob)) {
    if (/maharashtra|pune|mumbai|nagpur|nashik|aurangabad|thane|achalpur|kolhapur/.test(blob)) {
      return ["Maharashtra", "All India"];
    }
    return ["All India"];
  }
  if (/maharashtra|pune|mumbai|nagpur|nashik|aurangabad|thane|achalpur|kolhapur/.test(blob)) {
    return ["Maharashtra"];
  }
  return ["Other States"];
}

function formatUnstopBenefit(item, category) {
  const jd = item.jobDetail;
  if (jd) {
    if (jd.paid_unpaid === "unpaid") return "Unpaid / Experience & certificate";
    if (jd.min_salary && jd.max_salary) {
      const unit = jd.pay_in ? `/${jd.pay_in.replace(/ly$/, "")}` : "";
      return `₹${Number(jd.min_salary).toLocaleString("en-IN")} – ₹${Number(jd.max_salary).toLocaleString("en-IN")}${unit}`;
    }
    if (jd.min_salary) {
      return `₹${Number(jd.min_salary).toLocaleString("en-IN")} ${jd.pay_in || "stipend"}`;
    }
    if (jd.paid_unpaid === "paid") return "Paid stipend (see official listing)";
  }
  if (Array.isArray(item.prizes) && item.prizes.length > 0) {
    const topCash = item.prizes.reduce((max, p) => Math.max(max, Number(p.cash) || 0), 0);
    if (topCash > 0) {
      return `Winner prize ₹${topCash.toLocaleString("en-IN")}+ & certificates`;
    }
    if (item.prizes[0]?.others) return item.prizes[0].others;
  }
  if (category === "Fellowship") return "Research grant / fellowship support";
  if (category === "Scholarship") return "Scholarship support & mentorship";
  return "Prizes, certificates & recognition (see portal)";
}

function normalizeUnstop(item, defaultCategory) {
  const title = stripHtml(item.title);
  if (!title || /post[- ]?doctoral|phd/i.test(title)) return null;
  const rawFilters = (item.filters || []).map((f) => f?.name || "").filter(Boolean);
  const category =
    /fellowship/i.test(title) && defaultCategory === "Scholarship"
      ? "Fellowship"
      : defaultCategory;
  const deadline = isoDateOnly(item.regnRequirements?.end_regn_dt || item.end_date);
  if (!deadline) return null;

  const locs = Array.isArray(item.jobDetail?.locations) ? item.jobDetail.locations : [];
  const org = stripHtml(item.organisation?.name || "Unstop Partner");
  const url = item.public_url
    ? `https://unstop.com/${String(item.public_url).replace(/^\/+/, "")}`
    : "https://unstop.com/";

  const docs =
    category === "Internship"
      ? ["resume", "marks"]
      : category === "Competition"
        ? ["idea", "admission"]
        : ["marks", "admission", "income"];

  return {
    id: `live-unstop-${item.id}`,
    title,
    category,
    provider: org,
    sourceLabel: "Unstop Live",
    verifiedDate: "Live API",
    isLive: true,
    deadlineDate: deadline,
    statusBadge: "Open Live",
    benefitText: formatUnstopBenefit(item, category),
    educationLevels: inferEducationLevels(rawFilters, title),
    streams: inferStreams(rawFilters, title),
    states: inferStates(locs, item.region),
    maxIncomeLakh: null,
    firstGenBoost: item.region === "online" || item.jobDetail?.type === "wfh",
    eligibilityBullets: [
      `Live listing via Unstop (${item.region === "online" ? "Online / Remote" : locs.join(", ") || "India"}).`,
      rawFilters.length
        ? `Target eligibility tags: ${rawFilters.slice(0, 4).join(", ")}.`
        : "Check course, year of study, and submission rules on the official Unstop page.",
      "Review full terms and registration cutoff directly on Unstop before applying.",
    ],
    docKeys: docs,
    steps: [
      "Open the official Unstop listing and review full eligibility criteria.",
      category === "Competition"
        ? "Register solo or with a team as required by the organizer."
        : "Prepare your résumé / academic records in PDF format.",
      "Submit your entry before the live countdown closes.",
    ],
    officialUrl: url,
  };
}

function normalizeDevfolio(h) {
  const title = stripHtml(h.name);
  if (!title || !h.slug) return null;
  const deadline = isoDateOnly(h.apply_by || h.ends_at || h.starts_at);
  if (!deadline) return null;
  const todayIso = new Date().toISOString().slice(0, 10);
  if (deadline < todayIso) return null;

  const place = h.is_online
    ? "Online (Open to All India)"
    : [h.city, h.state].filter(Boolean).join(", ") || h.location || "India";
  const states =
    h.is_online || /maharashtra|pune|mumbai|nagpur/i.test(place)
      ? h.is_online
        ? ["All India"]
        : ["Maharashtra"]
      : ["Other States"];

  return {
    id: `live-devfolio-${h.slug}`,
    title,
    category: "Competition",
    provider: "Devfolio Hackathon",
    sourceLabel: "Devfolio Live",
    verifiedDate: "Live API",
    isLive: true,
    deadlineDate: deadline,
    statusBadge: "Open Live",
    benefitText: h.tagline
      ? `${stripHtml(h.tagline)} (${place})`
      : `Hackathon prizes & mentorship (${place})`,
    educationLevels: ["Undergraduate (UG)", "Diploma", "Postgraduate"],
    streams: ["Engineering & Tech"],
    states,
    maxIncomeLakh: null,
    firstGenBoost: Boolean(h.is_online),
    eligibilityBullets: [
      `Mode / Location: ${place}.`,
      "Open to student developers and builders on Devfolio.",
      "Verify team size rules, track themes, and submission timeline on Devfolio.",
    ],
    docKeys: ["idea", "resume"],
    steps: [
      "Sign in on Devfolio and complete your builder profile.",
      "Create or join a team and pick a problem track.",
      "Submit your project repo and demo before the deadline.",
    ],
    officialUrl: `https://${h.slug}.devfolio.co/`,
  };
}

function normalizeDevpost(h) {
  const title = stripHtml(h.title);
  if (!title || !h.url) return null;
  // Parse end date from submission_period_dates like "Oct 30 - Dec 04, 2026"
  const period = String(h.submission_period_dates || "");
  const parts = period.split("-").map((s) => s.trim());
  const endPart = parts[parts.length - 1];
  const yearMatch = period.match(/\b(20\d{2})\b/);
  const endCandidate =
    endPart && !/\b20\d{2}\b/.test(endPart) && yearMatch
      ? `${endPart}, ${yearMatch[1]}`
      : endPart;
  const deadline = isoDateOnly(endCandidate) || isoDateOnly(new Date(Date.now() + 14 * 86400000));

  const prizeClean = stripHtml(h.prize_amount || "");
  const loc = stripHtml(h.displayed_location?.location || "Online");

  return {
    id: `live-devpost-${h.id}`,
    title,
    category: "Competition",
    provider: stripHtml(h.organization_name || "Devpost Challenge"),
    sourceLabel: "Devpost Live",
    verifiedDate: "Live API",
    isLive: true,
    deadlineDate: deadline,
    statusBadge: h.time_left_to_submission || "Open Live",
    benefitText: prizeClean
      ? `${prizeClean} prize pool · ${loc}`
      : `Cash prizes & global recognition · ${loc}`,
    educationLevels: ["Class 11-12", "Undergraduate (UG)", "Diploma", "Postgraduate"],
    streams: ["Engineering & Tech", "Science"],
    states: ["All India"],
    maxIncomeLakh: null,
    firstGenBoost: /online/i.test(loc),
    eligibilityBullets: [
      `Location / Window: ${loc} (${period || "See portal"}).`,
      `Hosted by ${stripHtml(h.organization_name || "Organizer")} on Devpost.`,
      "Check country eligibility and submission requirements in the official rules tab.",
    ],
    docKeys: ["idea", "project"],
    steps: [
      "Click Join Hackathon on the Devpost event page.",
      "Build your prototype and upload a short demo video + repo link.",
      "Submit your entry before the Devpost timer ends.",
    ],
    officialUrl: h.url,
  };
}

export async function fetchLiveOpportunities() {
  const tasks = [
    {
      name: "Unstop Scholarships",
      run: () =>
        fetchJson(
          "https://unstop.com/api/public/opportunity/search-result?opportunity=scholarships&oppstatus=open&per_page=5"
        ).then((d) =>
          (d?.data?.data || []).map((x) => normalizeUnstop(x, "Scholarship")).filter(Boolean)
        ),
    },
    {
      name: "Unstop Internships",
      run: () =>
        fetchJson(
          "https://unstop.com/api/public/opportunity/search-result?opportunity=internships&oppstatus=open&per_page=5"
        ).then((d) =>
          (d?.data?.data || []).map((x) => normalizeUnstop(x, "Internship")).filter(Boolean)
        ),
    },
    {
      name: "Unstop Competitions",
      run: () =>
        fetchJson(
          "https://unstop.com/api/public/opportunity/search-result?opportunity=competitions&oppstatus=open&per_page=4"
        ).then((d) =>
          (d?.data?.data || []).map((x) => normalizeUnstop(x, "Competition")).filter(Boolean)
        ),
    },
    {
      name: "Devfolio",
      run: () =>
        fetchJson(
          "https://api.devfolio.co/api/hackathons?filter=application_open&page=1&limit=4"
        ).then((d) => (d?.result || []).map(normalizeDevfolio).filter(Boolean)),
    },
    {
      name: "Devpost",
      run: () =>
        fetchJson("https://devpost.com/api/hackathons?status[]=open&per_page=4").then((d) =>
          (d?.hackathons || []).map(normalizeDevpost).filter(Boolean)
        ),
    },
  ];

  const settled = await Promise.allSettled(tasks.map((t) => t.run()));
  const items = [];
  const sources = [];
  const seenIds = new Set();

  settled.forEach((res, idx) => {
    const sourceName = tasks[idx].name;
    if (res.status === "fulfilled") {
      sources.push({ name: sourceName, ok: true, count: res.value.length });
      for (const item of res.value) {
        if (!seenIds.has(item.id)) {
          seenIds.add(item.id);
          items.push(item);
        }
      }
    } else {
      sources.push({ name: sourceName, ok: false, count: 0, error: res.reason?.message || "Failed" });
    }
  });

  // Sort upcoming deadlines earliest first
  items.sort((a, b) => a.deadlineDate.localeCompare(b.deadlineDate));

  return {
    updatedAt: new Date().toISOString(),
    sources,
    count: items.length,
    items,
  };
}
