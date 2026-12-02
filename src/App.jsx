import {extra} from "./translations";
import {AuthModal, Cloud, useAccount} from "./Cloud";
import {styles} from "./styles";
import Landing from "./Landing";
import ThemeSelect from "./ThemeSelect";
import {regions, namedRegions} from "../lib/regions.js";
import {readNoticeFile} from "./noticeFile.js";
import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  Search, Mic, MicOff, Clock, ExternalLink, FileText, ShieldCheck,
  Zap, Globe, Bookmark, BookmarkCheck, ChevronRight, X, AlertTriangle,
  RotateCcw, Sparkles, GraduationCap, Check, RefreshCw, Radio,
  User, LogIn, LogOut, FolderCheck,
} from "lucide-react";

// The catalogue is a November 2026 prototype snapshot. All schedule dates
// are illustrative. Student profile and checklist data stay in the browser.
const T = (en, hi, mr) => ({ en, hi, mr, gu:extra[en]?.[0]??en, bn:extra[en]?.[1]??en });
const languages = { en: "EN", hi: "हिंदी", mr: "मराठी" };
const locale = { en: "en-IN", hi: "hi-IN", mr: "mr-IN", gu:"gu-IN", bn:"bn-IN" };
const Language = createContext("en");
function useText() {
  const lang = useContext(Language);
  return (...words) => T(...words)[lang];
}
const all = "All", india = "All India", mh = "Maharashtra", other = "Other States";
const school = "Class 11-12", ug = "Undergraduate (UG)", dip = "Diploma", pg = "Postgraduate";
const tech = "Engineering & Tech", sci = "Science", arts = "Arts & Commerce", med = "Medical & Allied";
const choices = {
  education: [all, school, ug, dip, pg], stream: [all, tech, sci, arts, med],
  state: [india, ...regions], income: ["any", "low", "mid", "high"],
};
const labels = {
  ...Object.fromEntries(regions.map(name=>[name,T(name,name,name)])),
  [all]: T("All", "सभी", "सर्व"), [india]: T(india, "पूरा भारत", "संपूर्ण भारत"),
  [mh]: T(mh, "महाराष्ट्र", "महाराष्ट्र"), [other]: T(other, "अन्य राज्य", "इतर राज्ये"),
  [school]: T(school, "कक्षा 11–12", "इयत्ता ११वी–१२वी"), [ug]: T(ug, "स्नातक", "पदवी"),
  [dip]: T(dip, "डिप्लोमा", "पदविका"), [pg]: T(pg, "स्नातकोत्तर", "पदव्युत्तर"),
  [tech]: T(tech, "अभियांत्रिकी और तकनीक", "अभियांत्रिकी व तंत्रज्ञान"),
  [sci]: T(sci, "विज्ञान", "विज्ञान"), [arts]: T(arts, "कला और वाणिज्य", "कला व वाणिज्य"),
  [med]: T(med, "चिकित्सा और संबद्ध विषय", "वैद्यकीय व संलग्न शाखा"),
  any: T("Any", "कोई भी", "कोणतेही"), low: T("Under ₹2.5 Lakh", "₹2.5 लाख से कम", "₹२.५ लाखांपेक्षा कमी"),
  mid: T("₹2.5L – ₹8 Lakh", "₹2.5 से ₹8 लाख", "₹२.५ ते ₹८ लाख"), high: T("Above ₹8 Lakh", "₹8 लाख से अधिक", "₹८ लाखांपेक्षा अधिक"),
  education: T("Education level", "शिक्षा स्तर", "शिक्षणाचा स्तर"), stream: T("Stream", "विषय शाखा", "शाखा"),
  state: T("State / Region", "राज्य / क्षेत्र", "राज्य / प्रदेश"), income: T("Annual family income", "परिवार की वार्षिक आय", "कुटुंबाचे वार्षिक उत्पन्न"),
};
const cats = {
  Scholarship: T("Scholarship", "छात्रवृत्ति", "शिष्यवृत्ती"), Internship: T("Internship", "इंटर्नशिप", "इंटर्नशिप"),
  Fellowship: T("Fellowship", "अध्येतावृत्ति", "संशोधनवृत्ती"), Competition: T("Competition", "प्रतियोगिता", "स्पर्धा"),
};
const docLabels = {
  marks12: T("Class 12 marksheet", "कक्षा 12 की अंकतालिका", "बारावीची गुणपत्रिका"),
  marks: T("Latest marksheet", "नवीनतम अंकतालिका", "अलीकडील गुणपत्रिका"),
  income: T("Family income certificate", "परिवार का आय प्रमाणपत्र", "कुटुंबाचा उत्पन्नाचा दाखला"),
  admission: T("Bonafide certificate or admission letter", "छात्र होने का प्रमाणपत्र या प्रवेश पत्र", "बोनाफाइड प्रमाणपत्र किंवा प्रवेशपत्र"),
  bank: T("Aadhaar-linked bank passbook", "आधार से जुड़े खाते की पासबुक", "आधारशी जोडलेल्या खात्याचे पासबुक"),
  domicile: T("Domicile certificate", "अधिवास प्रमाणपत्र", "अधिवास प्रमाणपत्र"),
  cap: T("CAP seat allotment letter", "केंद्रीकृत प्रवेश का सीट आवंटन पत्र", "केंद्रीभूत प्रवेशाचे जागावाटप पत्र"),
  fees: T("Fee receipt", "शुल्क की रसीद", "शुल्काची पावती"),
  resume: T("Résumé", "जीवनवृत्त", "परिचयपत्र"), project: T("Project or work sample", "परियोजना या काम का नमूना", "प्रकल्प किंवा कामाचा नमुना"),
  letter: T("Recommendation letter", "अनुशंसा पत्र", "शिफारसपत्र"),
  idea: T("Idea presentation", "विचार की प्रस्तुति", "कल्पनेचे सादरीकरण"),
  team: T("Team nomination letter", "दल का नामांकन पत्र", "संघाचे नामांकन पत्र"),
  caste: T("Caste validity certificate", "जाति वैधता प्रमाणपत्र", "जात वैधता प्रमाणपत्र"),
  ration: T("Ration card", "राशन कार्ड", "शिधापत्रिका"),
  passbook: T("Bank passbook", "बैंक की पासबुक", "बँकेचे पासबुक"),
};
const coreDocs = ["marks12", "marks", "income", "admission", "bank", "domicile", "cap", "fees", "resume", "project", "letter", "caste", "ration"];
const categories = {
  General: T("General", "सामान्य", "सर्वसाधारण"),
  EWS: T("EWS", "ईडब्ल्यूएस", "ईडब्ल्यूएस"),
  OBC: T("OBC", "ओबीसी", "ओबीसी"),
  SC: T("SC", "एससी", "एससी"),
  ST: T("ST", "एसटी", "एसटी"),
};
const genders = {
  "": T("Prefer not to say", "बताना नहीं चाहते", "सांगणे पसंत नाही"),
  female: T("Female", "महिला", "स्त्री"),
  male: T("Male", "पुरुष", "पुरुष"),
};
const profileTitle = T("My Profile", "मेरी प्रोफ़ाइल", "माझी प्रोफाइल");
const signInLabel = T("Sign In", "साइन इन करें", "साइन इन करा");
const firstGenLabel = T("First-generation learner / Tier-2 or Tier-3 town","परिवार में पहली बार कॉलेज जाने वाले / छोटे या मझोले शहर से","कुटुंबात पहिल्यांदा महाविद्यालयात जाणारे / लहान किंवा मध्यम शहरातील");
function rows(...lines) {
  return Object.fromEntries(Object.keys(languages).map(l => [l, lines.map(line => line[l])]));
}
const confirmCall = T("Read the current call and check its closing date.", "मौजूदा विज्ञप्ति पढ़ें और अंतिम तारीख देखें।", "चालू जाहिरात वाचा आणि अंतिम तारीख तपासा.");
const submit = T("Submit on the official portal and keep the acknowledgement.", "आधिकारिक पोर्टल पर आवेदन जमा करें और पावती रखें।", "अधिकृत संकेतस्थळावर अर्ज सादर करा आणि पोचपावती जपून ठेवा.");
function entry(id, name, category, source, deadlineDate, benefit, educationLevels, streams, states, maxIncomeLakh, firstGenBoost, eligibilityBullets, docs, steps, officialUrl) {
  return { id, title: name.en, name, category, provider: source.en, source,
    verifiedDate: "Nov 2026", deadlineDate, benefit, educationLevels, streams, states,
    maxIncomeLakh, firstGenBoost, eligibilityBullets, documents: docs.map(key => ({ id: key, label: docLabels[key] })), steps, officialUrl };
}
const safeUrl = value => (typeof value === "string" && /^https?:\/\//i.test(value.trim()) ? value.trim() : "https://scholarships.gov.in/");
function hydrateEntry(raw) {
  const wrapText = v => (v && typeof v === "object" && "en" in v ? {gu:v.en,bn:v.en,...v} : T(String(v || ""), String(v || ""), String(v || "")));
  const wrapLines = v => (v && typeof v === "object" && "en" in v ? {gu:v.en,bn:v.en,...v} : rows(...(Array.isArray(v) ? v : []).map(line => T(line, line, line))));
  const name = wrapText(raw.name || raw.title);
  const source = wrapText(raw.source || raw.provider);
  const docKeys = Array.isArray(raw.docKeys) && raw.docKeys.length ? raw.docKeys : (raw.documents || []).map(d => d.id);
  return {
    id: raw.id,
    title: name.en,
    name,
    category: raw.category || "Scholarship",
    provider: source.en,
    source,
    verifiedDate: raw.verifiedDate || "Nov 2026",
    deadlineDate: raw.deadlineDate || "",
    status: raw.status || (raw.isLive ? "open" : "verify"),
    cycleNote: raw.cycleNote ? wrapText(raw.cycleNote) : null,
    isLive: raw.isLive === true,
    sourceLabel: raw.sourceLabel || null,
    statusBadge: raw.statusBadge || null,
    benefit: wrapText(raw.benefit || raw.benefitText),
    educationLevels: raw.educationLevels || [all],
    streams: raw.streams || [all],
    states: raw.states || [india],
    maxIncomeLakh: raw.maxIncomeLakh ?? null,
    firstGenBoost: raw.firstGenBoost === true,
    eligibilityBullets: wrapLines(raw.eligibilityBullets),
    documents: docKeys.filter(k => docLabels[k]).map(k => ({ id: k, label: docLabels[k] })),
    steps: wrapLines(raw.steps),
    officialUrl: safeUrl(raw.officialUrl),
  };
}
const fallbackCatalog = [
  entry("hdfc-parivartan", T("HDFC Bank Parivartan’s ECSS Programme", "एचडीएफसी बैंक परिवर्तन ईसीएसएस छात्रवृत्ति", "एचडीएफसी बँक परिवर्तन ईसीएसएस शिष्यवृत्ती"),
    "Scholarship", T("HDFC Bank / Buddy4Study", "एचडीएफसी बैंक / बडी4स्टडी", "एचडीएफसी बँक / बडी४स्टडी"), "2026-12-15",
    T("Up to ₹75,000 financial assistance for fees", "शुल्क के लिए ₹75,000 तक की आर्थिक सहायता", "शुल्कासाठी ₹७५,००० पर्यंत अर्थसाहाय्य"),
    [school,dip,ug,pg], [all], [india], 2.5, true, rows(
      T("Open to Indian students in Classes 11–12, Diploma, Polytechnic, UG, and PG courses.", "कक्षा 11–12, डिप्लोमा, पॉलिटेक्निक, स्नातक और स्नातकोत्तर के भारतीय विद्यार्थियों के लिए खुला है।", "इयत्ता ११वी–१२वी, पदविका, पॉलिटेक्निक, पदवी व पदव्युत्तर भारतीय विद्यार्थ्यांसाठी खुले आहे."),
      T("Annual family income must be ₹2.5 lakh or less, with at least 55% marks in the previous exam.", "पारिवारिक वार्षिक आय ₹2.5 लाख या कम और पिछली परीक्षा में कम से कम 55% अंक अनिवार्य हैं।", "कुटुंबाचे वार्षिक उत्पन्न ₹२.५ लाख किंवा कमी आणि मागील परीक्षेत किमान ५५% गुण आवश्यक."),
      T("Priority is given to students facing sudden personal or family financial crises.", "अचानक पारिवारिक या आर्थिक संकट का सामना कर रहे विद्यार्थियों को प्राथमिकता दी जाती है।", "अचानक कौटुंबिक किंवा आर्थिक संकटात असलेल्या विद्यार्थ्यांना प्राधान्य दिले जाते.")),
    ["marks","income","admission","fees","bank"], rows(confirmCall, T("Select your course category and upload required documents on Parivartan ECSS.", "अपना पाठ्यक्रम वर्ग चुनें और आवश्यक दस्तावेज़ अपलोड करें।", "तुमचा अभ्यासक्रम गट निवडा आणि आवश्यक कागदपत्रे अपलोड करा."), submit),
    "https://www.parivartanecss.com/"),
  entry("mahadbt", T("MahaDBT Rajarshi Chhatrapati Shahu Maharaj Post-Matric Scholarship", "महाडीबीटी राजर्षि छत्रपति शाहू महाराज मैट्रिकोत्तर छात्रवृत्ति", "महाडीबीटी राजर्षी छत्रपती शाहू महाराज शिक्षण शुल्क शिष्यवृत्ती"),
    "Scholarship", T("Directorate of Technical Education, Maharashtra", "तकनीकी शिक्षा निदेशालय, महाराष्ट्र", "तंत्रशिक्षण संचालनालय, महाराष्ट्र"), "2026-12-31",
    T("50–100% of eligible tuition and exam fees", "पात्र शिक्षण और परीक्षा शुल्क का 50–100%", "पात्र शिक्षण व परीक्षा शुल्काच्या ५०–१००%"),
    [dip,ug,pg], [tech], [mh], 8, false, rows(
      T("You need Maharashtra domicile and admission to a professional course through CAP.", "महाराष्ट्र का अधिवास और केंद्रीकृत प्रवेश (CAP) प्रक्रिया से प्रवेश आवश्यक है।", "महाराष्ट्राचा अधिवास आणि केंद्रीभूत प्रवेश प्रक्रियेतून (CAP) प्रवेश आवश्यक आहे."),
      T("Annual family income must be ₹8 lakh or less (EBC/EWS category).", "परिवार की वार्षिक आय ₹8 लाख या उससे कम होनी चाहिए (EBC/EWS वर्ग)।", "कुटुंबाचे वार्षिक उत्पन्न ₹८ लाख किंवा त्यापेक्षा कमी हवे (EBC/EWS गट)."),
      T("OBC/SC/ST students should select their corresponding MahaDBT 2.0 fee scheme.", "OBC/SC/ST विद्यार्थी महाडीबीटी 2.0 पर अपनी संबंधित शुल्क योजना चुनें।", "OBC/SC/ST विद्यार्थ्यांनी महाडीबीटी २.० वर संबंधित शुल्क योजना निवडावी.")),
    ["domicile","income","cap","marks","fees","bank"], rows(confirmCall, T("Select the DTE fee scholarship and enter details from your CAP letter.", "तकनीकी शिक्षा की शुल्क छात्रवृत्ति चुनें और CAP आवंटन विवरण भरें।", "तंत्रशिक्षणाची शुल्क शिष्यवृत्ती निवडा आणि CAP जागावाटप तपशील भरा."), submit),
    "https://mahadbt2.maharashtra.gov.in/"),
];

const defaults = { education: all, stream: all, state: india, income: "any", incomeLakh: null, firstGen: false };
const emptyMeta = { name: "", city: "", college: "", category: "", marks: "", gender: "" };
const emptyAuth = { signedIn: false, emailOrPhone: "", name: "" };
const incomeBounds = { low: [0, 2.5], mid: [2.5, 8], high: [8, Infinity] };
const key = "setupath.student.v1";
const shortText = (value, limit = 120) => typeof value === "string" ? value.slice(0, limit) : "";
const isKnownKey = (options,value) => typeof value === "string" && Object.hasOwn(options,value);
const validMarks = value => value === "" || (/^\d+(?:\.\d*)?$/.test(value) && Number(value) <= 100);
function clean(value) {
  const profile = { ...defaults };
  for (const [field, allowed] of Object.entries(choices)) {
    if (allowed.includes(value?.profile?.[field])) profile[field] = value.profile[field];
  }
  const incomeLakh = value?.profile?.incomeLakh;
  if (profile.income !== "any" && Number.isFinite(incomeLakh) && incomeLakh >= 0) profile.incomeLakh = incomeLakh;
  profile.firstGen = value?.profile?.firstGen === true;
  const tracked = Object.create(null);
  for (const [id, item] of Object.entries(value?.tracked || {})) {
    if (!item || typeof item !== "object") continue;
    const docs = Array.isArray(item.docs) ? item.docs.filter(d => isKnownKey(docLabels,d)) : [];
    const stage=["applied","interview","selected"].includes(item.stage)?item.stage:"";
    if (item.saved || docs.length || stage) tracked[id] = {saved:!!item.saved,docs,stage,interviewed:stage==="interview" || (stage==="selected" && item.interviewed===true), title:shortText(item.title,300), deadline:shortText(item.deadline,10)};
  }
  const meta = value?.profileMeta;
  const marks = typeof meta?.marks === "number" ? String(meta.marks) : shortText(meta?.marks);
  const profileMeta = {
    name: shortText(meta?.name),
    city: shortText(meta?.city),
    college: shortText(meta?.college),
    category: isKnownKey(categories,meta?.category) ? meta.category : "",
    marks: validMarks(marks) ? marks : "",
    gender: isKnownKey(genders,meta?.gender) ? meta.gender : "",
  };
  const authName = shortText(value?.auth?.name).trim();
  const auth = value?.auth?.signedIn === true && authName
    ? { signedIn: true, emailOrPhone: shortText(value.auth.emailOrPhone, 254).trim(), name: authName }
    : emptyAuth;
  const readyDocs = Array.isArray(value?.readyDocs)
    ? [...new Set(value.readyDocs.filter(id => coreDocs.includes(id)))]
    : [];
  return { surfaced:Array.isArray(value?.surfaced)?[...new Set(value.surfaced.filter(id=>typeof id==="string"))]:[], profile, profileMeta, auth, readyDocs, tracked, lang: isKnownKey(languages,value?.lang) ? value.lang : "en", lite: value?.lite === true };
}
function readLocal() {
  const saved = clean(JSON.parse(window.localStorage.getItem(key)));
  const urlLang = new URLSearchParams(window.location.search).get("lang");
  return isKnownKey(languages, urlLang) ? { ...saved, lang: urlLang } : saved;
}
function useNotebook() {
  const [book, setBook] = useState(() => {
    try { return readLocal(); } catch {
      const urlLang = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("lang") : null;
      return clean(isKnownKey(languages, urlLang) ? { lang: urlLang } : null);
    }
  });
  const [temporary, setTemporary] = useState(false);
  const current = useRef(book);
  useEffect(() => {
    function sync(event) {
      if (event.key !== key && event.key !== null) return;
      try { current.current = readLocal(); setBook(current.current); } catch { setTemporary(true); }
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  function change(edit) {
    let base = current.current;
    if (!temporary) { try { base = readLocal(); } catch { /* Use this tab's copy. */ } }
    const next = clean(edit(base));
    current.current = next;
    setBook(next);
    try { window.localStorage.setItem(key, JSON.stringify(next)); setTemporary(false); }
    catch { setTemporary(true); }
  }
  return [book, change, temporary];
}
function incomeFit(profile, cap) {
  if (cap === null || profile.income === "any") return "unknown";
  if (profile.incomeLakh != null) return profile.incomeLakh <= cap ? "within" : "outside";
  const [min, max] = incomeBounds[profile.income];
  if (cap < min || (profile.income === "high" && cap === min)) return "outside";
  return cap < max ? "partial" : "within";
}
function formatIncome(lakh, lang) {
  return new Intl.NumberFormat(locale[lang], {style:"currency",currency:"INR",minimumFractionDigits:0,maximumFractionDigits:2}).format(lakh * 100000);
}
function filterGaps(o, p, gender) {
  const accepts = (values, selected, wildcard) => selected === wildcard || values.includes(wildcard) || values.includes(selected);
  const gaps = [];
  if (!accepts(o.educationLevels,p.education,all)) gaps.push(lang => labels.education[lang]+" · "+o.educationLevels.map(v=>labels[v]?.[lang]||v).join(" / "));
  if (!accepts(o.streams,p.stream,all)) gaps.push(lang => labels.stream[lang]+" · "+o.streams.map(v=>labels[v]?.[lang]||v).join(" / "));
  if (!accepts(o.states,p.state,india)) gaps.push(lang => labels.state[lang]+" · "+o.states.map(v=>labels[v]?.[lang]||v).join(" / "));
  if (incomeFit(p,o.maxIncomeLakh) === "outside")
    gaps.push(lang => labels.income[lang]+" ≤ "+formatIncome(o.maxIncomeLakh,lang));
  if (p.firstGen && !o.firstGenBoost) gaps.push(lang => firstGenLabel[lang]);
  if (o.id === "pragati" && gender === "male") gaps.push(lang => T("For women students","छात्राओं के लिए","विद्यार्थिनींसाठी")[lang]);
  return gaps;
}
function matches(o,p,gender) {
  return filterGaps(o,p,gender).length === 0;
}
// Show specifically targeted opportunities before broadly eligible listings.
function specificity(o, p, gender) {
  return Number(p.state !== india && o.states.includes(p.state))
    + Number(p.stream !== all && o.streams.includes(p.stream))
    + Number(p.education !== all && o.educationLevels.includes(p.education) && !o.educationLevels.includes(all))
    + Number(p.income !== "any" && o.maxIncomeLakh !== null)
    + Number(gender === "female" && o.id === "pragati");
}
function matchReasons(o,p,lang,gender) {
  const reasons = [];
  if (!matches(o,p,gender)) return reasons;
  if (p.education !== all) {
    reasons.push(o.id === "nsp" && p.education === school
      ? T("Plan for degree entry","डिग्री प्रवेश की तैयारी","पदवी प्रवेशाची तयारी")[lang]
      : labels[p.education][lang]);
  }
  if (p.stream !== all && o.streams.includes(p.stream)) reasons.push(labels[p.stream][lang]);
  if (p.state !== india) reasons.push(o.states.includes(p.state) ? labels[p.state][lang] : T("Open across India","पूरे भारत के लिए","संपूर्ण भारतासाठी")[lang]);
  if (incomeFit(p,o.maxIncomeLakh) === "within") reasons.push(T("Income fits the limit","आय सीमा में","उत्पन्न मर्यादेत")[lang]);
  if (o.firstGenBoost && p.firstGen) reasons.push(T("Collection focus: First-gen / smaller towns","संग्रह का लक्ष्य: पहली पीढ़ी / छोटे शहर","संग्रहाचा केंद्रबिंदू: पहिली पिढी / लहान शहरे")[lang]);
  if (o.id === "pragati" && gender === "female") reasons.push(T("For women students","छात्राओं के लिए","विद्यार्थिनींसाठी")[lang]);
  return reasons;
}
function dayCount(iso, now = new Date()) {
  const end = Date.parse(iso + "T00:00:00Z");
  return Math.round((end - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);
}
function due(o,lang) {
  if (!o.isLive) return T("Confirm current cycle","वर्तमान चक्र जाँचें","चालू फेरी तपासा")[lang];
  if (!o.deadlineDate) return dateLabel(o,lang);
  const n = dayCount(o.deadlineDate);
  if (!Number.isFinite(n) || n < 0) return T("Upcoming / Verify Portal","अगला चक्र पोर्टल पर देखें","पुढील फेरी पोर्टलवर पाहा")[lang];
  if (n === 0) return T("Due today","आज अंतिम दिन","आज शेवटचा दिवस")[lang];
  if (n === 1) return T("Due in 1 day", "1 दिन शेष", "१ दिवस शिल्लक")[lang];
  return T("Due in " + n + " days", n + " दिन शेष", n + " दिवस शिल्लक")[lang];
}
function dateLabel(o,lang) {
  if (!o.deadlineDate) return T("Check deadline on source","स्रोत पर अंतिम तिथि देखें","स्रोतावर अंतिम तारीख तपासा")[lang];
  return new Intl.DateTimeFormat(locale[lang], {dateStyle:"medium", timeZone:"UTC"}).format(new Date(o.deadlineDate+"T00:00:00Z"));
}
const warnDate = T("Verified snapshot. Confirm final cutoff dates on the official portal.", "सत्यापित विवरण। अंतिम तिथि की पुष्टि आधिकारिक पोर्टल पर करें।", "पडताळलेली माहिती. अंतिम तारखेची खात्री अधिकृत पोर्टलवर करा.");
const normalize = s => s.toLowerCase().replace(/[०-९]/g, c => String(c.charCodeAt(0) - 2406));
const educationWords = [
  [pg,/post[ -]?graduate|master'?s?|\bpg\b|m\.?\s?tech|स्नातकोत्तर|पदव्युत्तर/iu],
  [dip,/diploma|polytechnic|डिप्लोमा|पदविका/iu],
  [ug,/under[ -]?graduate|b\.?\s?tech|bachelor|\bug\b|\bb\.?\s?(?:sc|com|a)\b|स्नातक|पदवी|बी\.?\s?टेक/iu],
  [school,/\b(?:11|12)(?:th)?\b|class\s*xii?\b|twelfth|eleventh|बारावी|अकरावी|बारहवीं|ग्यारहवीं|१२वी|12व|11व/iu],
];
const streamWords = [
  [tech,/engineer|technology|computer|b\.?\s?tech|m\.?\s?tech|अभियांत्रिकी|इंजीनियरिंग|इंजिनिअरिंग|तंत्रज्ञान|बी\.?\s?टेक/iu],
  [med,/medical|nursing|pharmacy|चिकित्सा|वैद्यकीय|नर्सिंग/iu],
  [arts,/\barts\b|commerce|humanities|कला|वाणिज्य/iu],
  [sci,/science|b\.?\s?sc|विज्ञान/iu],
];
const stateNames = regions.join("|");
const regionWords = new RegExp("\\b(?:" + stateNames + ")\\b|महाराष्ट्र|दिल्ली|गुजरात|कर्नाटक|बिहार|केरल|तेलंगाना|राजस्थान","iu");
const voiceSamples = {
  en: "I am an undergraduate B.Tech student in Pune and my annual family income is under 2 lakh.",
  mr: "मी पुण्यात B.Tech च्या पहिल्या वर्षाला आहे. आमच्या कुटुंबाचे वार्षिक उत्पन्न २ लाखांपेक्षा कमी आहे.",
  hi: "मैं महाराष्ट्र में 12वीं की विज्ञान की छात्रा हूँ। मेरे परिवार की सालाना आय 2 लाख रुपये है।",
};
function voiceFields(raw) {
  const s = normalize(raw);
  const fields = {};
  for (const [name, rules] of [["education",educationWords],["stream",streamWords]]) {
    const match = rules.find(([, re]) => re.test(s));
    if (match) fields[name] = match[0];
  }
  if (/maharashtra|mumbai|pune|nagpur|nashik|महाराष्ट्र|मुंबई|पुण|नागपूर|नाशिक/i.test(s)) fields.state = mh;
  else {
    const region = namedRegions(s)[0] || Object.entries({"दिल्ली":"Delhi","गुजरात":"Gujarat","कर्नाटक":"Karnataka","बिहार":"Bihar","केरल":"Kerala","तेलंगाना":"Telangana","राजस्थान":"Rajasthan"}).find(([word])=>s.includes(word))?.[1];
    if(region) fields.state=region;
  }
  if (/first[ -]gen|tier[ -]?[23]|small town|पहली पीढ़ी|पहिल्या पिढी|पहिली पिढी|छोटे शहर|लहान शहर/i.test(s))
    fields.firstGen = !/(?:not (?:a )?first[ -]gen|पहली पीढ़ी.{0,15}नहीं|पहिल्या पिढी.{0,15}नाही)/i.test(s);
  const numText = s.replace(/two and a half|ढाई|अडीच/g,"2.5").replace(/\btwo\b|दोन|दो(?=\s)/g,"2").replace(/\bfive\b|पाँच|पांच|पाच/g,"5").replace(/\beight\b|आठ/g,"8");
  const lakh = numText.match(/(-?\d+(?:\.\d+)?)\s*(?:lakh?s?|lacs?|लाख)/i);
  const rupees = numText.match(/(?:₹|rs\.?|inr)\s*(-?\d[\d,]*(?:\.\d+)?)|(-?\d[\d,]{4,}(?:\.\d+)?)\s*(?:rupees|रुपये|रुपए)/i);
  const amount = lakh ? Number(lakh[1]) : rupees ? Number((rupees[1] || rupees[2]).replace(/,/g,"")) / 100000 : null;
  if (Number.isFinite(amount) && amount >= 0) {
    const below = /\b(?:under(?![ -]graduate)|less than|below)\b|से कम|पेक्षा कमी/.test(numText);
    const above = /\b(?:above|more than|over)\b|से अधिक|पेक्षा जास्त/.test(numText);
    const estimate = /\b(?:about|around|roughly|approximately|between|up to|at least|at most)\b|लगभग|करीब|सुमारे/.test(numText);
    fields.income = amount < 2.5 || (amount === 2.5 && below) ? "low" : amount > 8 || (amount === 8 && above) ? "high" : "mid";
    fields.incomeLakh = below || above || estimate ? null : amount;
  }
  const gender = /\b(?:girl|female|woman|daughter)\b|छात्रा|मुलगी|विद्यार्थिनी/.test(s) ? "female"
    : /\b(?:boy|male|man|son)\b|लड़का|मुलगा/.test(s) ? "male" : null;
  return { fields, gender };
}

const documentRules = [
  ["income",/income (?:certificate|proof)|आय प्रमाण|उत्पन्नाचा दाखला/i],
  ["domicile",/domicile\b(?: certificate)?|अधिवास|निवास प्रमाण/i],
  ["admission",/bona[ -]?fide|admission letter|बोनाफाइड|प्रवेशपत्र|प्रवेश पत्र/i],
  ["marks",/mark[ -]?sheet|transcript|अंकतालिका|गुणपत्रिका/i],
  ["fees",/fee[s]? receipt|शुल्क.{0,8}(?:पावती|रसीद)/i],
  ["passbook",/pass\s?book|पासबुक/i],["caste",/caste valid|जाति वैधता|जात वैधता/i],
  ["ration",/ration card|राशन कार्ड|शिधापत्रिका/i],["letter",/recommendation|reference letter|अनुशंसा|शिफारस/i],
  ["resume",/r[ée]sum[ée]|\bcv\b|जीवनवृत्त|परिचयपत्र/i],
];
const pitfalls = [
  [/aadhaa?r[\s-]*(?:seed|link)|npci|आधार.{0,15}(?:जोड़|जोड)|एनपीसीआई/i,T("Check the bank account’s Aadhaar link and NPCI mapping.", "खाते का आधार लिंक और एनपीसीआई मैपिंग जाँचें।", "खाते आधारशी जोडले आहे का आणि एनपीसीआय नोंद योग्य आहे का ते तपासा.")],
  [/renewal|fresh application|नवीनीकरण|नूतनीकरण/i,T("Check which form applies: first application or renewal.", "अपने लिए सही फॉर्म चुनें: नया आवेदन या नवीनीकरण।", "योग्य अर्ज निवडा: नवीन अर्ज की नूतनीकरण.")],
  [/gap year|year gap|break in (?:study|education)|शिक्षणात खंड|पढ़ाई में अंतराल/i,T("Read the rule about breaks in study.", "पढ़ाई में अंतराल का नियम पढ़ें।", "शिक्षणातील खंडाबाबतचा नियम वाचा.")],
  [/attendance|उपस्थिति|उपस्थिती|हजेरी/i,T("Check the attendance threshold and the period it covers.", "न्यूनतम उपस्थिति और उसकी अवधि देखें।", "किमान उपस्थिती आणि तिचा कालावधी पाहा.")],
];
const month = "Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?|जनवरी|जानेवारी|फरवरी|फेब्रुवारी|मार्च|अप्रैल|एप्रिल|मई|मे|जून|जुलाई|जुलै|अगस्त|ऑगस्ट|सितंबर|सप्टेंबर|अक्टूबर|ऑक्टोबर|नवंबर|नोव्हेंबर|दिसंबर|डिसेंबर";
const datePattern = new RegExp("(?<![\\d])(?:\\d{4}-\\d{2}-\\d{2}|\\d{1,2}[/.-]\\d{1,2}[/.-]\\d{2,4}|\\d{1,2}(?:st|nd|rd|th)?[ \\-]+(?:"+month+")\\.?(?:,? +\\d{4})?|(?:"+month+")\\.? +\\d{1,2}(?:st|nd|rd|th)?(?:,? +\\d{4})?)(?![\\d])","giu");
function conditionSummary(clause, lang) {
  const s = normalize(clause);
  const details = [];
  const tr = (en, hi, mr) => T(en,hi,mr)[lang];
  // "12/01/2027" is a date, not an education level.
  const withoutDates = s.replace(datePattern," ");
  const degrees = educationWords.filter(([level,re]) => level === school
    ? /class\s*(?:xi{1,2}|1[12])\b|(?:11|12)(?:th|वीं|वी)|बारावी|बारहवीं/.test(withoutDates)
    : re.test(withoutDates)).map(([k])=>labels[k][lang]);
  const streams = streamWords.filter(([,re])=>re.test(s)).map(([k])=>labels[k][lang]);
  const mode = /full[ -]?time|पूर्णकालिक|पूर्णवेळ/.test(s) ? tr("Full-time","पूर्णकालिक","पूर्णवेळ") : "";
  if (degrees.length || streams.length || mode) details.push([mode,...degrees,...streams].filter(Boolean).join(" · "));
  const regions = Array.from(clause.matchAll(new RegExp(regionWords.source,"giu")), m=>m[0]);
  if (regions.length) details.push(tr("Region","क्षेत्र","प्रदेश")+" · "+regions.join(" / "));
  const income = /(?:income|वार्षिक आय|उत्पन्न)/u.exec(s);
  if (income) {
    const fragment = s.slice(income.index).split(/\s+(?:and|but|whereas)\s+|[;]/i)[0];
    const amount = fragment.match(/(?:(?:₹|rs\.?|inr)\s*[\d,]+(?:\.\d+)?(?:\s*(?:lakhs?|lacs?|लाख))?|\d+(?:\.\d+)?\s*(?:lakhs?|lacs?|लाख))/i);
    if (amount) {
      const cap = /not exceed|(?:no|not) (?:more|greater|higher) than|at most|up to|upto|or less|से अधिक न|या कम|पर्यंत|कमाल/i.test(fragment);
      const below = /below|under|less than|से कम|पेक्षा कमी/i.test(fragment);
      const above = /above|more than|greater than|से अधिक|पेक्षा जास्त/i.test(fragment);
      const floor = /at least|(?:no|not) (?:less|lower) than|minimum|कम से कम|किमान/i.test(fragment);
      const unit = amount[0].replace(/^(?:rs\.?|inr)\s*/i,"₹").replace(/\s*(?:lakhs?|lacs?|लाख)$/i,tr(" lakh"," लाख"," लाख"));
      const relation = cap ? "≤ " : floor ? "≥ " : below ? "< " : above ? "> " : "";
      details.push(labels.income[lang]+" · "+relation+unit);
    }
  }
  for (const m of s.matchAll(/(\d+(?:\.\d+)?)\s*(?:%|per\s*cent(?:age)?|प्रतिशत|टक्के)/giu)) {
    const before = s.slice(Math.max(0,m.index-32),m.index);
    const after = s.slice(m.index+m[0].length,m.index+m[0].length+30);
    const attend = /^\s*(?:attendance|उपस्थिति|उपस्थिती|हजेरी)/i.test(after) || /attendance[^,;%]{0,18}$/i.test(before);
    const percent = attend ? tr("Attendance","उपस्थिति","उपस्थिती") : tr("Percentage","प्रतिशत","टक्केवारी");
    const min = /(?:at least|minimum(?: of)?|not less than|कम से कम|किमान)\s*$/i.test(before);
    details.push(percent+" · "+(min?"≥ ":"")+m[1]+"%");
  }
  // Keep the original wording when a short phrase could hide an exception.
  const qualified = /between|either|provided|subject to|except|exclud|ineligible|not eligible|may not|cannot|only if|unless|renewal|fresh|after|before|other than|not domiciled|\bnot\b(?! exceed| less than)|अपात्र|अयोग्य|सिवाय|वगळता/iu.test(s);
  const rule = /eligib|must be|only .{0,50}(?:apply|students)|aged?\s+\d|पात्र|आयु|वय\s/iu.test(s);
  if (qualified && details.length) return details.join(" • ")+" — "+clause;
  if (details.length) return details.join(" • ");
  return rule ? clause : null;
}
function parseNotice(raw, lang) {
  // Preserve qualifiers, exclusions and amounts in their original clauses.
  // Quoted source text stays in its original language.
  const clauses = raw.trim().split(/(?:[.!?](?=\s|$)(?<!\bRs\.)|[;।\n])+/iu).map(v=>v.trim()).filter(Boolean);
  const who = [], docs = [], dates = [], cautions = [];
  for (const clause of clauses) {
    const s = normalize(clause);
    const eligibility = conditionSummary(clause, lang);
    if (eligibility) who.push(eligibility);
    for (const [id,re] of documentRules) if (re.test(s)) {
      const label = docLabels[id][lang];
      // Preserve whether a mentioned document is optional or excluded.
      docs.push(/not |no |without|optional|except|जरूरी नहीं|आवश्यक नाही/i.test(s) ? label+" — "+clause : label);
    }
    const found = Array.from(s.matchAll(datePattern));
    if (found.length === 1) {
      const closing = /deadlin|clos(?:e|es|ing)|last date|submit by|अंतिम|शेवटची|मुदत/iu.test(s);
      const opening = /opens?|start|शुरू|सुरू/iu.test(s);
      const label = closing && !opening ? T("Closing date","अंतिम तारीख","अंतिम तारीख")
        : opening && !closing ? T("Opening date","आरंभ की तारीख","सुरुवातीची तारीख") : T("Date mentioned","उल्लिखित तारीख","नमूद तारीख");
      const hit = found[0];
      dates.push(label[lang]+" · "+clause.slice(hit.index,hit.index+hit[0].length));
    } else if (found.length > 1) dates.push(clause);
    for (const [re, hint] of pitfalls) if (re.test(s)) cautions.push(hint[lang]);
  }
  const fallback = (items, msg) => items.length ? [...new Set(items)] : [msg[lang]];
  return [
    fallback(who,T("No clear eligibility rule found. Check the original notice.", "पात्रता की स्पष्ट शर्त नहीं मिली। मूल सूचना देखें।", "पात्रतेची स्पष्ट अट सापडली नाही. मूळ सूचना पाहा.")),
    fallback(docs,T("No recognised document names found.", "पहचाने जाने वाले दस्तावेज़ों के नाम नहीं मिले।", "ओळखीच्या कागदपत्रांची नावे सापडली नाहीत.")),
    fallback(dates,T("Check notice header for closing date", "अंतिम तारीख के लिए सूचना का शीर्ष भाग देखें।", "अंतिम तारखेसाठी सूचनेचा वरचा भाग पाहा.")),
    fallback(cautions,T("Check the current form and deadline before submitting.", "जमा करने से पहले सही फॉर्म और अंतिम तारीख जाँचें।", "अर्ज सादर करण्यापूर्वी चालू अर्ज आणि अंतिम तारीख तपासा.")),
  ];
}

function LanguageSwitch({lang,change}) {
  return <div className="sp-languages" role="group" aria-label="Language / भाषा">
    <Globe size={15} aria-hidden="true"/>
    {Object.entries(languages).map(([code,name])=><button key={code} lang={code} aria-pressed={code===lang} onClick={()=>change(code)}>{name}</button>)}
  </div>;
}
const VOICE_BAR_COUNT = 18;
const VOICE_INITIAL_WAIT_MS = 9000;
const VOICE_SILENCE_GRACE_MS = 3200;

function Voice({apply, lite, revision}) {
  const lang = useContext(Language), t = useText();
  const [message,setMessage] = useState(""), [active,setActive] = useState(false);
  const [transcript,setTranscript] = useState(false);
  const [liveText,setLiveText] = useState("");
  const [speaking,setSpeaking] = useState(false);
  const [showSample,setShowSample] = useState(false);
  const rec = useRef(null), initialTimer = useRef(null), silenceTimer = useRef(null), restartTimer = useRef(null);
  const sessionRef = useRef(0), activeRef = useRef(false), fatalErrorRef = useRef(false);
  const finalTextRef = useRef(""), latestTextRef = useRef("");
  const streamRef = useRef(null), audioCtxRef = useRef(null), analyserRef = useRef(null), rafRef = useRef(null);
  const speechBoostRef = useRef(0), barElsRef = useRef([]), barLevelsRef = useRef(new Float32Array(VOICE_BAR_COUNT).fill(0.2));
  const unavailable = t("Microphone unavailable. Use the filters below.","माइक्रोफ़ोन उपलब्ध नहीं है। नीचे दिए फ़िल्टर चुनें।","मायक्रोफोन उपलब्ध नाही. खालील पर्याय वापरा.");
  const permissionDenied = t("Microphone permission blocked. Allow mic access or use the filters below.","माइक्रोफ़ोन अनुमति बंद है। अनुमति दें या नीचे दिए फ़िल्टर चुनें।","मायक्रोफोन परवानगी नाकारली आहे. परवानगी द्या किंवा खालील पर्याय वापरा.");

  function clearTimers() {
    clearTimeout(initialTimer.current);
    clearTimeout(silenceTimer.current);
    clearTimeout(restartTimer.current);
    initialTimer.current = null;
    silenceTimer.current = null;
    restartTimer.current = null;
  }

  function stopAudioVisualizer() {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    analyserRef.current = null;
    const ctx = audioCtxRef.current;
    audioCtxRef.current = null;
    if (ctx && ctx.state !== "closed") {
      try { ctx.close(); } catch { /* Ignore close errors. */ }
    }
    const stream = streamRef.current;
    streamRef.current = null;
    if (stream) {
      stream.getTracks().forEach(track => { try { track.stop(); } catch { /* Ignore stop errors. */ } });
    }
    barLevelsRef.current.fill(0.2);
    setSpeaking(false);
  }

  function stopRecognition() {
    const r = rec.current;
    rec.current = null;
    if (r) {
      r.onresult = r.onend = r.onerror = r.onspeechstart = r.onsoundstart = null;
      try { r.abort(); } catch { /* Already stopped. */ }
    }
  }

  function stop() {
    sessionRef.current += 1;
    activeRef.current = false;
    clearTimers();
    stopRecognition();
    stopAudioVisualizer();
  }

  function startWaveLoop(sessionId) {
    cancelAnimationFrame(rafRef.current);
    const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (lite || reduced) return;
    let freqBuf = null;
    const step = now => {
      if (sessionRef.current !== sessionId || !activeRef.current) return;
      const analyser = analyserRef.current;
      let energy = 0;
      if (analyser) {
        if (!freqBuf || freqBuf.length !== analyser.frequencyBinCount) freqBuf = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteFrequencyData(freqBuf);
        const startBin = 2;
        const endBin = Math.min(freqBuf.length, 46);
        let sum = 0;
        for (let i = startBin; i < endBin; i++) sum += freqBuf[i];
        const avg = sum / Math.max(1, endBin - startBin) / 255;
        energy = Math.max(0, Math.min(1, (avg - 0.045) * 3.1));
      } else {
        const sinceSpeech = now - speechBoostRef.current;
        if (sinceSpeech < 520) {
          energy = 0.45 + 0.42 * Math.abs(Math.sin(now * 0.015));
        }
      }
      const isHotNow = energy > 0.14 || (now - speechBoostRef.current) < 420;
      setSpeaking(prev => prev === isHotNow ? prev : isHotNow);
      for (let i = 0; i < VOICE_BAR_COUNT; i++) {
        const centerDist = Math.abs(i - (VOICE_BAR_COUNT - 1) / 2) / ((VOICE_BAR_COUNT - 1) / 2);
        const bell = 1 - centerDist * 0.48;
        let band = energy;
        if (analyser && freqBuf) {
          const bin = Math.min(freqBuf.length - 1, 2 + Math.floor(i * 2.1));
          const localVal = Math.max(0, Math.min(1, (freqBuf[bin] / 255 - 0.04) * 2.7));
          band = energy * 0.45 + localVal * 0.55;
        } else if (energy > 0.1) {
          band = energy * (0.65 + 0.35 * Math.sin(now * 0.018 + i * 0.65));
        }
        const idle = 0.2 + 0.08 * Math.sin(now * 0.004 + i * 0.5);
        const target = Math.max(0.18, Math.min(1, (idle + band * 0.85) * bell));
        const smoothed = barLevelsRef.current[i] + (target - barLevelsRef.current[i]) * 0.34;
        barLevelsRef.current[i] = smoothed;
        const el = barElsRef.current[i];
        if (el) {
          el.style.transform = `scaleY(${smoothed.toFixed(3)})`;
          el.classList.toggle("is-hot", smoothed > 0.52);
        }
      }
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
  }

  async function initMicAnalyser(sessionId) {
    const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (lite || reduced || !navigator.mediaDevices?.getUserMedia) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      if (sessionRef.current !== sessionId || !activeRef.current) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      streamRef.current = stream;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      if (ctx.state === "suspended") await ctx.resume().catch(() => {});
      if (sessionRef.current !== sessionId || !activeRef.current) return;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.72;
      source.connect(analyser);
      analyserRef.current = analyser;
    } catch {
      // Fallback wave animation driven by speech events keeps working without AnalyserNode.
    }
  }

  function finalizeSession(reason = "done") {
    const spoken = latestTextRef.current.trim();
    stop();
    setActive(false);
    setLiveText("");
    if (spoken) {
      const patch = voiceFields(spoken);
      setTranscript(true);
      if (Object.keys(patch.fields).length || patch.gender) {
        apply(patch, false);
        setMessage(t(
          "Filters updated from voice. Review below and tap Apply filters.",
          "आवाज़ से फ़िल्टर भर दिए गए हैं। नीचे जाँचें और फ़िल्टर लागू करें।",
          "आवाजावरून पर्याय भरले आहेत. खाली तपासा आणि निवड लागू करा."
        ));
      } else {
        setMessage(t(
          `Heard "${spoken}" — try mentioning course, state, or income.`,
          `"${spoken}" सुना — कृपया कक्षा, राज्य या आय बताएँ।`,
          `"${spoken}" ऐकले — कृपया शिक्षण, राज्य किंवा उत्पन्न सांगा.`
        ));
      }
      return;
    }
    if (reason === "timeout") {
      setMessage(t(
        "Didn't catch anything. Tap Fill by Voice and try again.",
        "आवाज़ स्पष्ट नहीं सुनाई दी। बोलकर भरें पर फिर टैप करें।",
        "आवाज ऐकू आला नाही. बोलून भरा वर पुन्हा टॅप करा."
      ));
    } else if (reason === "manual") {
      setMessage("");
    }
  }

  function scheduleSilenceClose(sessionId) {
    clearTimeout(initialTimer.current);
    initialTimer.current = null;
    clearTimeout(silenceTimer.current);
    silenceTimer.current = setTimeout(() => {
      if (sessionRef.current === sessionId && activeRef.current) {
        finalizeSession("silence");
      }
    }, VOICE_SILENCE_GRACE_MS);
  }

  function attachRecognition(Ctor, sessionId) {
    const r = new Ctor();
    rec.current = r;
    r.lang = locale[lang];
    r.interimResults = true;
    r.continuous = true;
    r.onresult = event => {
      if (sessionRef.current !== sessionId || rec.current !== r) return;
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const chunk = event.results[i]?.[0]?.transcript || "";
        if (event.results[i].isFinal) {
          finalTextRef.current = (finalTextRef.current + " " + chunk).trim();
        } else {
          interim = (interim + " " + chunk).trim();
        }
      }
      const combined = (finalTextRef.current + " " + interim).trim();
      latestTextRef.current = combined;
      setLiveText(combined);
      speechBoostRef.current = performance.now();
      if (combined) scheduleSilenceClose(sessionId);
    };
    r.onsoundstart = r.onspeechstart = () => {
      if (sessionRef.current !== sessionId || rec.current !== r) return;
      speechBoostRef.current = performance.now();
      if (latestTextRef.current) scheduleSilenceClose(sessionId);
    };
    r.onerror = event => {
      if (sessionRef.current !== sessionId || rec.current !== r) return;
      const err = event?.error;
      if (err === "no-speech" || err === "aborted") return;
      fatalErrorRef.current = true;
      stop();
      setActive(false);
      setLiveText("");
      setShowSample(true);
      setMessage(err === "not-allowed" || err === "service-not-allowed" ? permissionDenied : unavailable);
    };
    r.onend = () => {
      if (sessionRef.current !== sessionId || rec.current !== r) return;
      rec.current = null;
      if (!activeRef.current || fatalErrorRef.current) return;
      // Preserve any interim words captured before the engine paused, then keep listening.
      finalTextRef.current = latestTextRef.current;
      clearTimeout(restartTimer.current);
      restartTimer.current = setTimeout(() => {
        if (sessionRef.current !== sessionId || !activeRef.current) return;
        try {
          attachRecognition(Ctor, sessionId);
        } catch {
          finalizeSession("ended");
        }
      }, 120);
    };
    r.start();
  }

  useEffect(()=>{
    setMessage(""); setActive(false); setTranscript(false); setLiveText(""); setShowSample(false);
    return stop;
  },[revision,lang]);

  function runSample() {
    const sample = voiceSamples[lang] || voiceSamples.en;
    const patch = voiceFields(sample);
    apply(patch, false);
    setTranscript(true);
    setShowSample(false);
    setMessage(t(
      `Sample applied: "${sample}"`,
      `नमूना लागू: "${sample}"`,
      `नमुना लागू: "${sample}"`
    ));
  }

  function listen() {
    if (active) { finalizeSession("manual"); return; }
    stop();
    setTranscript(false);
    setLiveText("");
    finalTextRef.current = "";
    latestTextRef.current = "";
    fatalErrorRef.current = false;
    try {
      const Ctor = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
      if (!Ctor) { setShowSample(true); setMessage(unavailable); return; }
      const sessionId = ++sessionRef.current;
      activeRef.current = true;
      setActive(true);
      setMessage("");
      attachRecognition(Ctor, sessionId);
      initMicAnalyser(sessionId);
      startWaveLoop(sessionId);
      initialTimer.current = setTimeout(() => {
        if (sessionRef.current === sessionId && activeRef.current && !latestTextRef.current) {
          finalizeSession("timeout");
        }
      }, VOICE_INITIAL_WAIT_MS);
    } catch {
      stop(); setActive(false); setLiveText(""); setShowSample(true); setMessage(unavailable);
    }
  }

  return <div className="sp-voice">
    <div className="sp-voice-buttons">
      <button type="button" className={"sp-small sp-voice-main"+(active?" is-listening":"")} onClick={listen} aria-pressed={active}>
        {active?<MicOff aria-hidden="true"/>:<Mic aria-hidden="true"/>}
        {active?t("Stop listening","सुनना बंद करें","ऐकणे थांबवा"):t("Fill by Voice","बोलकर भरें","बोलून भरा")}
      </button>
      {!active && showSample && <button type="button" className="sp-small sp-voice-sample-btn" onClick={runSample}>
        <Sparkles size={14} aria-hidden="true"/>
        {t("Try sample voice","नमूना आवाज़ आज़माएँ","नमुना आवाज वापरा")}
      </button>}
    </div>
    {active && <div className="sp-voice-wave-box" aria-live="polite">
      {!lite && <div className="sp-voice-bars" aria-hidden="true">
        {Array.from({length:VOICE_BAR_COUNT},(_,i)=><span key={i} className="sp-voice-bar" ref={el=>{barElsRef.current[i]=el;}}/>)}
      </div>}
      <div className="sp-voice-wave-copy">
        <span className="sp-voice-wave-status">
          {speaking
            ? t("Listening… hearing you","सुन रहे हैं… बोलिए","ऐकत आहोत… बोला")
            : t("Listening… speak now","सुन रहे हैं… अब बोलें","ऐकत आहोत… आता बोला")}
        </span>
        {liveText && <span className="sp-voice-live-text">“{liveText}”</span>}
      </div>
    </div>}
    <div role="status" aria-live="polite">{!active && message && <p className={"sp-voice-note "+(transcript&&!lite?"sp-transcript":"")}>{message}</p>}</div>
  </div>;
}
function EligibilityFields({profile,update,lite=false}) {
  const lang=useContext(Language);
  return Object.entries(choices).map(([name, options])=>{
    const incomeField = name === "income";
    const exact = incomeField && profile.incomeLakh != null;
    const val = exact ? "exact" : profile[name];
    const isCustom = incomeField ? profile[name] !== "any" : profile[name] !== options[0];
    const list = [
      ...(exact ? [{ value: "exact", label: formatIncome(profile.incomeLakh, lang) }] : []),
      ...options.map(v => ({ value: v, label: labels[v][lang] })),
    ];
    return <ThemeSelect
      key={name}
      label={labels[name][lang]}
      value={val}
      accent={isCustom}
      lite={lite}
      options={list}
      onChange={value => {
        if (incomeField) {
          if (value !== "exact") update({income:value,incomeLakh:null});
        } else update({[name]:value});
      }}
    />;
  });
}
function GenderField({gender,change,lite=false}) {
  const lang=useContext(Language), t=useText();
  return <ThemeSelect
    label={t("Gender","लिंग","लिंग")}
    value={gender}
    accent={gender !== ""}
    lite={lite}
    options={Object.entries(genders).map(([value,label])=>({value,label:label[lang]}))}
    onChange={change}
  />;
}
function FirstGenField({checked,update}) {
  const lang=useContext(Language);
  return <label className="sp-check"><input type="checkbox" checked={checked} onChange={e=>update({firstGen:e.target.checked})}/>{firstGenLabel[lang]}</label>;
}
function Matcher({profile:applied,gender:appliedGender,opportunities,onApply,reset,lite,revision}) {
  const lang=useContext(Language), t=useText();
  const [profile,setDraft]=useState(applied);
  const [gender,setGender]=useState(appliedGender);
  const [voiceGender,setVoiceGender]=useState("");
  const update=patch=>setDraft(previous=>({...previous,...patch}));
  function changeGender(value) {
    setGender(value);
    setVoiceGender("");
  }
  function applyVoice({fields,gender:spokenGender},replace) {
    setDraft(previous=>({...(replace?defaults:previous),...fields}));
    if (replace || spokenGender) {
      setGender(spokenGender || "");
      setVoiceGender(spokenGender || "");
    }
  }
  const previewCount = opportunities.filter(o=>matches(o,profile,gender)).length;
  const isDirty = gender !== appliedGender || Object.keys(defaults).some(k=>profile[k]!==applied[k]);
  return <section className="sp-panel sp-matcher">
    <div className="sp-matcher-head">
      <div><span className="sp-kicker">{t("30-Second Matcher","30 सेकंड पात्रता","३० सेकंद पात्रता")}</span>
        <h2>{t("30-Second Eligibility Matcher","30 सेकंड में पात्रता जाँचें","३० सेकंदांत पात्रता तपासा")}</h2>
        <p className="sp-muted">{t("Choose your filters. Check the full eligibility rules in each guide.","अपने विकल्प चुनें। पात्रता की पूरी शर्तें मार्गदर्शिका में देखें।","तुमचे पर्याय निवडा. पात्रतेच्या सर्व अटी मार्गदर्शकात पाहा.")}</p></div>
      <Voice apply={applyVoice} lite={lite} revision={revision}/>
    </div>
    <div className="sp-fields sp-matcher-fields">
      <EligibilityFields profile={profile} update={update} lite={lite}/>
      <GenderField gender={gender} change={changeGender} lite={lite}/>
    </div>
    <div className="sp-filter-foot">
      <FirstGenField checked={profile.firstGen} update={update}/>
      {gender && voiceGender===gender && <span>{t("Voice selection","आवाज़ से चुना गया","आवाजावरून निवडले")} · {genders[gender][lang]}</span>}
      <div className="sp-filter-actions">
        <button type="button" className="sp-text" onClick={reset}><RotateCcw/>{t("Reset Filters","फ़िल्टर रीसेट करें","निवड साफ करा")}</button>
        <button type="button" className={"sp-primary"+(isDirty?" sp-apply-pending":"")} onClick={()=>onApply(profile,gender)}>{t("Apply filters","फ़िल्टर लागू करें","निवड लागू करा")} ({previewCount})</button>
      </div>
    </div>
  </section>;
}
function Source({o}) {
  const lang=useContext(Language), t=useText();
  return <div className="sp-source">
    <a href={o.officialUrl} target="_blank" rel="noopener noreferrer">{o.source[lang]} <ExternalLink size={12}/></a>
    {o.isLive ? <span className="sp-live-tag"><Radio size={13}/>{o.sourceLabel || t("Live API","लाइव फ़ीड","थेट माहिती")}</span>
      : <span><ShieldCheck size={14}/>{t("Source verified: ","स्रोत की जाँच: ","स्रोत तपासला: ")}{lang==="en"?o.verifiedDate:t("Nov 2026","नवंबर 2026","नोव्हेंबर २०२६")}</span>}
  </div>;
}
function Category({o}) {
  const lang=useContext(Language);
  return <span className={"sp-category sp-"+o.category.toLowerCase()}>{cats[o.category][lang]}</span>;
}
function Deadline({o}) {
  const lang=useContext(Language), t=useText();
  const badge = o.isLive ? (o.statusBadge || t("Live","लाइव","थेट")) : t("Portal","पोर्टल","पोर्टल");
  const isClosing = o.status==="closing" && (!o.deadlineDate || dayCount(o.deadlineDate) >= 0);
  return <span className={"sp-deadline"+(isClosing?" sp-closing":"")}><Clock size={14} aria-hidden="true"/>{badge} · {due(o,lang)}</span>;
}
function Card({o,profile,gender,saved,readyCount,onSave,open,lite,highlight,index=0}) {
  const lang=useContext(Language), t=useText();
  const reasons=matchReasons(o,profile,lang,gender);
  const incomeNote = incomeFit(profile,o.maxIncomeLakh) === "partial"
    ? t("Check the income limit","आय सीमा जाँचें","उत्पन्न मर्यादा तपासा") + " · " + formatIncome(o.maxIncomeLakh,lang)
    : null;
  const footNote = o.cycleNote ? o.cycleNote[lang] : warnDate[lang];
  const totalDocs = o.documents.length;
  if (lite) return <article className="sp-card sp-lite-row">
    <h3>{o.name[lang]}</h3>
    <p>{cats[o.category][lang]} · {o.isLive ? (o.sourceLabel || "Live") : t("Verified","सत्यापित","पडताळलेले")} · {due(o,lang)}</p>
    <Source o={o}/><p>{o.benefit[lang]}</p>
    {reasons.length>0&&<p className="sp-lite-reasons">{t("Why you qualify","कौन से मानदंड मिले","जुळलेले निकष")} · {reasons.join(" · ")}</p>}
    {incomeNote && <p className="sp-fine">{incomeNote}</p>}
    <p className="sp-fine">{footNote}</p>
    <div className="sp-card-actions"><button className="sp-guide-link" onClick={()=>open(o)}>{t("Plain-Language Guide","सरल भाषा में मार्गदर्शिका","सोप्या भाषेत मार्गदर्शक")} →</button>
      <button className="sp-save" aria-pressed={saved} onClick={onSave}>{saved?t("Saved","सहेजा गया","जतन केले"):t("Save","सहेजें","जतन करा")}</button></div>
  </article>;
  return <article className="sp-panel sp-card sp-reveal flex min-w-0 flex-col" style={{"--i":Math.min(index%6,5)}}>
    <div className="sp-card-meta"><Category o={o}/><Deadline o={o}/></div>
    <h3>{o.name[lang]}</h3><Source o={o}/>
    <p className="sp-benefit">{!lite && <GraduationCap/>}{o.benefit[lang]}</p>
    {reasons.length>0 && <div className={"sp-reasons "+(highlight?"sp-highlight":"")}>
      <span>{t("Why you qualify","कौन से मानदंड मिले","जुळलेले निकष")}</span>
      {reasons.map(r=><b key={r}>{!lite&&<Check size={12}/>} {r}</b>)}
    </div>}
    {incomeNote && <p className="sp-fine">{incomeNote}</p>}
    {(saved || readyCount > 0) && totalDocs > 0 && <div className="sp-doc-pill">
      <FolderCheck size={13} aria-hidden="true"/>
      <span>{t(readyCount+" of "+totalDocs+" docs ready",totalDocs+" में से "+readyCount+" दस्तावेज़ तैयार",totalDocs+" पैकी "+readyCount+" कागदपत्रे तयार")}</span>
    </div>}
    <p className="sp-fine">{footNote}</p>
    <div className="sp-card-actions">
      <button className="sp-guide-link" onClick={()=>open(o)}>{t("Plain-Language Guide","सरल भाषा में मार्गदर्शिका","सोप्या भाषेत मार्गदर्शक")} <ChevronRight/></button>
      <button className="sp-save" aria-pressed={saved} onClick={onSave}>{saved?<BookmarkCheck/>:<Bookmark/>}{saved?t("Saved","सहेजा गया","जतन केले"):t("Save","सहेजें","जतन करा")}</button>
    </div>
  </article>;
}
function Progress({count,total,core=false}) {
  const t=useText();
  const label = core
    ? t(count+" of "+total+" core documents ready",total+" में से "+count+" मुख्य दस्तावेज़ तैयार",total+" पैकी "+count+" मुख्य कागदपत्रे तयार")
    : t(count+" of "+total+" documents ready",total+" में से "+count+" दस्तावेज़ तैयार",total+" पैकी "+count+" कागदपत्रे तयार");
  const max = Math.max(1,total);
  return <div className="sp-progress"><div><span>{label}</span><b>{Math.round(count*100/max)}%</b></div>
    <progress max={max} value={count} aria-label={label}/></div>;
}
function DocumentProgress({o,docs,readyDocs}) {
  const ready = new Set([...docs,...readyDocs]);
  const required = new Set(o.documents.map(d=>d.id));
  return <Progress count={[...required].filter(id=>ready.has(id)).length} total={required.size}/>;
}
function useModalDialog(initialFocus) {
  const dialog=useRef(null);
  useEffect(()=>{
    const el=dialog.current, opener=document.activeElement;
    el.showModal();
    initialFocus?.current?.focus();
    const old=document.body.style.overflow; document.body.style.overflow="hidden";
    return ()=>{el.close(); document.body.style.overflow=old; opener?.focus?.({preventScroll:true});};
  },[initialFocus]);
  return dialog;
}
function dismissBackdrop(event,close) {
  if(event.target!==event.currentTarget) return;
  const bounds=event.currentTarget.getBoundingClientRect();
  if(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom) close();
}
function Guide({o,docs,readyDocs,toggle,close,changeLanguage,lite}) {
  const lang=useContext(Language),t=useText(),dialog=useModalDialog();
  return <dialog ref={dialog} className={"sp-dialog "+(lite?"sp-lite":"")} aria-labelledby="sp-guide-title" onCancel={e=>{e.preventDefault();close();}} onClick={e=>dismissBackdrop(e,close)}>
    <div className="sp-dialog-top"><LanguageSwitch lang={lang} change={changeLanguage}/><button className="sp-icon" onClick={close} autoFocus aria-label={t("Close guide","मार्गदर्शिका बंद करें","मार्गदर्शक बंद करा")}><X/></button></div>
    <div className="sp-dialog-body"><Category o={o}/><h2 id="sp-guide-title">{o.name[lang]}</h2><Source o={o}/>
      <p className="sp-muted">{o.cycleNote ? o.cycleNote[lang] : t("Closing / cycle","अंतिम तारीख","अंतिम तारीख")+" · "+dateLabel(o,lang)}. {warnDate[lang]}</p>
      <section><h3>{t("Am I eligible?","क्या मैं पात्र हूँ?","मी पात्र आहे का?")}</h3><ul>{o.eligibilityBullets[lang].map(s=><li key={s}>{s}</li>)}</ul></section>
      <section><h3>{t("What do I get?","मुझे क्या मिलेगा?","मला काय मिळेल?")}</h3><p>{o.benefit[lang]}</p></section>
      <section><h3>{t("Document checklist","दस्तावेज़ों की सूची","कागदपत्रांची यादी")}</h3><DocumentProgress o={o} docs={docs} readyDocs={readyDocs}/>
        {o.documents.map(d=>{
          const inWallet=readyDocs.includes(d.id);
          return <label className="sp-doc sp-check" key={d.id}>
            <input type="checkbox" checked={inWallet||docs.includes(d.id)} disabled={inWallet} onChange={()=>toggle(d.id)}/>
            <span>{d.label[lang]}{inWallet&&<span className="sp-wallet-badge">{t("Ready in Wallet","वॉलेट में तैयार","वॉलेटमध्ये तयार")}</span>}</span>
          </label>;
        })}</section>
      <DocumentReview key={o.id} opportunity={o} ready={[...docs,...readyDocs]}/>
      <section><h3>{t("How to apply","आवेदन कैसे करें","अर्ज कसा करावा")}</h3>
        <ol className="sp-stepper">{o.steps[lang].map((s,idx)=><li key={s} style={{"--i":idx}}><span className="sp-step-num" aria-hidden="true">{idx+1}</span><span>{s}</span></li>)}</ol>
      </section>
      <a className="sp-primary" target="_blank" rel="noopener noreferrer" href={o.officialUrl}>{t("Open Official Portal","आधिकारिक पोर्टल खोलें","अधिकृत पोर्टल उघडा")}<ExternalLink/></a>
      <p className="sp-fine">{t("Need help? Share this checklist with your college placement cell or counselor.","मदद चाहिए? यह सूची अपने कॉलेज के प्लेसमेंट प्रकोष्ठ या परामर्शदाता को दिखाएँ।","मदत हवी आहे? ही यादी महाविद्यालयाच्या रोजगार कक्षाला किंवा समुपदेशकाला दाखवा.")}</p>
    </div>
  </dialog>;
}
function DocumentReview({opportunity,ready}) {
  const lang=useContext(Language), t=useText();
  const [expiry,setExpiry]=useState(""),[readable,setReadable]=useState(false),[result,setResult]=useState("");
  async function check(){
    const formatSummary = (missingCount, expired) => [
      t(missingCount+" missing documents",missingCount+" दस्तावेज़ शेष",missingCount+" कागदपत्रे बाकी"),
      expired
        ? t("Certificate has expired","प्रमाणपत्र की अवधि समाप्त हो चुकी है","प्रमाणपत्राची मुदत संपली आहे")
        : expiry
          ? t("Date is current","तारीख मान्य है","तारीख वैध आहे")
          : t("Expiry date unspecified","समाप्ति तिथि दर्ज नहीं","मुदत समाप्ती तारीख नाही"),
      readable
        ? t("Text marked readable","दस्तावेज़ स्पष्ट पठनीय चिह्नित","मजकूर स्पष्ट वाचता येतो")
        : t("Check that all text is readable","सुनिश्चित करें कि सारा पाठ साफ़ दिखे","सर्व मजकूर स्पष्ट दिसतो का ते तपासा"),
    ].join(" · ");
    try{
      const response=await fetch("/api/document-check",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({required:opportunity.documents.map(d=>d.id),ready,expiry,readable})});
      if(!response.ok)throw Error();
      const data=await response.json();
      setResult(formatSummary(data.missing.length, data.expired));
    }catch{
      const missingCount=opportunity.documents.filter(d=>!ready.includes(d.id)).length;
      const today=new Date(Date.now()+19800000).toISOString().slice(0,10);
      setResult(formatSummary(missingCount, Boolean(expiry && expiry < today)));
    }
  }
  const [confirmed,setConfirmed]=useState([]);
  const missing=opportunity.documents.filter(doc=>!ready.includes(doc.id));
  const checks=[t("I compared the spelling of my name and my date of birth wherever they appear.","मैंने नाम की वर्तनी और जन्मतिथि का मिलान किया है।","मी नावाचे स्पेलिंग आणि जन्मतारीख जुळते का ते तपासले आहे.")];
  if (opportunity.documents.some(doc=>["income","domicile","caste","admission"].includes(doc.id)))
    checks.push(t("I checked certificate dates against the current official notice.","मैंने प्रमाणपत्र की तारीखें मौजूदा आधिकारिक सूचना से मिलाई हैं।","मी प्रमाणपत्रांच्या तारखा सध्याच्या अधिकृत सूचनेनुसार तपासल्या आहेत."));
  return <section><details className="sp-doc-review"><summary>{t("Check documents before applying","आवेदन से पहले दस्तावेज़ जाँचें","अर्जापूर्वी कागदपत्रे तपासा")}</summary>
    {missing.length>0 && <p>{t("Still to prepare","अभी तैयार करें","अजून तयार करायचे")} · {missing.map(d=>d.label[lang]).join(", ")}</p>}
    {checks.map((label,i)=><label key={i} className="sp-doc sp-check"><input type="checkbox" checked={confirmed.includes(i)} onChange={()=>setConfirmed(prev=>prev.includes(i)?prev.filter(n=>n!==i):[...prev,i])}/>{label}</label>)}
    {!missing.length && confirmed.length===checks.length && <p role="status">{t("Document self-check complete.","दस्तावेज़ों की स्व-जाँच पूरी हुई।","कागदपत्रांची स्व-तपासणी पूर्ण झाली.")}</p>}
    <div className="sp-doc-review-fields">
      <label className="sp-field-label">{t("Certificate expiry (optional)","प्रमाणपत्र की समाप्ति तिथि (वैकल्पिक)","प्रमाणपत्र समाप्ती तारीख (ऐच्छिक)")}
        <input type="date" value={expiry} onChange={e=>setExpiry(e.target.value)}/>
      </label>
      <label className="sp-doc sp-check"><input type="checkbox" checked={readable} onChange={e=>setReadable(e.target.checked)}/>{t("I can read every document clearly","मैं हर दस्तावेज़ को साफ़ पढ़ सकता हूँ","मला प्रत्येक कागदपत्र स्पष्ट वाचता येते")}</label>
      <div className="sp-doc-review-actions">
        <button type="button" className="sp-btn sp-btn-secondary sp-small" onClick={check}>{t("Check readiness","तैयारी जाँचें","तयारी तपासा")}</button>
        {result && <p role="status" className="sp-fine" style={{marginTop:0}}>{result}</p>}
      </div>
    </div>
  </details></section>;
}
const notices = [
  "Fresh applications are invited from full-time undergraduate students admitted after Class XII. Annual family income shall not exceed ₹4.5 lakh. Enclose the Class XII marksheet, income certificate and bank passbook. Renewal applicants must maintain 75% attendance. Verify Aadhaar-seeded account and NPCI mapping before submission. Illustrative closing date: 15 January 2027.",
  "Applicants domiciled in Maharashtra and admitted to an engineering degree or diploma through the Centralised Admission Process may seek fee reimbursement, provided annual family income does not exceed ₹8,00,000. Furnish domicile certificate, income certificate, bonafide certificate and fee receipt. Fresh and renewal forms are processed separately. Illustrative submission deadline: 31/12/2026.",
];
function Notice({value,onChange}) {
  const lang=useContext(Language),t=useText();
  const [upload, setUpload] = useState(null);
  const pdfInput = useRef(null);
  const textInput = useRef(null);
  const pendingFile = useRef(null);
  useEffect(() => () => { pendingFile.current = null; }, []);

  function editNotice(text) {
    pendingFile.current = null;
    setUpload(null);
    onChange(text);
  }

  async function importNotice(event) {
    const file = event.currentTarget.files[0];
    event.currentTarget.value = "";
    if (!file) return;

    pendingFile.current = file;
    setUpload({ status: "reading" });
    try {
      const result = await readNoticeFile(file);
      if (pendingFile.current !== file) return;
      if (result.error) {
        setUpload({ status: result.error });
        return;
      }
      onChange(result.text);
      setUpload({ status: "loaded", name: file.name });
    } catch {
      if (pendingFile.current === file) setUpload({ status: "failed" });
    } finally {
      if (pendingFile.current === file) pendingFile.current = null;
    }
  }

  const uploadMessages = {
    reading: t("Reading document…", "दस्तावेज़ पढ़ रहे हैं…", "कागदपत्र वाचत आहे…"),
    loaded: t("Text imported. You can review or edit it below.", "पाठ जोड़ दिया गया है। आप इसे नीचे देख या बदल सकते हैं।", "मजकूर जोडला आहे. तो खाली पाहता किंवा बदलता येईल."),
    format: t("Choose a PDF or TXT file.", "PDF या TXT फ़ाइल चुनें।", "PDF किंवा TXT फाइल निवडा."),
    size: t("Choose a file of 10 MB or less.", "10 MB या उससे छोटी फ़ाइल चुनें।", "10 MB किंवा त्यापेक्षा लहान फाइल निवडा."),
    pages: t("Choose a PDF with 50 pages or fewer.", "50 या उससे कम पन्नों वाला PDF चुनें।", "50 किंवा त्यापेक्षा कमी पानांचा PDF निवडा."),
    empty: t("No readable text found. If this is a scan, paste the notice text instead.", "पढ़ने योग्य पाठ नहीं मिला। अगर यह स्कैन है, तो सूचना का पाठ चिपकाएँ।", "वाचता येण्यासारखा मजकूर सापडला नाही. हे स्कॅन असल्यास सूचनेचा मजकूर पेस्ट करा."),
    failed: t("Could not read this file. Try an unlocked PDF or paste the notice text.", "फ़ाइल पढ़ी नहीं जा सकी। बिना पासवर्ड वाला PDF इस्तेमाल करें या सूचना का पाठ चिपकाएँ।", "फाइल वाचता आली नाही. पासवर्ड नसलेला PDF वापरा किंवा सूचनेचा मजकूर पेस्ट करा."),
  };
  const headings=[t("Who can apply","कौन आवेदन कर सकता है","अर्ज कोण करू शकतो"),t("Documents mentioned","बताए गए दस्तावेज़","नमूद केलेली कागदपत्रे"),t("Deadlines & dates","समय-सीमाएँ और तारीखें","मुदती व तारखा"),t("Watch out","इन बातों का ध्यान रखें","हे लक्षात ठेवा")];
  const results=React.useMemo(()=>parseNotice(value,lang),[value,lang]);
  return <>
    <div className="sp-page-heading"><h1>{t("Simplify Notice","सूचना आसान बनाएँ","सूचना सोपी करा")}</h1><p>{t("Upload a document or paste a notice to find its rules, documents and dates.","नियम, दस्तावेज़ और तारीखें जानने के लिए फ़ाइल जोड़ें या सूचना चिपकाएँ।","अटी, कागदपत्रे आणि तारखा शोधण्यासाठी फाइल जोडा किंवा सूचना पेस्ट करा.")}</p></div>
    <div className="sp-notice-layout"><section className="sp-panel sp-pad">
      <div className="sp-notice-upload">
        <div className="sp-notice-upload-actions">
          <button type="button" className="sp-primary" aria-describedby="sp-notice-file-help" onClick={()=>pdfInput.current.click()}>
            <FileText aria-hidden="true"/>{t("Upload PDF","PDF अपलोड करें","PDF अपलोड करा")}
          </button>
          <button type="button" className="sp-small" aria-describedby="sp-notice-file-help" onClick={()=>textInput.current.click()}>
            {t("Upload TXT","TXT अपलोड करें","TXT अपलोड करा")}
          </button>
        </div>
        <input ref={pdfInput} type="file" accept=".pdf,application/pdf" hidden onChange={importNotice}/>
        <input ref={textInput} type="file" accept=".txt,text/plain" hidden onChange={importNotice}/>
        <p id="sp-notice-file-help" className="sp-fine">{t("Text-based PDF or TXT, up to 10 MB. PDFs can have up to 50 pages. Files are read in this browser.","पाठ वाला PDF या TXT, अधिकतम 10 MB। PDF में अधिकतम 50 पन्ने हो सकते हैं। फ़ाइलें इसी ब्राउज़र में पढ़ी जाती हैं।","मजकूर असलेला PDF किंवा TXT, कमाल 10 MB. PDF मध्ये कमाल 50 पाने असू शकतात. फाइल याच ब्राउझरमध्ये वाचली जाते.")}</p>
        <div role="status">{upload && <p className="sp-fine">{upload.name && <strong>{upload.name} · </strong>}{uploadMessages[upload.status]}</p>}</div>
      </div>
      <label htmlFor="sp-notice" className="sp-label">{t("Original notice","मूल सूचना","मूळ सूचना")}</label>
      <div className="sp-samples">
        <button type="button" className="sp-btn sp-btn-secondary sp-small" onClick={()=>editNotice(notices[0])}>{t("Sample 1: UG Scholarship","नमूना 1: स्नातक छात्रवृत्ति","नमुना १: पदवी शिष्यवृत्ती")}</button>
        <button type="button" className="sp-btn sp-btn-secondary sp-small" onClick={()=>editNotice(notices[1])}>{t("Sample 2: Maharashtra CAP","नमूना 2: महाराष्ट्र CAP","नमुना २: महाराष्ट्र CAP")}</button>
      </div>
      <textarea id="sp-notice" rows={12} value={value} placeholder={t("Paste the notice text here…","सूचना का पाठ यहाँ चिपकाएँ…","सूचनेचा मजकूर इथे पेस्ट करा…")} onChange={e=>editNotice(e.target.value)}/>
      {value && <button type="button" className="sp-text" onClick={()=>editNotice("")}>{t("Clear notice","सूचना हटाएँ","सूचना साफ करा")}</button>}
      </section>
      <div aria-live="polite">{value.trim()?results.map((items,i)=><section className="sp-panel sp-result" style={{"--i":i}} key={i}><h2>{headings[i]}</h2><ul>{items.map((s,j)=><li key={i+"-"+j}>{s}</li>)}</ul></section>):<p className="sp-panel sp-pad">{t("Upload a document or paste a notice to begin.","शुरू करने के लिए फ़ाइल जोड़ें या सूचना चिपकाएँ।","सुरुवात करण्यासाठी फाइल जोडा किंवा सूचना पेस्ट करा.")}</p>}</div>
    </div>
  </>;
}
function Tracker({updateStage,items,tracked,readyDocs,open,remove,undoRemove,lastRemoved,browse,lite=false}) {
  const lang=useContext(Language),t=useText();
  return <><div className="sp-page-heading"><h1>{t("My Checklist","मेरी सूची","माझी यादी")}</h1>
    <p>{t("Saved opportunities and guides you’ve started, nearest deadline first.","सहेजे गए अवसर और शुरू की गई सूचियाँ, सबसे पास की तारीख पहले।","जतन केलेल्या संधी व सुरू केलेल्या याद्या, सर्वांत जवळची तारीख आधी.")}</p></div>
    {lastRemoved && <div className="sp-undo-bar" role="status">
      <span>{t("Removed from your checklist: ","सूची से हटाया गया: ","यादीतून काढले: ")}<strong>{lastRemoved.title}</strong></span>
      <button type="button" className="sp-btn sp-btn-secondary sp-small" onClick={undoRemove}><RotateCcw size={14} aria-hidden="true"/>{t("Undo","पूर्ववत करें","पूर्ववत करा")}</button>
    </div>}
    {items.length ? <div className="sp-track-list">{[true,false].map(known=>{
      const group=items.filter(o=>Boolean(o.isLive && o.deadlineDate && dayCount(o.deadlineDate)>=0)===known);
      return group.length>0 && <section className="sp-track-group" key={String(known)}><h2 className="sp-track-group-title">{known?t("Upcoming deadlines","आगामी अंतिम तिथियाँ","येणाऱ्या अंतिम तारखा"):t("Confirm deadline with provider","स्रोत पर अंतिम तिथि जाँचें","स्रोतावर अंतिम तारीख तपासा")}</h2>{group.map((o,idx)=><article className="sp-panel sp-track sp-reveal" style={{"--i":Math.min(idx,5)}} key={o.id}>
      <div className="sp-track-info"><div className="sp-card-meta">{!o.archived&&<Category o={o}/>}<Deadline o={o}/></div><h3>{o.name[lang]}</h3><span className="sp-muted">{dateLabel(o,lang)}</span></div>
      <div className="sp-track-controls"><ThemeSelect
        label={t("Application progress (optional)","आवेदन स्थिति (वैकल्पिक)","अर्जाची स्थिती (ऐच्छिक)")}
        value={tracked[o.id].stage||""}
        accent={Boolean(tracked[o.id].stage)}
        lite={lite}
        options={[
          {value:"",label:t("Unreported","रिपोर्ट नहीं किया गया","नोंदवलेले नाही")},
          {value:"applied",label:t("Application submitted","आवेदन जमा किया","अर्ज सादर केला")},
          {value:"interview",label:t("Interview","साक्षात्कार","मुलाखत")},
          {value:"selected",label:t("Selected","चयनित","निवड झाली")},
        ]}
        onChange={val=>updateStage(o.id,val)}
      /><DocumentProgress o={o} docs={tracked[o.id].docs} readyDocs={readyDocs}/><div className="sp-card-actions"><button type="button" className="sp-guide-link" disabled={o.archived} onClick={()=>open(o)}>{o.archived?t("Listing unavailable","सूची उपलब्ध नहीं","यादी उपलब्ध नाही"):t("Continue Checklist","सूची आगे भरें","यादी पुढे भरा")}<ChevronRight aria-hidden="true"/></button><button type="button" className="sp-btn sp-btn-danger sp-small" onClick={()=>remove(o.id,o.name[lang])}>{t("Remove","हटाएँ","काढा")}</button></div></div>
    </article>)}</section>})}</div> : <div className="sp-panel sp-empty"><Bookmark aria-hidden="true"/><h2>{t("Start your first checklist","अपनी पहली सूची शुरू करें","तुमची पहिली यादी सुरू करा")}</h2><p>{t("Save an opportunity or mark a document ready in its guide.","कोई अवसर सहेजें या उसकी मार्गदर्शिका में एक दस्तावेज़ तैयार चिह्नित करें।","एखादी संधी जतन करा किंवा तिच्या मार्गदर्शकात तयार कागदपत्रावर खूण करा.")}</p><button className="sp-primary" onClick={browse}>{t("Browse Eligible Opportunities","पात्र अवसर देखें","पात्र संधी पाहा")}<ChevronRight aria-hidden="true"/></button></div>}
  </>;
}

const emptyItem = {saved:false,docs:[]};
function StudentProfile({profile,meta,readyDocs,update,updateMeta,changeGender,toggleDoc,onSaveProfile,apply,reset,savedNote,lite=false}) {
  const lang=useContext(Language), t=useText();
  return <>
    <div className="sp-page-heading"><h1>{profileTitle[lang]}</h1></div>
    <div className="sp-profile-layout">
      <section className="sp-panel sp-pad sp-profile-panel" aria-labelledby="sp-eligibility-title">
        <h2 id="sp-eligibility-title">{t("Student Eligibility Profile","विद्यार्थी की पात्रता प्रोफ़ाइल","विद्यार्थ्याची पात्रता प्रोफाइल")}</h2>
        <p className="sp-muted">{t("Your selections also update the eligibility matcher in Discover.","आपके विकल्प अवसर खोजने वाले पृष्ठ की पात्रता जाँच में भी लागू होते हैं।","तुमची निवड संधी शोधण्याच्या पानावरील पात्रता तपासणीतही लागू होते.")}</p>
        <div className="sp-fields sp-profile-fields">
          <label>{t("Full name (optional)","पूरा नाम (वैकल्पिक)","पूर्ण नाव (ऐच्छिक)")}
            <input type="text" value={meta.name} maxLength={120} placeholder={t("e.g. Aarav Sharma","जैसे: आरव शर्मा","उदा. आरव शर्मा")} onChange={e=>updateMeta({name:e.target.value})}/>
          </label>
          <label>{t("City / District","शहर / ज़िला","शहर / जिल्हा")}
            <input type="text" value={meta.city} maxLength={120} placeholder={t("e.g. Pune","जैसे: पुणे","उदा. पुणे")} onChange={e=>updateMeta({city:e.target.value})}/>
          </label>
          <label>{t("College / School name","कॉलेज / स्कूल का नाम","महाविद्यालय / शाळेचे नाव")}
            <input type="text" value={meta.college} maxLength={120} placeholder={t("e.g. COEP Technological University","जैसे: कॉलेज का नाम","उदा. महाविद्यालयाचे नाव")} onChange={e=>updateMeta({college:e.target.value})}/>
          </label>
          <ThemeSelect
            label={t("Category","श्रेणी","प्रवर्ग")}
            value={meta.category}
            accent={Boolean(meta.category)}
            lite={lite}
            options={[
              {value:"",label:t("Select category","श्रेणी चुनें","प्रवर्ग निवडा")},
              ...Object.entries(categories).map(([value,label])=>({value,label:label[lang]})),
            ]}
            onChange={val=>updateMeta({category:val})}
          />
          <GenderField gender={meta.gender} change={changeGender} lite={lite}/>
          <label>{t("Previous marks %","पिछली परीक्षा के अंक (%)","मागील परीक्षेचे गुण (%)")}
            <input type="text" inputMode="decimal" value={meta.marks} maxLength={7} placeholder="e.g. 82.5" onChange={e=>{
              const marks=normalize(e.target.value).replace(",",".");
              if(validMarks(marks)) updateMeta({marks});
            }}/>
          </label>
          <EligibilityFields profile={profile} update={update} lite={lite}/>
        </div>
        <FirstGenField checked={profile.firstGen} update={update}/>
        <div className="sp-profile-actions">
          <button type="button" className="sp-btn sp-btn-primary" onClick={onSaveProfile}><Check size={16}/>{t("Save Profile","प्रोफ़ाइल सहेजें","प्रोफाइल जतन करा")}</button>
          <button type="button" className="sp-btn sp-btn-secondary" onClick={apply}>{t("View Matching Opportunities","मेल खाने वाले अवसर देखें","जुळणाऱ्या संधी पाहा")}<ChevronRight size={16}/></button>
          <button type="button" className="sp-btn sp-btn-outline" onClick={reset}><RotateCcw size={15}/>{t("Reset Profile","प्रोफ़ाइल रीसेट करें","प्रोफाइल रीसेट करा")}</button>
        </div>
        {savedNote && <p role="status" className="sp-profile-saved-note">{savedNote}</p>}
      </section>
      <section className="sp-panel sp-pad sp-profile-panel" aria-labelledby="sp-wallet-title">
        <h2 id="sp-wallet-title"><FolderCheck aria-hidden="true"/>{t("Master Document Readiness Wallet","सभी अवसरों के लिए दस्तावेज़ वॉलेट","सर्व संधींसाठी कागदपत्रांची यादी")}</h2>
        <p className="sp-muted">{t("Mark each document once to count it in every guide that requires it.","हर दस्तावेज़ को एक बार चिह्नित करें। जिन मार्गदर्शिकाओं में उसकी ज़रूरत है, वहाँ वह तैयार दिखेगा।","प्रत्येक कागदपत्रावर एकदाच खूण करा. ज्या मार्गदर्शकांत ते आवश्यक आहे, तिथे ते तयार दिसेल.")}</p>
        <Progress count={readyDocs.length} total={coreDocs.length} core/>
        <div className="sp-wallet-list">{coreDocs.map(id=><label className="sp-check" key={id}>
          <input type="checkbox" checked={readyDocs.includes(id)} onChange={()=>toggleDoc(id)}/>{docLabels[id][lang]}
        </label>)}</div>
      </section>
    </div>
  </>;
}
function currentView() {
  const view = new URLSearchParams(window.location.search).get("view");
  return ["discover","notice","tracker","profile"].includes(view) ? view : "home";
}
const SITE_ORIGIN = "https://setu-path.vercel.app";
const seoMeta = {
  home: {
    title: T("SetuPath — Scholarships & Student Opportunities India", "SetuPath — भारत में छात्रवृत्तियाँ और विद्यार्थी अवसर", "SetuPath — भारतातील शिष्यवृत्ती व विद्यार्थी संधी"),
    desc: T(
      "Discover scholarships, internships, fellowships, and competitions across India. Check eligibility, simplify circulars, and track checklists in EN, HI, MR.",
      "भारत भर में छात्रवृत्तियाँ, इंटर्नशिप, फ़ेलोशिप और प्रतियोगिताएँ खोजें। पात्रता जाँचें, आधिकारिक सूचनाएँ समझें और आवेदन सूची सहेजें।",
      "भारतभरातील शिष्यवृत्ती, इंटर्नशिप, फेलोशिप आणि स्पर्धा शोधा. पात्रता तपासा, अधिकृत सूचना समजून घ्या आणि अर्जाची यादी जतन करा."
    ),
  },
  discover: {
    title: T("Discover Eligible Scholarships & Internships | SetuPath", "पात्र छात्रवृत्तियाँ और इंटर्नशिप खोजें | SetuPath", "पात्र शिष्यवृत्ती व इंटर्नशिप शोधा | SetuPath"),
    desc: T(
      "Filter verified scholarships, internships, fellowships, and competitions by course, state, and family income. Use voice or 2G Lite Mode for fast access.",
      "पाठ्यक्रम, राज्य और पारिवारिक आय के आधार पर सत्यापित छात्रवृत्तियाँ, इंटर्नशिप, फ़ेलोशिप और प्रतियोगिताएँ छाँटें। बोलकर भरें और 2G लाइट मोड उपलब्ध है।",
      "शिक्षण, राज्य आणि कौटुंबिक उत्पन्नानुसार पडताळलेल्या शिष्यवृत्ती, इंटर्नशिप, फेलोशिप व स्पर्धा निवडा. बोलून भरा आणि 2G लाइट मोडसह जलद वापरा."
    ),
  },
  notice: {
    title: T("Simplify Official Notices & Circulars Free | SetuPath", "आधिकारिक सूचनाएँ और परिपत्र सरल बनाएँ | SetuPath", "अधिकृत सूचना व परिपत्रके सोपी करा | SetuPath"),
    desc: T(
      "Upload a PDF or paste any scholarship circular to extract eligibility rules, required documents, closing dates, and cautions privately in your browser.",
      "पात्रता नियम, आवश्यक दस्तावेज़, अंतिम तारीखें और सावधानियाँ जानने के लिए PDF अपलोड करें या परिपत्र चिपकाएँ — सभी डेटा आपके ब्राउज़र में सुरक्षित रहता है।",
      "पात्रतेचे नियम, आवश्यक कागदपत्रे, अंतिम तारखा आणि महत्त्वाच्या सूचना पाहण्यासाठी PDF अपलोड करा किंवा परिपत्रक पेस्ट करा — सर्व माहिती तुमच्या ब्राउझरमध्येच राहते."
    ),
  },
  tracker: {
    title: T("My Application Checklist & Deadline Tracker | SetuPath", "मेरी आवेदन सूची और अंतिम तिथि ट्रैकर | SetuPath", "माझी अर्ज यादी व अंतिम तारीख ट्रॅकर | SetuPath"),
    desc: T(
      "Save scholarships and internships, track required documents, monitor upcoming cutoff dates, and record your application stages locally or synced online.",
      "छात्रवृत्तियाँ और इंटर्नशिप सहेजें, आवश्यक दस्तावेज़ पूरे करें, आगामी अंतिम तिथियाँ देखें और अपने आवेदन की स्थिति डिवाइस या खाते में सहेजें।",
      "शिष्यवृत्ती व इंटर्नशिप जतन करा, आवश्यक कागदपत्रे तपासा, येणाऱ्या अंतिम तारखा पहा आणि अर्जाची प्रगती डिव्हाइसवर किंवा खात्यात जतन करा."
    ),
  },
  profile: {
    title: T("Student Eligibility Profile & Document Wallet | SetuPath", "विद्यार्थी पात्रता प्रोफ़ाइल और दस्तावेज़ वॉलेट | SetuPath", "विद्यार्थी पात्रता प्रोफाइल व कागदपत्र वॉलेट | SetuPath"),
    desc: T(
      "Save your education level, stream, state, income band, and document readiness wallet once to check eligibility across all opportunities on SetuPath.",
      "एक बार अपना शिक्षा स्तर, विषय, राज्य, आय वर्ग और दस्तावेज़ वॉलेट सहेजें और SetuPath के सभी अवसरों के लिए पात्रता तुरंत जाँचें।",
      "एकदा तुमचा शिक्षण स्तर, शाखा, राज्य, उत्पन्न गट आणि कागदपत्र वॉलेट जतन करा आणि SetuPath वरील सर्व संधींसाठी पात्रता लगेच तपासा."
    ),
  },
};
const ogLocales = { en: "en_IN", hi: "hi_IN", mr: "mr_IN" };

function Workspace({book,change,temporary}) {
  const {lang,lite,profile,profileMeta,readyDocs,tracked}=book, t=useText();
  const {gender}=profileMeta;
  const [tab,setTab]=useState(currentView), [cat,setCat]=useState(all), [sourceMode,setSourceMode]=useState("all"), [guide,setGuide]=useState(null);
  useEffect(()=>{
    const restore=()=>{setGuide(null);setTab(currentView());};
    window.addEventListener("popstate",restore);
    return ()=>window.removeEventListener("popstate",restore);
  },[]);
  const [notice,setNotice]=useState("");
  const auth=useAccount();
  const {user}=auth;
  const [authModal,setAuthModal]=useState({open:false,tab:"signin"});
  const [syncState,setSyncState]=useState("idle");
  const [profileSavedNote,setProfileSavedNote]=useState("");
  const [lastRemoved,setLastRemoved]=useState(null);
  const hydratedUserId=useRef(null), syncTimer=useRef(null), skipNextSync=useRef(false);
  const [revision,setRevision]=useState(0), [highlight,setHighlight]=useState(false);
  const [verifiedFeed,setVerifiedFeed]=useState(fallbackCatalog);
  const [liveFeed,setLiveFeed]=useState([]);
  const [liveState,setLiveState]=useState({status:"idle",sources:[],error:null});
  const header=useRef(null), feed=useRef(null), mainRef=useRef(null), demoTimer=useRef(null), scrollFrame=useRef(null);
  useEffect(()=>{
    const old=document.title;
    const oldLang=document.documentElement.lang;
    const meta=seoMeta[tab]||seoMeta.home;
    const title=meta.title[lang]||meta.title.en;
    const desc=meta.desc[lang]||meta.desc.en;
    const base=tab==="home"?`${SITE_ORIGIN}/`:`${SITE_ORIGIN}/?view=${tab}`;
    const sep=tab==="home"?"?":"&";
    const canonical=lang==="en"?base:`${base}${sep}lang=${lang}`;
    document.title=title;
    document.documentElement.lang=lang;
    const setAttr=(selector,attr,val)=>{const el=document.head.querySelector(selector); if(el) el.setAttribute(attr,val);};
    setAttr('meta[name="description"]',"content",desc);
    setAttr('link[rel="canonical"]',"href",canonical);
    setAttr('link[rel="alternate"][hreflang="en-IN"]',"href",base);
    setAttr('link[rel="alternate"][hreflang="hi-IN"]',"href",`${base}${sep}lang=hi`);
    setAttr('link[rel="alternate"][hreflang="mr-IN"]',"href",`${base}${sep}lang=mr`);
    setAttr('link[rel="alternate"][hreflang="x-default"]',"href",base);
    setAttr('meta[property="og:title"]',"content",title);
    setAttr('meta[property="og:description"]',"content",desc);
    setAttr('meta[property="og:url"]',"content",canonical);
    setAttr('meta[property="og:locale"]',"content",ogLocales[lang]||"en_IN");
    setAttr('meta[name="twitter:title"]',"content",title);
    setAttr('meta[name="twitter:description"]',"content",desc);
    return ()=>{document.title=old; document.documentElement.lang=oldLang;};
  },[tab,lang]);
  useEffect(()=>{
    let cancelled=false;
    fetch("/opportunities.json").then(r=>r.ok?r.json():null).then(rows=>{
      if(!cancelled&&Array.isArray(rows)&&rows.length) setVerifiedFeed(rows.map(hydrateEntry));
    }).catch(()=>{});
    return ()=>{cancelled=true;};
  },[]);
  async function syncLiveFeed() {
    setLiveState(s=>({...s,status:"loading",error:null}));
    try {
      const r=await fetch("/api/live");
      if(!r.ok) throw new Error("HTTP "+r.status);
      const data=await r.json();
      const hydrated=(Array.isArray(data?.items)?data.items:[]).map(hydrateEntry);
      setLiveFeed(hydrated);
      setLiveState({status:"ready",sources:data?.sources||[],updatedAt:data?.updatedAt||null,error:null});
    } catch {
      setLiveState(s=>({...s,status:"error",error:true}));
    }
  }
  useEffect(()=>{
    if(tab!=="home"&&!lite&&liveState.status==="idle") syncLiveFeed();
  },[lite,tab]);
  useEffect(()=>()=>{clearTimeout(demoTimer.current); clearTimeout(syncTimer.current); cancelAnimationFrame(scrollFrame.current);},[]);
  useEffect(()=>{
    if(!user?.id){hydratedUserId.current=null; setSyncState("idle"); return;}
    if(hydratedUserId.current===user.id) return;
    hydratedUserId.current=user.id;
    let active=true;
    (async()=>{
      try{
        const res=await auth.loadProfile();
        if(!active) return;
        if(res?.notebook){
          skipNextSync.current=true;
          change(b=>{
            const restored=clean(res.notebook);
            const fallbackName=user.user_metadata?.full_name?.trim()||"";
            if(!restored.profileMeta.name && fallbackName) restored.profileMeta.name=fallbackName;
            return restored;
          });
          setSyncState("saved");
        } else if(user.user_metadata?.full_name){
          change(b=>b.profileMeta.name?b:{...b,profileMeta:{...b.profileMeta,name:user.user_metadata.full_name.trim()}});
        }
      }catch{
        if(active) setSyncState("error");
      }
    })();
    return ()=>{active=false;};
  },[user?.id]);
  useEffect(()=>{
    if(!user?.id || hydratedUserId.current!==user.id) return;
    if(skipNextSync.current){skipNextSync.current=false; return;}
    clearTimeout(syncTimer.current);
    setSyncState("saving");
    syncTimer.current=setTimeout(async()=>{
      try{
        await auth.saveProfile(book);
        setSyncState("saved");
      }catch{
        setSyncState("error");
      }
    },900);
    return ()=>clearTimeout(syncTimer.current);
  },[user?.id,book.profile,book.profileMeta,book.readyDocs,book.tracked,book.lang,book.lite]);
  async function syncNow(){
    setSyncState("saving");
    try{
      await auth.saveProfile(book);
      setSyncState("saved");
      return "Profile and saved opportunities backed up.";
    }catch(e){
      setSyncState("error");
      throw e;
    }
  }
  async function handleSaveProfile(){
    setProfileSavedNote("");
    if(!user){
      setProfileSavedNote(t("Saved on this device. Sign in to back up across devices.","इस डिवाइस पर सहेजा गया। अन्य डिवाइस के लिए साइन इन करें।","या डिव्हाइसवर जतन केले. इतर डिव्हाइससाठी साइन इन करा."));
      return;
    }
    try{
      await syncNow();
      setProfileSavedNote(t("Profile saved and synced to your account.","प्रोफ़ाइल सहेजी गई और आपके खाते में सिंक हो गई।","प्रोफाइल जतन केली आणि तुमच्या खात्याशी सिंक झाली."));
    }catch{
      setProfileSavedNote(t("Saved on this device. Cloud sync will retry shortly.","इस डिवाइस पर सहेजा गया। क्लाउड सिंक फिर प्रयास करेगा।","या डिव्हाइसवर जतन केले. क्लाउड सिंक पुन्हा प्रयत्न करेल."));
    }
  }
  const setLang=next=>change(b=>({...b,lang:next}));
  const setProfile=patch=>change(b=>({...b,profile:{...b.profile,...patch}}));
  const setMeta=patch=>change(b=>{
    const nextMeta={...b.profileMeta,...patch};
    const trimmed=nextMeta.name.trim();
    const nextAuth=b.auth.signedIn&&patch.name!==undefined&&trimmed?{...b.auth,name:trimmed}:b.auth;
    return {...b,profileMeta:nextMeta,auth:nextAuth};
  });
  function changeGender(next) {
    setMeta({gender:next});
  }
  function navigate(next) {
    if(currentView()!==next) {
      const url=new URL(window.location.href);
      url.searchParams.set("view",next);
      url.hash="";
      window.history.pushState(null,"",url);
    }
    setTab(next);
    window.scrollTo({top:0,behavior:lite?"instant":"smooth"});
  }
  function resetDiscovery() {
    setCat(all); setSourceMode("all"); setRevision(r=>r+1);
  }
  function reset() {
    change(b=>({...b,profile:defaults,profileMeta:{...b.profileMeta,gender:""}}));
    resetDiscovery(); setHighlight(false);
  }
  function showMatches(focusResults=false) {
    navigate("discover");
    setHighlight(true);
    clearTimeout(demoTimer.current);
    demoTimer.current=setTimeout(()=>setHighlight(false),1400);
    cancelAnimationFrame(scrollFrame.current);
    scrollFrame.current=requestAnimationFrame(()=>{
      const results=feed.current, topBar=header.current;
      if(!results||!topBar) return;
      if(focusResults) results.querySelector("#sp-feed-title")?.focus({preventScroll:true});
      const offset=getComputedStyle(topBar).position==="sticky"?topBar.offsetHeight:0;
      window.scrollTo({top:window.scrollY+results.getBoundingClientRect().top-offset-14,behavior:lite?"instant":"smooth"});
    });
  }
  function updateItem(id,edit) {
    change(b=>({...b,tracked:{...b.tracked,[id]:edit(b.tracked[id]||emptyItem)}}));
  }
  const allOpportunities=[...liveFeed,...verifiedFeed];
  const byId=new Map(allOpportunities.map(o=>[o.id,o]));
  const items=Object.entries(tracked).map(([id,row])=>byId.get(id)||{...hydrateEntry({id,title:row.title||id,deadlineDate:row.deadline}),archived:true}).sort((a,b)=>(a.deadlineDate||"9999").localeCompare(b.deadlineDate||"9999"));
  const sourced=sourceMode==="verified"?verifiedFeed:sourceMode==="live"?liveFeed:allOpportunities;
  const eligible=sourced.filter(o=>matches(o,profile,gender));
  const visible=eligible.filter(o=>cat===all||o.category===cat)
    .sort((a,b)=>specificity(b,profile,gender)-specificity(a,profile,gender));
  const shownIds=tab==="discover"?JSON.stringify(visible.map(o=>o.id)):"[]";
  useEffect(()=>{
    const ids=JSON.parse(shownIds);
    if(ids.some(id=>!book.surfaced.includes(id))) change(b=>({...b,surfaced:[...new Set([...b.surfaced,...ids])]}));
  },[shownIds,book.surfaced]);
  const nearMatches=sourced.filter(o=>cat===all||o.category===cat).map(o=>({o,gaps:filterGaps(o,profile,gender)})).filter(item=>item.gaps.length===1);
  const activeLiveSources=liveState.sources.filter(s=>s.ok&&s.count>0).length;
  const tabs=[
    ["discover",Search,t("Discover","अवसर खोजें","संधी शोधा")],
    ["notice",FileText,t("Simplify Notice","सूचना आसान बनाएँ","सूचना सोपी करा")],
    ["tracker",BookmarkCheck,t("My Checklist","मेरी सूची","माझी यादी")],
    ["profile",User,profileTitle[lang]],
  ];
  const categoryNames={All:labels.All[lang],Scholarship:t("Scholarships","छात्रवृत्तियाँ","शिष्यवृत्त्या"),Internship:cats.Internship[lang]+(lang==="en"?"s":""),Fellowship:t("Fellowships","अध्येतावृत्तियाँ","संशोधनवृत्त्या"),Competition:t("Competitions","प्रतियोगिताएँ","स्पर्धा")};
  useEffect(()=>{
    const root=mainRef.current;
    if(!root) return;
    const targets=[...root.querySelectorAll(".sp-reveal")];
    if(!targets.length) return;
    const reduced=typeof window!=="undefined"&&window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if(lite||reduced||typeof IntersectionObserver==="undefined"){
      targets.forEach(el=>el.classList.add("is-visible"));
      return;
    }
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(entry.isIntersecting){
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }
    },{rootMargin:"70px 0px",threshold:0.02});
    targets.forEach(el=>{
      if(!el.classList.contains("is-visible")) observer.observe(el);
    });
    const frame=requestAnimationFrame(()=>{
      const vh=window.innerHeight||800;
      targets.forEach(el=>{
        const rect=el.getBoundingClientRect();
        if(rect.top<vh+60){
          el.classList.add("is-visible");
          observer.unobserve(el);
        }
      });
    });
    return ()=>{cancelAnimationFrame(frame); observer.disconnect();};
  },[tab,cat,sourceMode,shownIds,items.length,lite]);
  if(tab==="home") return <>
    <Landing lang={lang} languages={languages} setLang={setLang} profile={profile} Fields={EligibilityFields} lite={lite}
      signedIn={Boolean(user)} openAccount={()=>user||auth.mode==="offline"?navigate("profile"):setAuthModal({open:true,tab:"signin"})}
      apply={patch=>{setProfile(patch);setCat(all);setSourceMode("all");showMatches(true);}}/>
    <div className={"sp-app lp-auth-host "+(lite?"sp-lite":"")} lang={lang}>
      <style>{styles}</style>
      <AuthModal open={authModal.open} initialTab={authModal.tab} auth={auth} lang={lang} onClose={()=>setAuthModal(s=>({...s,open:false}))}/>
    </div>
  </>;
  return <div className={"sp-app "+(lite?"sp-lite":"")} lang={lang}>
    <style>{styles}</style>
    <a href="#sp-main" className="sp-skip-link">{t("Skip to main content","मुख्य सामग्री पर जाएँ","मुख्य मजकुरावर जा")}</a>
    <header className="sp-header" ref={header}><div className="sp-wrap sp-top">
      <a href="./" className="sp-brand flex items-center"><span className="sp-brand-symbol"><GraduationCap size={27} strokeWidth={1.8} aria-hidden="true"/></span><div>
        <strong>Setu<span>Path</span></strong><small>{t("Verified Opportunities & Plain-Language Guide","सत्यापित अवसर और सरल भाषा में मार्गदर्शन","पडताळलेल्या संधी व सोप्या भाषेत मार्गदर्शन")}</small>
      </div></a>
      <div className="sp-controls flex flex-wrap items-center"><LanguageSwitch lang={lang} change={setLang}/>
        <button className="sp-lite-switch" aria-pressed={lite} onClick={()=>change(b=>({...b,lite:!b.lite}))}><Zap aria-hidden="true"/>{t("Lite Mode (2G)","हल्का मोड (2G)","हलका मोड (2G)")}<span className="sp-switch" aria-hidden="true"/></button>
        <div className="sp-account-controls">
          {user ? (
            <button className="sp-btn sp-btn-secondary sp-account-pill" onClick={()=>navigate("profile")}>
              <User size={15} aria-hidden="true"/>
              <span>{profileMeta.name.trim() || user.user_metadata?.full_name || user.email}</span>
            </button>
          ) : auth.mode !== "offline" ? (
            <button className="sp-btn sp-btn-primary sp-header-auth-btn" onClick={()=>setAuthModal({open:true,tab:"signin"})}>
              <LogIn size={15} aria-hidden="true"/>
              <span>{signInLabel[lang]}</span>
            </button>
          ) : null}
        </div>
      </div></div>
      <nav className="sp-wrap sp-tabs" aria-label={t("Workspace","कार्यक्षेत्र","कार्यक्षेत्र")}>{tabs.map(([id,Icon,label])=><button key={id} aria-current={tab===id?"page":undefined} onClick={()=>navigate(id)}><Icon aria-hidden="true"/>{label}{id==="tracker"&&<span className="sp-count">{items.length}</span>}</button>)}</nav>
    </header>
    <main id="sp-main" ref={mainRef} className="sp-main flex-1"><div className="sp-wrap sp-tab-panel" key={tab}>
      {lite&&<p className="sp-status" role="status"><Zap/>{t("Low-Bandwidth View Active — live external API auto-sync paused to save data","कम बैंडविड्थ दृश्य चालू — डेटा बचाने के लिए लाइव फ़ीड रुका है","कमी बँडविड्थ दृश्य सुरू — डेटा वाचवण्यासाठी थेट सिंक थांबवले आहे")}</p>}
      {temporary&&<p className="sp-status" role="status"><AlertTriangle/>{t("Browser storage is unavailable. Changes last until this tab closes.","ब्राउज़र में सहेजना उपलब्ध नहीं है। बदलाव इस टैब के बंद होने तक रहेंगे।","ब्राउझरमध्ये जतन करता येत नाही. बदल हा टॅब बंद करेपर्यंत राहतील.")}</p>}
      {tab==="discover"&&<>
        <div className="sp-discover-hero">
          <div className="sp-page-heading sp-discover-heading">
            <h1>{t("Discover opportunities","अपने लिए अवसर खोजें","तुमच्यासाठी संधी शोधा")}</h1>
            <p className="sp-privacy"><ShieldCheck/>{t("Privacy-first: No login or Aadhaar required. Save locally or back up to your account.","गोपनीयता पहले: लॉगिन या आधार की ज़रूरत नहीं। अपनी सूची डिवाइस या खाते में सहेजें।","गोपनीयतेला प्राधान्य: लॉगिन किंवा आधार आवश्यक नाही. तुमची निवड व याद्या तुमच्या डिव्हाइसवरच राहतात.")}</p>
          </div>
          <div className="sp-summary-strip" role="region" aria-label={t("Progress overview","प्रगति सारांश","प्रगतीचा गोषवारा")}>
            <div className="sp-stat-card">
              <div>
                <span className="sp-stat-label">{t("Eligible Matches","पात्र अवसर","पात्र संधी")}</span>
                <strong className="sp-stat-val">{eligible.length}</strong>
              </div>
              <Sparkles size={18} className="sp-stat-icon" aria-hidden="true"/>
            </div>
            <button className="sp-stat-card sp-stat-btn" onClick={()=>navigate("profile")}>
              <div>
                <span className="sp-stat-label">{t("Document Wallet","दस्तावेज़ वॉलेट","कागदपत्र वॉलेट")}</span>
                <strong className="sp-stat-val">{readyDocs.length}/{coreDocs.length}</strong>
              </div>
              <FolderCheck size={18} className="sp-stat-icon" aria-hidden="true"/>
            </button>
            <button className="sp-stat-card sp-stat-btn" onClick={()=>navigate("tracker")}>
              <div>
                <span className="sp-stat-label">{t("Saved Checklists","सहेजी गई सूचियाँ","जतन केलेल्या याद्या")}</span>
                <strong className="sp-stat-val">{items.length}</strong>
              </div>
              <BookmarkCheck size={18} className="sp-stat-icon" aria-hidden="true"/>
            </button>
          </div>
        </div>
        <Matcher key={JSON.stringify([profile,gender,revision])} profile={profile} gender={gender} opportunities={sourced} reset={reset} revision={revision} lite={lite} onApply={(nextProfile,nextGender)=>{
          change(b=>({...b,profile:nextProfile,profileMeta:{...b.profileMeta,gender:nextGender}}));
          showMatches(true);
        }}/>
        <section className="sp-feed" ref={feed} aria-labelledby="sp-feed-title">
          <div className="sp-feed-head flex items-center justify-between"><h2 id="sp-feed-title" tabIndex={-1}>{t("Opportunity directory","अवसरों की सूची","संधींची यादी")}</h2>
            <div className="sp-feed-tools">
              <span className="sp-total" aria-live="polite">{t(visible.length+" of "+sourced.length+" opportunities", sourced.length+" में से "+visible.length+" अवसर",sourced.length+" पैकी "+visible.length+" संधी")}</span>
              <button className="sp-small sp-sync-btn" onClick={syncLiveFeed} disabled={liveState.status==="loading"}><RefreshCw className={liveState.status==="loading"?"sp-spin":""}/>{liveState.status==="loading"?t("Syncing live...","ताज़ा हो रहा है...","ताजे होत आहे..."):liveFeed.length?t("Refresh Live ("+liveFeed.length+")","लाइव ताज़ा करें ("+liveFeed.length+")","थेट ताजे करा ("+liveFeed.length+")"):t("Fetch Live Feed","लाइव अवसर लाएँ","थेट संधी आणा")}</button>
            </div></div>
          {liveState.status==="ready"&&<p className="sp-live-bar"><Radio size={13}/>{t("Feeds with openings","अवसर वाले स्रोत","संधी असलेले स्रोत")} · {activeLiveSources} · {liveState.sources.filter(s=>s.count>0).map(s=>s.name).join(", ")}</p>}
          {liveState.status==="error"&&<p className="sp-fine">{t("Live external feed unreachable right now — showing verified offline catalog.","लाइव बाहरी फ़ीड अभी उपलब्ध नहीं है — सत्यापित सूची दिखाई जा रही है।","थेट बाह्य स्रोत सध्या उपलब्ध नाही — पडताळलेली यादी दाखवत आहोत.")}</p>}
          <div className="sp-dir-filters">
            <div className="sp-filter-group">
              <span className="sp-filter-label">{t("Category","श्रेणी","प्रकार")}</span>
              <div className="sp-pills" role="group" aria-label={t("Category","श्रेणी","प्रकार")}>
                {Object.keys(categoryNames).map(k=><button key={k} aria-pressed={cat===k} onClick={()=>setCat(k)}>{categoryNames[k]}</button>)}
              </div>
            </div>
            <div className="sp-filter-group sp-source-group">
              <span className="sp-filter-label">{t("Data Source","स्रोत","स्रोत")}</span>
              <div className="sp-source-seg" role="group" aria-label={t("Data Source","स्रोत","स्रोत")}>
                <button className="sp-source-pill" aria-pressed={sourceMode==="all"} onClick={()=>setSourceMode("all")}>{t("All Sources","सभी स्रोत","सर्व स्रोत")}</button>
                <button className="sp-source-pill" aria-pressed={sourceMode==="verified"} onClick={()=>setSourceMode("verified")}>{t("Verified ("+verifiedFeed.length+")","सत्यापित ("+verifiedFeed.length+")","पडताळलेले ("+verifiedFeed.length+")")}</button>
                <button className="sp-source-pill" aria-pressed={sourceMode==="live"} onClick={()=>setSourceMode("live")}>{t("Live API ("+liveFeed.length+")","लाइव API ("+liveFeed.length+")","थेट API ("+liveFeed.length+")")}</button>
              </div>
            </div>
          </div>
          {visible.length>0?<div key={cat+"-"+sourceMode} className="sp-grid grid gap-4 md:grid-cols-2">{visible.map((o,idx)=>{
            const combined=new Set([...(tracked[o.id]?.docs||[]),...readyDocs]);
            const readyCount=o.documents.filter(d=>combined.has(d.id)).length;
            return <Card key={o.id} index={idx} o={o} profile={profile} gender={gender} lite={lite} highlight={highlight} saved={!!tracked[o.id]?.saved} readyCount={readyCount} onSave={()=>updateItem(o.id,v=>({...v,title:o.title,deadline:o.deadlineDate,saved:!v.saved}))} open={setGuide}/>;
          })}</div>:
          <div className="sp-panel sp-empty"><Search/><h3>{t("No opportunities match these filters","इन विकल्पों से कोई अवसर नहीं मिला","या निवडीशी जुळणारी संधी सापडली नाही")}</h3><p>{t("Try a wider income band or search across India.","आय सीमा हटाएँ या पूरे भारत में खोजें।","उत्पन्नाची मर्यादा काढा किंवा संपूर्ण भारतात शोधा.")}</p>
            <div className="sp-samples flex flex-wrap items-center"><button className="sp-primary" onClick={reset}><RotateCcw/>{t("Reset Filters","फ़िल्टर रीसेट करें","निवड साफ करा")}</button><button className="sp-small" onClick={()=>setProfile({state:india,income:"any"})}>{t("Broaden income / state","आय और राज्य की सीमा हटाएँ","उत्पन्न व राज्याची मर्यादा काढा")}</button></div></div>}
          {nearMatches.length>0 && <details className="sp-panel sp-pad sp-near-matches"><summary>{t("Near matches","करीबी मिलान","जवळच्या जुळणाऱ्या संधी")} ({nearMatches.length})</summary>
            <p className="sp-muted">{t("One filter differs. Check the listed requirement in the official notice.","एक फ़िल्टर अलग है। आधिकारिक सूचना में दी गई शर्त जाँचें।","एक पर्याय जुळत नाही. अधिकृत सूचनेतील अट तपासा.")}</p>
            {nearMatches.map(({o,gaps})=><div key={o.id} className="sp-card-actions sp-near-match-row"><button type="button" className="sp-guide-link" onClick={()=>setGuide(o)}>{o.name[lang]}</button><span className="sp-near-match-gap">{gaps[0](lang)}</span></div>)}
          </details>}
        </section>
      </>}
      {tab==="notice"&&<Notice value={notice} onChange={setNotice}/>}
      {tab==="tracker"&&<Tracker updateStage={(id,stage)=>updateItem(id,v=>({...v,stage,interviewed:stage==="interview"||(stage==="selected"&&v.interviewed)}))} items={items} tracked={tracked} readyDocs={readyDocs} open={setGuide} lite={lite} lastRemoved={lastRemoved} undoRemove={()=>{if(!lastRemoved) return; const {id,snapshot}=lastRemoved; updateItem(id,()=>snapshot); setLastRemoved(null);}} remove={(id,title)=>{const snapshot=tracked[id]; if(snapshot) setLastRemoved({id,title,snapshot}); updateItem(id,()=>emptyItem);}} browse={()=>navigate("discover")}/>}
      {tab==="profile"&&<>
        <Cloud auth={auth} book={book} restore={data=>change(()=>clean(data))} syncState={syncState} onSyncNow={syncNow} lang={lang} lite={lite} onOpenAuth={(modalTab="signin")=>setAuthModal({open:true,tab:modalTab})}/>
        <StudentProfile profile={profile} meta={profileMeta} readyDocs={readyDocs} update={setProfile} updateMeta={setMeta} changeGender={changeGender} lite={lite}
          toggleDoc={id=>change(b=>({...b,readyDocs:b.readyDocs.includes(id)?b.readyDocs.filter(d=>d!==id):[...b.readyDocs,id]}))}
          onSaveProfile={handleSaveProfile}
          savedNote={profileSavedNote}
          apply={()=>{handleSaveProfile();setCat(all);setSourceMode("all");showMatches(true);}}
          reset={()=>{change(b=>({...b,profile:defaults,profileMeta:emptyMeta}));resetDiscovery();setHighlight(false);setProfileSavedNote("");}}/>
      </>}
    </div></main>
    <footer className="sp-footer"><div className="sp-wrap"><strong className="sp-footer-gold">SetuPath · PS 06</strong> <span>{t("Free for Students | Institutional SaaS Ready for Colleges & NGOs • Optional account backups","विद्यार्थियों के लिए निःशुल्क | कॉलेज और गैर-सरकारी संगठनों के लिए संस्थागत सेवा • वैकल्पिक खाता बैकअप","विद्यार्थ्यांसाठी मोफत | महाविद्यालये व स्वयंसेवी संस्थांसाठी संस्थात्मक सेवा • ऐच्छिक खाते बॅकअप")}</span></div></footer>
    {guide&&<Guide o={guide} docs={tracked[guide.id]?.docs||[]} readyDocs={readyDocs} toggle={id=>updateItem(guide.id,v=>({...v,docs:v.docs.includes(id)?v.docs.filter(x=>x!==id):[...v.docs,id]}))} close={()=>setGuide(null)} changeLanguage={setLang} lite={lite}/>}
    <AuthModal open={authModal.open} initialTab={authModal.tab} auth={auth} lang={lang} onClose={()=>setAuthModal(s=>({...s,open:false}))}/>
  </div>;
}
export default function App() {
  const [book,change,temporary]=useNotebook();
  return <Language.Provider value={book.lang}><Workspace book={book} change={change} temporary={temporary}/></Language.Provider>;
}

