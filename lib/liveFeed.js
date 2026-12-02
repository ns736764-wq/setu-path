import { namedRegions } from "./regions.js";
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
  return String(text).replace(/<[^>]+>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/\s+/g, " ").trim();
}

function summarizeText(text = "", limit = 175) {
  const clean = stripHtml(text);
  if (!clean) return "";
  if (clean.length <= limit) return clean;
  const cut = clean.slice(0, limit).replace(/\s+\S*$/, "");
  return `${cut || clean.slice(0, limit)}…`;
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
  const local = namedRegions(blob);
  if (local.length) return local;
  if (/all india|pan.india|online|remote|wfh/.test(blob) || blob.trim()==="india") return ["All India"];
  return [];
}

function formatUnstopBenefit(item, category) {
  const jd = item.jobDetail;
  if (jd) {
    const mode = jd.type === "wfh" ? " · Remote" : jd.timing === "part_time" ? " · Part-time" : "";
    if (jd.paid_unpaid === "unpaid") return `Unpaid / Experience & certificate${mode}`;
    if (jd.min_salary && jd.max_salary) {
      const unit = jd.pay_in ? `/${jd.pay_in.replace(/ly$/, "")}` : "";
      return `₹${Number(jd.min_salary).toLocaleString("en-IN")} – ₹${Number(jd.max_salary).toLocaleString("en-IN")}${unit}${mode}`;
    }
    if (jd.min_salary) {
      return `₹${Number(jd.min_salary).toLocaleString("en-IN")} ${jd.pay_in || "stipend"}${mode}`;
    }
    if (jd.paid_unpaid === "paid") return `Paid stipend (see official listing)${mode}`;
  }
  if (Array.isArray(item.prizes) && item.prizes.length > 0) {
    const topCash = item.prizes.reduce((max, p) => Math.max(max, Number(p.cash) || 0), 0);
    if (topCash > 0) {
      return `Winner prize ₹${topCash.toLocaleString("en-IN")}+ & certificates`;
    }
    const winnerPrize = item.prizes.find((p) => /winner|first|1st/i.test(p?.rank || "") && p?.others) || item.prizes.find((p) => p?.others);
    if (winnerPrize?.others) return stripHtml(winnerPrize.others);
  }
  if (category === "Fellowship") return "Research grant / fellowship support";
  if (category === "Scholarship") return "Scholarship support & mentorship";
  return "Prizes, certificates & recognition (see portal)";
}

function parseUnstopEligibility(item) {
  try {
    const raw = item?.regnRequirements?.eligibility;
    if (!raw || typeof raw !== "string") return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function normalizeUnstop(item, defaultCategory) {
  const title = stripHtml(item.title);
  if (!title || /post[- ]?doctoral|phd/i.test(title)) return null;
  const rawFilters = (item.filters || []).map((f) => f?.name || "").filter(Boolean);
  const category =
    /fellowship/i.test(title) && defaultCategory === "Scholarship"
      ? "Fellowship"
      : /\bintern(ship)?\b/i.test(title) && defaultCategory === "Competition"
        ? "Internship"
        : defaultCategory;
  const deadline = isoDateOnly(item.regnRequirements?.end_regn_dt);
  if (!deadline || deadline < new Date().toISOString().slice(0,10)) return null;

  const locs = Array.isArray(item.jobDetail?.locations) ? item.jobDetail.locations : [];
  const org = stripHtml(item.organisation?.name || "Unstop Partner");
  if (!item.public_url) return null;
  const url = new URL(item.public_url,"https://unstop.com/").href;
  if (!url.startsWith("https://unstop.com/")) return null;

  const summary = summarizeText(item.details);
  const elig = parseUnstopEligibility(item);
  const minMarks = Number(elig?.minMarks?.high_school_perc || 0);
  const minTeam = Number(item.regnRequirements?.min_team_size || 0);
  const maxTeam = Number(item.regnRequirements?.max_team_size || 0);
  const teamNote = maxTeam > 1 ? `Team size: ${Math.max(1, minTeam)}–${maxTeam} members.` : maxTeam === 1 ? "Individual participation." : "";

  const docs =
    category === "Internship"
      ? ["resume", "marks"]
      : category === "Competition"
        ? ["idea", "admission"]
        : ["marks", "admission", "income"];

  const bullets = [
    `Live listing via Unstop (${item.region === "online" ? "Online / Remote" : locs.join(", ") || "India"}).`,
    summary || null,
    rawFilters.length ? `Target tracks: ${rawFilters.slice(0, 4).join(", ")}.` : null,
    minMarks > 0 ? `Minimum Class 12 marks noted: ${minMarks}%.` : null,
    teamNote || null,
    "Review full terms and registration cutoff directly on Unstop before applying.",
  ].filter(Boolean);

  return {
    id: `live-unstop-${item.id}`,
    title,
    category,
    provider: org,
    sourceLabel: item.type === "hackathons" ? "Unstop Hackathon" : "Unstop Live",
    verifiedDate: "Live API",
    isLive: true,
    deadlineDate: deadline,
    statusBadge: item.regnRequirements?.remain_days || "Open Live",
    benefitText: formatUnstopBenefit(item, category),
    educationLevels: inferEducationLevels(rawFilters, `${title} ${summary}`),
    streams: inferStreams(rawFilters, `${title} ${summary}`),
    states: inferStates(locs, item.region),
    maxIncomeLakh: null,
    firstGenBoost: item.region === "online" || item.jobDetail?.type === "wfh",
    eligibilityBullets: bullets,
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
  const slug = String(h.slug || "").trim();
  if (!title || !/^[a-z0-9-]+$/i.test(slug)) return null;
  const deadline = isoDateOnly(h.apply_by || h.hackathon_setting?.reg_ends_at || h.ends_at);
  if (!deadline) return null;
  const todayIso = new Date().toISOString().slice(0, 10);
  if (deadline < todayIso) return null;

  const place = h.is_online
    ? "Online (Open to All India)"
    : [h.city, h.state].filter(Boolean).join(", ") || h.location || "India";
  const states = h.is_online ? ["All India"] : namedRegions(place);
  const themes = Array.isArray(h.themes) ? h.themes.map((t) => t?.name).filter((n) => n && !/no restrictions/i.test(n)) : [];
  const summary = summarizeText(h.desc);
  const teamNote = h.team_size > 1 ? `Team size: ${Math.max(1, h.team_min || 1)}–${h.team_size} builders.` : "";
  const regCount = Number(h.participants_count || 0);
  const startDate = isoDateOnly(h.starts_at);

  return {
    id: `live-devfolio-${slug}`,
    title,
    category: "Competition",
    provider: "Devfolio Hackathon",
    sourceLabel: "Devfolio Live",
    verifiedDate: "Live API",
    isLive: true,
    deadlineDate: deadline,
    statusBadge: regCount > 0 ? `${regCount} applied` : "Open Live",
    benefitText: h.tagline
      ? `${stripHtml(h.tagline)} · ${place}`
      : `Hackathon prizes & mentorship · ${place}`,
    educationLevels: ["Undergraduate (UG)", "Diploma", "Postgraduate"],
    streams: inferStreams(themes, `${title} ${summary}`),
    states,
    maxIncomeLakh: null,
    firstGenBoost: Boolean(h.is_online),
    eligibilityBullets: [
      `Mode / Location: ${place}${startDate ? ` · Event starts ${startDate}` : ""}.`,
      summary || "Open to student developers and builders on Devfolio.",
      themes.length ? `Tracks / Themes: ${themes.slice(0, 4).join(", ")}.` : null,
      teamNote || null,
      "Verify track rules, travel support, and submission timeline on Devfolio.",
    ].filter(Boolean),
    docKeys: ["idea", "resume"],
    steps: [
      "Sign in on Devfolio and complete your builder profile.",
      "Create or join a team and pick a problem track.",
      "Submit your project repo and demo before the deadline.",
    ],
    officialUrl: `https://${slug}.devfolio.co/`,
  };
}

function normalizeDevpost(h) {
  const title = stripHtml(h.title);
  if (!title || !/^https?:\/\//i.test(String(h.url || ""))) return null;
  // Parse end date from submission_period_dates like "Oct 30 - Dec 04, 2026"
  const period = String(h.submission_period_dates || "");
  const parts = period.split("-").map((s) => s.trim());
  const endPart = parts[parts.length - 1];
  const yearMatch = period.match(/\b(20\d{2})\b/);
  const endCandidate =
    endPart && !/\b20\d{2}\b/.test(endPart) && yearMatch
      ? `${endPart}, ${yearMatch[1]}`
      : endPart;
  const deadline = isoDateOnly(endCandidate);
  if (!deadline || deadline < new Date().toISOString().slice(0,10)) return null;

  const prizeClean = stripHtml(h.prize_amount || "");
  const loc = stripHtml(h.displayed_location?.location || "");
  const themes = Array.isArray(h.themes) ? h.themes.map((t) => t?.name).filter(Boolean) : [];
  const regCount = Number(h.registrations_count || 0);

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
    streams: inferStreams(themes, title),
    states: /online/i.test(loc) ? ["All India"] : namedRegions(loc),
    maxIncomeLakh: null,
    firstGenBoost: /online/i.test(loc),
    eligibilityBullets: [
      `Location / Window: ${loc} (${period || "See portal"}).`,
      `Hosted by ${stripHtml(h.organization_name || "Organizer")} on Devpost${regCount > 0 ? ` · ${regCount.toLocaleString("en-IN")} participants` : ""}.`,
      themes.length ? `Themes: ${themes.slice(0, 4).join(", ")}.` : null,
      "Check country eligibility and submission requirements in the official rules tab.",
    ].filter(Boolean),
    docKeys: ["idea", "project"],
    steps: [
      "Click Join Hackathon on the Devpost event page.",
      "Build your prototype and upload a short demo video + repo link.",
      "Submit your entry before the Devpost timer ends.",
    ],
    officialUrl: h.url,
  };
}

function normalizeHackerEarth(ev) {
  const title = stripHtml(ev.title);
  const url = String(ev.url || "").trim();
  if (!title || !/^https:\/\/www\.hackerearth\.com\//i.test(url)) return null;
  if (!/ONGOING|UPCOMING/i.test(String(ev.status || ""))) return null;
  const deadline = isoDateOnly(ev.end_tz || ev.end_timestamp);
  if (!deadline || deadline < new Date().toISOString().slice(0, 10)) return null;

  const summary = summarizeText(ev.description);
  const isIntern = /\b(intern|internship)\b/i.test(title);
  const category = isIntern ? "Internship" : "Competition";
  const states = ["All India"];

  return {
    id: `live-he-${url.split("/").filter(Boolean).pop() || title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    title,
    category,
    provider: "HackerEarth Challenge",
    sourceLabel: "HackerEarth Live",
    verifiedDate: "Live API",
    isLive: true,
    deadlineDate: deadline,
    statusBadge: ev.status === "ONGOING" ? "Live Now" : "Upcoming",
    benefitText: isIntern
      ? "Intern hiring challenge & interview shortlisting"
      : "Coding hackathon prizes, recognition & hiring opportunities",
    educationLevels: ["Undergraduate (UG)", "Postgraduate"],
    streams: inferStreams([], `${title} ${summary}`),
    states,
    maxIncomeLakh: null,
    firstGenBoost: true,
    eligibilityBullets: [
      `Status: ${ev.status === "ONGOING" ? "Ongoing online challenge" : "Upcoming challenge"} on HackerEarth.`,
      summary || "Open to student coders and engineering applicants.",
      "Review challenge format, allowed languages, and prizes on HackerEarth.",
    ],
    docKeys: isIntern ? ["resume", "marks"] : ["idea", "resume"],
    steps: [
      "Open the official HackerEarth challenge page and register.",
      "Check problem statements, rules, and submission window.",
      "Submit your code or prototype before the deadline.",
    ],
    officialUrl: url,
  };
}

function internship(company, id, title, location = "", url, source, extra = "") {
  if (!/\b(intern|internship|apprentice)\b/i.test(title) || !id || !/^https:\/\//i.test(url)) return null;
  const states = namedRegions(location);
  if (!states.length && !/\bindia\b/i.test(location)) return null;
  if (!states.length && /remote/i.test(location)) states.push("All India");
  const team = stripHtml(extra);
  return {
    id: `live-${source}-${company}-${id}`,
    title,
    category: "Internship",
    provider: company.charAt(0).toUpperCase() + company.slice(1),
    sourceLabel: source,
    isLive: true,
    statusBadge: "Published",
    deadlineDate: "",
    benefitText: `${location}${team ? ` · ${team}` : ""}`,
    educationLevels: ["Undergraduate (UG)", "Postgraduate"],
    streams: inferStreams([team], title),
    states,
    maxIncomeLakh: null,
    firstGenBoost: /remote/i.test(location),
    eligibilityBullets: [
      `Location: ${location}`,
      team ? `Department / Track: ${team}` : null,
      "Check qualifications, duration, and stipend details on the employer listing.",
    ].filter(Boolean),
    steps: ["Read the employer’s requirements.", "Prepare an updated résumé and apply through the official listing."],
    officialUrl: url,
  };
}

export async function fetchLiveOpportunities() {
  const tasks = [
    ...["rubrik", "stripe", "okta", "groww"].map((board) => ({
      name: `${board} · Greenhouse`,
      run: async () =>
        (await fetchJson(`https://boards-api.greenhouse.io/v1/boards/${board}/jobs?content=false`)).jobs
          .filter((j) => j.internal_job_id)
          .map((j) => internship(board, j.id, j.title, j.location?.name, j.absolute_url, "Greenhouse", j.departments?.[0]?.name || ""))
          .filter(Boolean),
    })),
    {
      name: "Zeta · Lever",
      run: async () =>
        (await fetchJson("https://api.lever.co/v0/postings/zeta?mode=json"))
          .map((j) => internship("Zeta", j.id, j.text, j.categories?.location, j.hostedUrl, "Lever", j.categories?.team || ""))
          .filter(Boolean),
    },
    {
      name: "Unstop Scholarships",
      run: () =>
        fetchJson(
          "https://unstop.com/api/public/opportunity/search-result?opportunity=scholarships&oppstatus=open&per_page=25"
        ).then((d) =>
          (d?.data?.data || []).map((x) => normalizeUnstop(x, "Scholarship")).filter(Boolean)
        ),
    },
    {
      name: "Unstop Upcoming Scholarships",
      run: () =>
        fetchJson(
          "https://unstop.com/api/public/opportunity/search-result?opportunity=scholarships&oppstatus=upcoming&per_page=20"
        ).then((d) =>
          (d?.data?.data || []).map((x) => normalizeUnstop(x, "Scholarship")).filter(Boolean)
        ),
    },
    {
      name: "Unstop Internships",
      run: () =>
        fetchJson(
          "https://unstop.com/api/public/opportunity/search-result?opportunity=internships&oppstatus=open&per_page=25"
        ).then((d) =>
          (d?.data?.data || []).map((x) => normalizeUnstop(x, "Internship")).filter(Boolean)
        ),
    },
    {
      name: "Unstop Hackathons",
      run: () =>
        fetchJson(
          "https://unstop.com/api/public/opportunity/search-result?opportunity=hackathons&oppstatus=open&per_page=25"
        ).then((d) =>
          (d?.data?.data || []).map((x) => normalizeUnstop(x, "Competition")).filter(Boolean)
        ),
    },
    {
      name: "Unstop Competitions",
      run: () =>
        fetchJson(
          "https://unstop.com/api/public/opportunity/search-result?opportunity=competitions&oppstatus=open&per_page=20"
        ).then((d) =>
          (d?.data?.data || []).map((x) => normalizeUnstop(x, "Competition")).filter(Boolean)
        ),
    },
    {
      name: "Unstop Hiring Challenges",
      run: () =>
        fetchJson(
          "https://unstop.com/api/public/opportunity/search-result?opportunity=hiring-challenges&oppstatus=open&per_page=15"
        ).then((d) =>
          (d?.data?.data || []).map((x) => normalizeUnstop(x, "Competition")).filter(Boolean)
        ),
    },
    {
      name: "Devfolio Open",
      run: () =>
        fetchJson(
          "https://api.devfolio.co/api/hackathons?filter=application_open&page=1&limit=15"
        ).then((d) => (d?.result || []).map(normalizeDevfolio).filter(Boolean)),
    },
    {
      name: "Devfolio Upcoming",
      run: () =>
        fetchJson(
          "https://api.devfolio.co/api/hackathons?filter=upcoming&page=1&limit=15"
        ).then((d) => (d?.result || []).map(normalizeDevfolio).filter(Boolean)),
    },
    {
      name: "Devpost Page 1",
      run: () =>
        fetchJson("https://devpost.com/api/hackathons?status[]=open&per_page=20&page=1").then((d) =>
          (d?.hackathons || []).map(normalizeDevpost).filter(Boolean)
        ),
    },
    {
      name: "Devpost Page 2",
      run: () =>
        fetchJson("https://devpost.com/api/hackathons?status[]=open&per_page=20&page=2").then((d) =>
          (d?.hackathons || []).map(normalizeDevpost).filter(Boolean)
        ),
    },
    {
      name: "HackerEarth Challenges",
      run: () =>
        fetchJson("https://www.hackerearth.com/chrome-extension/events/").then((d) =>
          (d?.response || []).map(normalizeHackerEarth).filter(Boolean)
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
  items.sort((a, b) => (a.deadlineDate || "9999").localeCompare(b.deadlineDate || "9999"));

  return {
    updatedAt: new Date().toISOString(),
    sources,
    count: items.length,
    items,
  };
}
