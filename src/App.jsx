import {regions, namedRegions} from "../lib/regions.js";
import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  Search, Mic, MicOff, Clock, ExternalLink, FileText, ShieldCheck,
  Zap, Globe, Bookmark, BookmarkCheck, ChevronRight, X, AlertTriangle,
  RotateCcw, Sparkles, GraduationCap, Check, RefreshCw, Radio,
  User, LogIn, LogOut, FolderCheck,
} from "lucide-react";

// The catalogue is a November 2026 prototype snapshot. All schedule dates
// are illustrative. Student profile and checklist data stay in the browser.
const T = (en, hi, mr) => ({ en, hi, mr });
const languages = { en: "EN", hi: "हिंदी", mr: "मराठी" };
const locale = { en: "en-IN", hi: "hi-IN", mr: "mr-IN" };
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
function hydrateEntry(raw) {
  const wrapText = v => (v && typeof v === "object" && "en" in v ? v : T(String(v || ""), String(v || ""), String(v || "")));
  const wrapLines = v => (v && typeof v === "object" && "en" in v ? v : rows(...(Array.isArray(v) ? v : []).map(line => T(line, line, line))));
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
    officialUrl: raw.officialUrl || "https://scholarships.gov.in/",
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

const defaults = { education: all, stream: all, state: india, income: "any", firstGen: false };
const demo = { education: ug, stream: tech, state: mh, income: "low", firstGen: true };
const emptyMeta = { name: "", city: "", college: "", category: "", marks: "", gender: "" };
const emptyAuth = { signedIn: false, emailOrPhone: "", name: "" };
const demoMeta = { name: "Nikhil", city: "Pune", college: "SetuPath Demo College", category: "General", marks: "82", gender: "male" };
const demoDocs = ["marks12", "marks", "income", "admission", "bank", "domicile", "fees", "resume"];
const caps = { any: null, low: 2.5, mid: 8, high: Infinity };
const key = "setupath.student.v1";
const shortText = (value, limit = 120) => typeof value === "string" ? value.slice(0, limit) : "";
const isKnownKey = (options,value) => typeof value === "string" && Object.hasOwn(options,value);
const validMarks = value => value === "" || (/^\d+(?:\.\d*)?$/.test(value) && Number(value) <= 100);
function clean(value) {
  const profile = { ...defaults };
  for (const [field, allowed] of Object.entries(choices)) {
    if (allowed.includes(value?.profile?.[field])) profile[field] = value.profile[field];
  }
  profile.firstGen = value?.profile?.firstGen === true;
  const tracked = Object.create(null);
  for (const [id, item] of Object.entries(value?.tracked || {})) {
    if (!item || typeof item !== "object") continue;
    const docs = Array.isArray(item.docs) ? item.docs.filter(d => isKnownKey(docLabels,d)) : [];
    if (item.saved === true || docs.length) tracked[id] = { saved: item.saved === true, docs };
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
  return { profile, profileMeta, auth, readyDocs, tracked, lang: isKnownKey(languages,value?.lang) ? value.lang : "en", lite: value?.lite === true };
}
function readLocal() {
  return clean(JSON.parse(window.localStorage.getItem(key)));
}
function useNotebook() {
  const [book, setBook] = useState(() => { try { return readLocal(); } catch { return clean(null); } });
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
function filterGaps(o, p, gender) {
  const accepts = (values, selected, wildcard) => selected === wildcard || values.includes(wildcard) || values.includes(selected);
  const incomeMaxLakh = caps[p.income];
  const gaps = [];
  if (!accepts(o.educationLevels,p.education,all)) gaps.push(lang => labels.education[lang]+" · "+o.educationLevels.map(v=>labels[v]?.[lang]||v).join(" / "));
  if (!accepts(o.streams,p.stream,all)) gaps.push(lang => labels.stream[lang]+" · "+o.streams.map(v=>labels[v]?.[lang]||v).join(" / "));
  if (!accepts(o.states,p.state,india)) gaps.push(lang => labels.state[lang]+" · "+o.states.map(v=>labels[v]?.[lang]||v).join(" / "));
  if (incomeMaxLakh !== null && o.maxIncomeLakh !== null && incomeMaxLakh > o.maxIncomeLakh)
    gaps.push(lang => labels.income[lang]+" ≤ "+new Intl.NumberFormat(locale[lang],{style:"currency",currency:"INR",maximumFractionDigits:0}).format(o.maxIncomeLakh*100000));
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
  if (o.maxIncomeLakh !== null && caps[p.income] !== null) reasons.push(T("Income band fits","आय सीमा में","उत्पन्न मर्यादेत")[lang]);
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
  if (!o.deadlineDate || !o.isLive) return T("Check deadline on source","स्रोत पर अंतिम तिथि देखें","स्रोतावर अंतिम तारीख तपासा")[lang];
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
  const lakh = numText.match(/(\d+(?:\.\d+)?)\s*(?:lakh?s?|lacs?|लाख)/i);
  const rupees = numText.match(/(?:₹|rs\.?|inr)\s*([\d,]+)|([\d,]{5,})\s*(?:rupees|रुपये|रुपए)/i);
  const amount = lakh ? Number(lakh[1]) : rupees ? Number((rupees[1] || rupees[2]).replace(/,/g,"")) / 100000 : null;
  if (amount !== null) {
    const below = /under|less than|below|से कम|पेक्षा कमी/.test(numText);
    const above = /above|more than|over|से अधिक|पेक्षा जास्त/.test(numText);
    fields.income = amount < 2.5 || (amount === 2.5 && below) ? "low" : amount > 8 || (amount === 8 && above) ? "high" : "mid";
  }
  const gender = /\b(?:girl|female|woman|daughter)\b|छात्रा|मुलगी|विद्यार्थिनी/.test(s) ? "female"
    : /\b(?:boy|male|man|son)\b|लड़का|मुलगा/.test(s) ? "male" : null;
  return { fields, gender };
}

const notices = [
  "Fresh applications are invited from full-time undergraduate students admitted after Class XII. Annual family income shall not exceed ₹4.5 lakh. Enclose the Class XII marksheet, income certificate and bank passbook. Renewal applicants must maintain 75% attendance. Verify Aadhaar-seeded account and NPCI mapping before submission. Illustrative closing date: 15 January 2027.",
  "Applicants domiciled in Maharashtra and admitted to an engineering degree or diploma through the Centralised Admission Process may seek fee reimbursement, provided annual family income does not exceed ₹8,00,000. Furnish domicile certificate, income certificate, bonafide certificate and fee receipt. Fresh and renewal forms are processed separately. Illustrative submission deadline: 31/12/2026.",
];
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
function Voice({apply, lite, revision}) {
  const lang = useContext(Language), t = useText();
  const [message,setMessage] = useState(""), [active,setActive] = useState(false);
  const [transcript,setTranscript] = useState(false);
  const rec = useRef(null), timer = useRef(null);
  const unavailable = t("Microphone unavailable—use the sample voice chips or filters below","माइक्रोफ़ोन उपलब्ध नहीं है। नमूना आवाज़ या नीचे दिए फ़िल्टर चुनें।","मायक्रोफोन उपलब्ध नाही. नमुना आवाज किंवा खालील पर्याय वापरा.");
  function stop() {
    const r = rec.current;
    rec.current = null;
    if (r) { r.onresult = r.onend = r.onerror = null; try { r.abort(); } catch { /* Already stopped. */ } }
    clearTimeout(timer.current);
  }
  useEffect(()=>{
    setMessage(""); setActive(false); setTranscript(false);
    return stop;
  },[revision,lang]);
  function sample(code) {
    stop(); setActive(false); setTranscript(true); setMessage(voiceSamples[code]);
    apply(voiceFields(voiceSamples[code]),true);
    timer.current = setTimeout(()=>{setMessage(""); setTranscript(false);},1000);
  }
  function listen() {
    if (active) { stop(); setActive(false); setMessage(""); return; }
    stop(); setTranscript(false);
    try {
      const Ctor = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
      if (!Ctor) { setMessage(unavailable); return; }
      const r = new Ctor(); rec.current = r;
      r.lang = locale[lang]; r.interimResults = false; r.continuous = false;
      r.onresult = event => {
        if (rec.current !== r) return;
        const spoken = event.results?.[0]?.[0]?.transcript || "";
        const patch = voiceFields(spoken);
        if (Object.keys(patch.fields).length || patch.gender) {
          apply(patch,false);
          setMessage(t("Filters updated. Review your selections below.","फ़िल्टर बदल गए हैं। नीचे अपने विकल्प जाँचें।","पर्याय बदलले आहेत. खाली निवड तपासा."));
        } else setMessage(t("No filter recognised. Try a sample or use the filters.","कोई फ़िल्टर पहचाना नहीं गया। नमूना या नीचे के विकल्प चुनें।","कोणताही पर्याय ओळखता आला नाही. नमुना किंवा खालील पर्याय वापरा."));
      };
      r.onerror = ()=>{ if (rec.current===r) { setMessage(unavailable); setActive(false); } };
      r.onend = ()=>{ if (rec.current===r) { rec.current=null; setActive(false); } };
      setMessage(""); r.start(); setActive(true);
    } catch { stop(); setActive(false); setMessage(unavailable); }
  }
  return <div className="sp-voice">
    <div className="sp-voice-buttons">
      <button className="sp-small sp-voice-main" onClick={listen} aria-pressed={active}>{active?<MicOff/>:<Mic/>}{active?t("Stop listening","सुनना बंद करें","ऐकणे थांबवा"):t("Fill by Voice","बोलकर भरें","बोलून भरा")}</button>
      <button className="sp-small" onClick={()=>sample("mr")}>{t("Demo Voice: मराठी","आवाज़ का नमूना: मराठी","नमुना आवाज: मराठी")}</button>
      <button className="sp-small" onClick={()=>sample("hi")}>{t("Demo Voice: हिंदी 12th","आवाज़ का नमूना: हिंदी 12वीं","नमुना आवाज: हिंदी १२वी")}</button>
    </div>
    <div role="status" aria-live="polite">{message && <p className={"sp-voice-note "+(transcript&&!lite?"sp-transcript":"")}>{message}</p>}</div>
  </div>;
}
function EligibilityFields({profile,update}) {
  const lang=useContext(Language);
  return Object.entries(choices).map(([name, options])=><label key={name}>{labels[name][lang]}
    <select value={profile[name]} onChange={e=>update({[name]:e.target.value})}>{options.map(v=><option key={v} value={v}>{labels[v][lang]}</option>)}</select>
  </label>);
}
function GenderField({gender,change}) {
  const lang=useContext(Language), t=useText();
  return <label>{t("Gender","लिंग","लिंग")}
    <select value={gender} onChange={e=>change(e.target.value)}>
      {Object.entries(genders).map(([value,label])=><option key={value} value={value}>{label[lang]}</option>)}
    </select>
  </label>;
}
function FirstGenField({checked,update}) {
  const lang=useContext(Language);
  return <label className="sp-check"><input type="checkbox" checked={checked} onChange={e=>update({firstGen:e.target.checked})}/>{firstGenLabel[lang]}</label>;
}
function Matcher({profile:applied,gender:appliedGender,onApply,reset,lite,revision}) {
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
  return <section className="sp-panel sp-matcher">
    <div className="sp-matcher-head">
      <div><span className="sp-kicker">{t("30-Second Matcher","30 सेकंड पात्रता","३० सेकंद पात्रता")}</span>
        <h2>{t("30-Second Eligibility Matcher","30 सेकंड में पात्रता जाँचें","३० सेकंदांत पात्रता तपासा")}</h2>
        <p className="sp-muted">{t("Choose your filters. Check the full eligibility rules in each guide.","अपने विकल्प चुनें। पात्रता की पूरी शर्तें मार्गदर्शिका में देखें।","तुमचे पर्याय निवडा. पात्रतेच्या सर्व अटी मार्गदर्शकात पाहा.")}</p></div>
      <Voice apply={applyVoice} lite={lite} revision={revision}/>
    </div>
    <div className="sp-fields sp-matcher-fields">
      <EligibilityFields profile={profile} update={update}/>
      <GenderField gender={gender} change={changeGender}/>
    </div>
    <div className="sp-filter-foot">
      <FirstGenField checked={profile.firstGen} update={update}/>
      {gender && voiceGender===gender && <span>{t("Voice selection","आवाज़ से चुना गया","आवाजावरून निवडले")} · {genders[gender][lang]}</span>}
      <button className="sp-text" onClick={reset}><RotateCcw/>{t("Reset Filters","फ़िल्टर रीसेट करें","निवड साफ करा")}</button>
      <button className="sp-primary" onClick={()=>onApply(profile,gender)}>{t("Apply filters","फ़िल्टर लागू करें","निवड लागू करा")}</button>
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
  return <span className={"sp-deadline"+(o.status==="closing"?" sp-closing":"")}><Clock size={14}/>{badge} · {due(o,lang)}</span>;
}
function Card({o,profile,gender,saved,readyCount,onSave,open,lite,highlight}) {
  const lang=useContext(Language), t=useText();
  const reasons=matchReasons(o,profile,lang,gender);
  const footNote = o.cycleNote ? o.cycleNote[lang] : warnDate[lang];
  const totalDocs = o.documents.length;
  if (lite) return <article className="sp-card sp-lite-row">
    <h3>{o.name[lang]}</h3>
    <p>{cats[o.category][lang]} · {o.isLive ? (o.sourceLabel || "Live") : t("Verified","सत्यापित","पडताळलेले")} · {due(o,lang)}</p>
    <Source o={o}/><p>{o.benefit[lang]}</p>
    {reasons.length>0&&<p className="sp-lite-reasons">{t("Why you qualify","कौन से मानदंड मिले","जुळलेले निकष")} · {reasons.join(" · ")}</p>}
    <p className="sp-fine">{footNote}</p>
    <div className="sp-card-actions"><button className="sp-guide-link" onClick={()=>open(o)}>{t("Plain-Language Guide","सरल भाषा में मार्गदर्शिका","सोप्या भाषेत मार्गदर्शक")} →</button>
      <button className="sp-save" aria-pressed={saved} onClick={onSave}>{saved?t("Saved","सहेजा गया","जतन केले"):t("Save","सहेजें","जतन करा")}</button></div>
  </article>;
  return <article className="sp-panel sp-card flex min-w-0 flex-col">
    <div className="sp-card-meta"><Category o={o}/><Deadline o={o}/></div>
    <h3>{o.name[lang]}</h3><Source o={o}/>
    <p className="sp-benefit">{!lite && <GraduationCap/>}{o.benefit[lang]}</p>
    {reasons.length>0 && <div className={"sp-reasons "+(highlight?"sp-highlight":"")}>
      <span>{t("Why you qualify","कौन से मानदंड मिले","जुळलेले निकष")}</span>
      {reasons.map(r=><b key={r}>{!lite&&<Check size={12}/>} {r}</b>)}
    </div>}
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
      <p className="sp-muted">{o.cycleNote ? o.cycleNote[lang] : t("Closing / cycle","अंतिम तारीख","अंतिम तारीख")} · {dateLabel(o,lang)}. {warnDate[lang]}</p>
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
        <ol className="sp-stepper">{o.steps[lang].map((s,idx)=><li key={s}><span className="sp-step-num" aria-hidden="true">{idx+1}</span><span>{s}</span></li>)}</ol>
      </section>
      <a className="sp-primary" target="_blank" rel="noopener noreferrer" href={o.officialUrl}>{t("Open Official Portal","आधिकारिक पोर्टल खोलें","अधिकृत पोर्टल उघडा")}<ExternalLink/></a>
      <p className="sp-fine">{t("Need help? Share this checklist with your college placement cell or counselor.","मदद चाहिए? यह सूची अपने कॉलेज के प्लेसमेंट प्रकोष्ठ या परामर्शदाता को दिखाएँ।","मदत हवी आहे? ही यादी महाविद्यालयाच्या रोजगार कक्षाला किंवा समुपदेशकाला दाखवा.")}</p>
    </div>
  </dialog>;
}
function DocumentReview({opportunity,ready}) {
  const lang=useContext(Language), t=useText();
  const [confirmed,setConfirmed]=useState([]);
  const missing=opportunity.documents.filter(doc=>!ready.includes(doc.id));
  const checks=[t("I compared the spelling of my name and my date of birth wherever they appear.","मैंने नाम की वर्तनी और जन्मतिथि का मिलान किया है।","मी नावाचे स्पेलिंग आणि जन्मतारीख जुळते का ते तपासले आहे.")];
  if (opportunity.documents.some(doc=>["income","domicile","caste","admission"].includes(doc.id)))
    checks.push(t("I checked certificate dates against the current official notice.","मैंने प्रमाणपत्र की तारीखें मौजूदा आधिकारिक सूचना से मिलाई हैं।","मी प्रमाणपत्रांच्या तारखा सध्याच्या अधिकृत सूचनेनुसार तपासल्या आहेत."));
  return <section><details><summary>{t("Check documents before applying","आवेदन से पहले दस्तावेज़ जाँचें","अर्जापूर्वी कागदपत्रे तपासा")}</summary>
    {missing.length>0 && <p>{t("Still to prepare","अभी तैयार करें","अजून तयार करायचे")} · {missing.map(d=>d.label[lang]).join(", ")}</p>}
    {checks.map((label,i)=><label key={i} className="sp-doc sp-check"><input type="checkbox" checked={confirmed.includes(i)} onChange={()=>setConfirmed(prev=>prev.includes(i)?prev.filter(n=>n!==i):[...prev,i])}/>{label}</label>)}
    {!missing.length && confirmed.length===checks.length && <p role="status">{t("Document self-check complete.","दस्तावेज़ों की स्व-जाँच पूरी हुई।","कागदपत्रांची स्व-तपासणी पूर्ण झाली.")}</p>}
  </details></section>;
}
function Notice({value,onChange}) {
  const lang=useContext(Language),t=useText();
  const headings=[t("Who can apply","कौन आवेदन कर सकता है","अर्ज कोण करू शकतो"),t("Documents mentioned","बताए गए दस्तावेज़","नमूद केलेली कागदपत्रे"),t("Deadlines & dates","समय-सीमाएँ और तारीखें","मुदती व तारखा"),t("Watch out","इन बातों का ध्यान रखें","हे लक्षात ठेवा")];
  const results=React.useMemo(()=>parseNotice(value,lang),[value,lang]);
  return <>
    <div className="sp-page-heading"><h1>{t("Simplify Notice","सूचना आसान बनाएँ","सूचना सोपी करा")}</h1><p>{t("Paste a circular to find its rules, documents and dates as you type.","परिपत्र चिपकाएँ। उसके नियम, दस्तावेज़ और तारीखें तुरंत देखें।","परिपत्रक इथे पेस्ट करा. त्यातील अटी, कागदपत्रे व तारखा लगेच पाहा.")}</p></div>
    <div className="sp-notice-layout"><section className="sp-panel sp-pad"><label htmlFor="sp-notice" className="sp-label">{t("Original notice","मूल सूचना","मूळ सूचना")}</label>
      <div className="sp-samples flex flex-wrap items-center"><button className="sp-small" onClick={()=>onChange(notices[0])}><FileText/>{t("Load NSP Circular Sample","एनएसपी परिपत्र का नमूना","एनएसपी परिपत्रकाचा नमुना")}</button>
      <button className="sp-small" onClick={()=>onChange(notices[1])}><FileText/>{t("Load MahaDBT Fee-Waiver Rule Sample","महाडीबीटी शुल्क छूट का नमूना","महाडीबीटी शुल्क सवलतीचा नमुना")}</button></div>
      <textarea id="sp-notice" rows={12} value={value} onChange={e=>onChange(e.target.value)}/>
      <p className="sp-fine">{t("Paste only the notice text. This text stays in this tab.","केवल सूचना का पाठ चिपकाएँ। यह पाठ इसी टैब में रहता है।","फक्त सूचनेचा मजकूर पेस्ट करा. हा मजकूर याच टॅबमध्ये राहतो.")}</p></section>
      <div>{value.trim()?results.map((items,i)=><section className="sp-panel sp-result" key={i}><h3>{headings[i]}</h3><ul>{items.map(s=><li key={s}>{s}</li>)}</ul></section>):<p className="sp-panel sp-pad">{t("Paste text or load either sample to begin.","शुरू करने के लिए सूचना चिपकाएँ या कोई नमूना चुनें।","सुरुवात करण्यासाठी मजकूर पेस्ट करा किंवा नमुना निवडा.")}</p>}</div>
    </div>
  </>;
}
function Tracker({items,tracked,readyDocs,open,remove,browse}) {
  const lang=useContext(Language),t=useText();
  return <><div className="sp-page-heading"><h1>{t("My Checklist","मेरी सूची","माझी यादी")}</h1>
    <p>{t("Saved opportunities and guides you’ve started, nearest deadline first.","सहेजे गए अवसर और शुरू की गई सूचियाँ, सबसे पास की तारीख पहले।","जतन केलेल्या संधी व सुरू केलेल्या याद्या, सर्वांत जवळची तारीख आधी.")}</p></div>
    {items.length ? <div className="sp-track-list">{items.map(o=><article className="sp-panel sp-track" key={o.id}>
      <div><div className="sp-card-meta"><Category o={o}/><Deadline o={o}/></div><h3>{o.name[lang]}</h3><span className="sp-muted">{dateLabel(o,lang)}</span></div>
      <div><DocumentProgress o={o} docs={tracked[o.id].docs} readyDocs={readyDocs}/><div className="sp-card-actions"><button className="sp-guide-link" onClick={()=>open(o)}>{t("Continue Checklist","सूची आगे भरें","यादी पुढे भरा")}<ChevronRight/></button><button className="sp-text" onClick={()=>remove(o.id)}>{t("Remove","हटाएँ","काढा")}</button></div></div>
    </article>)}</div> : <div className="sp-panel sp-empty"><Bookmark/><h2>{t("Start your first checklist","अपनी पहली सूची शुरू करें","तुमची पहिली यादी सुरू करा")}</h2><p>{t("Save an opportunity or mark a document ready in its guide.","कोई अवसर सहेजें या उसकी मार्गदर्शिका में एक दस्तावेज़ तैयार चिह्नित करें।","एखादी संधी जतन करा किंवा तिच्या मार्गदर्शकात तयार कागदपत्रावर खूण करा.")}</p><button className="sp-primary" onClick={browse}>{t("Browse Eligible Opportunities","पात्र अवसर देखें","पात्र संधी पाहा")}<ChevronRight/></button></div>}
  </>;
}

const emptyItem = {saved:false,docs:[]};
function AccountDialog({close,signIn,signInDemo,lite}) {
  const lang=useContext(Language), t=useText(), closeButton=useRef(null), dialog=useModalDialog(closeButton);
  function submitLocal(event) {
    event.preventDefault();
    const fields=new FormData(event.currentTarget);
    signIn(String(fields.get("identifier")).trim(),String(fields.get("displayName")).trim());
  }
  return <dialog ref={dialog} className={"sp-dialog sp-account-dialog"+(lite?" sp-lite":"")} aria-labelledby="sp-account-title" aria-describedby="sp-account-note" onCancel={e=>{e.preventDefault();close();}} onClick={e=>dismissBackdrop(e,close)}>
    <div className="sp-dialog-top">
      <h2 id="sp-account-title">{signInLabel[lang]}</h2>
      <button ref={closeButton} className="sp-icon" onClick={close} aria-label={t("Close sign-in","साइन इन बंद करें","साइन इन बंद करा")}><X/></button>
    </div>
    <div className="sp-dialog-body">
      <p id="sp-account-note" className="sp-muted">{t("Demo / Local Session Sync. Your details stay in this browser. No Aadhaar or server upload.","डेमो / इसी ब्राउज़र के लिए सत्र। आपकी जानकारी इसी ब्राउज़र में रहती है। आधार या सर्वर पर अपलोड की ज़रूरत नहीं।","नमुना / याच ब्राउझरपुरते सत्र. तुमची माहिती याच ब्राउझरमध्ये राहते. आधार किंवा सर्व्हरवर अपलोड करण्याची गरज नाही.")}</p>
      <button className="sp-primary sp-account-demo" onClick={signInDemo}><Sparkles/>{t("Sign In as Demo Student (Nikhil — Pune, UG Tech)","नमूना विद्यार्थी के रूप में साइन इन करें (निखिल — पुणे, तकनीकी स्नातक)","नमुना विद्यार्थी म्हणून साइन इन करा (निखिल — पुणे, तांत्रिक पदवी)")}</button>
      <form className="sp-account-form" onSubmit={submitLocal}>
        <h3>{t("Local / College ID Sign-In","इस ब्राउज़र में / कॉलेज आईडी से साइन इन","या ब्राउझरमध्ये / महाविद्यालयाच्या आयडीने साइन इन")}</h3>
        <label className="sp-label">{t("Email, phone, or college ID","ईमेल, फ़ोन या कॉलेज आईडी","ईमेल, फोन किंवा महाविद्यालयाचा आयडी")}
          <input type="text" name="identifier" maxLength={254} pattern=".*\S.*" required autoComplete="off"/>
        </label>
        <label className="sp-label">{t("Display name","दिखाया जाने वाला नाम","दिसणारे नाव")}
          <input type="text" name="displayName" maxLength={120} pattern=".*\S.*" required autoComplete="off"/>
        </label>
        <div className="sp-profile-actions">
          <button className="sp-primary" type="submit"><LogIn/>{signInLabel[lang]}</button>
          <button type="button" onClick={close}>{t("Continue as Guest","अतिथि के रूप में जारी रखें","पाहुणे म्हणून पुढे जा")}</button>
        </div>
      </form>
    </div>
  </dialog>;
}
function StudentProfile({profile,meta,readyDocs,update,updateMeta,changeGender,toggleDoc,apply,reset}) {
  const lang=useContext(Language), t=useText();
  return <>
    <div className="sp-page-heading"><h1>{profileTitle[lang]}</h1></div>
    <div className="sp-profile-layout">
      <section className="sp-panel sp-pad sp-profile-panel" aria-labelledby="sp-eligibility-title">
        <h2 id="sp-eligibility-title">{t("Student Eligibility Profile","विद्यार्थी की पात्रता प्रोफ़ाइल","विद्यार्थ्याची पात्रता प्रोफाइल")}</h2>
        <p className="sp-muted">{t("Your selections also update the eligibility matcher in Discover.","आपके विकल्प अवसर खोजने वाले पृष्ठ की पात्रता जाँच में भी लागू होते हैं।","तुमची निवड संधी शोधण्याच्या पानावरील पात्रता तपासणीतही लागू होते.")}</p>
        <div className="sp-fields sp-profile-fields">
          <label>{t("Full name (optional)","पूरा नाम (वैकल्पिक)","पूर्ण नाव (ऐच्छिक)")}
            <input type="text" value={meta.name} maxLength={120} onChange={e=>updateMeta({name:e.target.value})}/>
          </label>
          <label>{t("City / District","शहर / ज़िला","शहर / जिल्हा")}
            <input type="text" value={meta.city} maxLength={120} onChange={e=>updateMeta({city:e.target.value})}/>
          </label>
          <label>{t("College / School name","कॉलेज / स्कूल का नाम","महाविद्यालय / शाळेचे नाव")}
            <input type="text" value={meta.college} maxLength={120} onChange={e=>updateMeta({college:e.target.value})}/>
          </label>
          <label>{t("Category","श्रेणी","प्रवर्ग")}
            <select value={meta.category} onChange={e=>updateMeta({category:e.target.value})}>
              <option value="">{t("Select category","श्रेणी चुनें","प्रवर्ग निवडा")}</option>
              {Object.entries(categories).map(([value,label])=><option key={value} value={value}>{label[lang]}</option>)}
            </select>
          </label>
          <GenderField gender={meta.gender} change={changeGender}/>
          <label>{t("Previous marks %","पिछली परीक्षा के अंक (%)","मागील परीक्षेचे गुण (%)")}
            <input type="text" inputMode="decimal" value={meta.marks} maxLength={7} onChange={e=>{
              const marks=normalize(e.target.value).replace(",",".");
              if(validMarks(marks)) updateMeta({marks});
            }}/>
          </label>
          <EligibilityFields profile={profile} update={update}/>
        </div>
        <FirstGenField checked={profile.firstGen} update={update}/>
        <div className="sp-profile-actions">
          <button className="sp-primary" onClick={apply}>{t("Apply & View Matching Opportunities","विकल्प लागू करें और मेल खाने वाले अवसर देखें","निवड लागू करा आणि जुळणाऱ्या संधी पाहा")}<ChevronRight/></button>
          <button onClick={reset}><RotateCcw/>{t("Reset Profile","प्रोफ़ाइल रीसेट करें","प्रोफाइल रीसेट करा")}</button>
        </div>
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
function Workspace({book,change,temporary}) {
  const {lang,lite,profile,profileMeta,auth,readyDocs,tracked}=book, t=useText();
  const {gender}=profileMeta;
  const [tab,setTab]=useState("discover"), [cat,setCat]=useState(all), [sourceMode,setSourceMode]=useState("all"), [guide,setGuide]=useState(null);
  const [notice,setNotice]=useState(notices[0]);
  const [accountOpen,setAccountOpen]=useState(false);
  const [revision,setRevision]=useState(0), [highlight,setHighlight]=useState(false);
  const [verifiedFeed,setVerifiedFeed]=useState(fallbackCatalog);
  const [liveFeed,setLiveFeed]=useState([]);
  const [liveState,setLiveState]=useState({status:"idle",sources:[],error:null});
  const header=useRef(null), feed=useRef(null), demoTimer=useRef(null), scrollFrame=useRef(null);
  useEffect(()=>{
    const old=document.title;
    document.title="SetuPath · "+t("Student opportunities","विद्यार्थियों के लिए अवसर","विद्यार्थ्यांसाठी संधी");
    return ()=>{document.title=old;};
  },[lang]);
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
    if(!lite&&liveState.status==="idle") syncLiveFeed();
  },[lite]);
  useEffect(()=>{if(auth.signedIn) setAccountOpen(false);},[auth.signedIn]);
  useEffect(()=>()=>{clearTimeout(demoTimer.current); cancelAnimationFrame(scrollFrame.current);},[]);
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
  function navigate(next) {setTab(next); window.scrollTo({top:0,behavior:"instant"});}
  function resetDiscovery() {
    setCat(all); setSourceMode("all"); setRevision(r=>r+1);
  }
  function reset() {
    change(b=>({...b,profile:defaults,profileMeta:{...b.profileMeta,gender:""}}));
    resetDiscovery(); setHighlight(false);
  }
  function showMatches(focusResults=false) {
    setTab("discover");
    cancelAnimationFrame(scrollFrame.current);
    scrollFrame.current=requestAnimationFrame(()=>{
      const results=feed.current, topBar=header.current;
      if(!results||!topBar) return;
      if(focusResults) results.querySelector("#sp-feed-title")?.focus({preventScroll:true});
      const offset=getComputedStyle(topBar).position==="sticky"?topBar.offsetHeight:0;
      window.scrollTo({top:window.scrollY+results.getBoundingClientRect().top-offset-12,behavior:"instant"});
    });
  }
  function useDemo() {
    change(b=>({...b,profile:demo,profileMeta:{...b.profileMeta,gender:""}}));
    resetDiscovery(); showMatches();
    setHighlight(true); clearTimeout(demoTimer.current);
    demoTimer.current=setTimeout(()=>setHighlight(false),2500);
  }
  function signInLocal(emailOrPhone,name) {
    if(!emailOrPhone||!name) return;
    change(b=>({...b,auth:{signedIn:true,emailOrPhone,name},profileMeta:{...b.profileMeta,name}}));
    setAccountOpen(false);
  }
  function signInDemo() {
    change(b=>({...b,profile:demo,profileMeta:demoMeta,auth:{signedIn:true,emailOrPhone:"",name:demoMeta.name},readyDocs:[...b.readyDocs,...demoDocs]}));
    resetDiscovery(); setHighlight(false); setAccountOpen(false);
  }
  function updateItem(id,edit) {
    change(b=>({...b,tracked:{...b.tracked,[id]:edit(b.tracked[id]||emptyItem)}}));
  }
  const allOpportunities=[...liveFeed,...verifiedFeed];
  const items=allOpportunities.filter(o=>tracked[o.id]).sort((a,b)=>a.deadlineDate.localeCompare(b.deadlineDate));
  const sourced=sourceMode==="verified"?verifiedFeed:sourceMode==="live"?liveFeed:allOpportunities;
  const eligible=sourced.filter(o=>matches(o,profile,gender));
  const visible=eligible.filter(o=>cat===all||o.category===cat)
    .sort((a,b)=>specificity(b,profile,gender)-specificity(a,profile,gender));
  const nearMatches=sourced.filter(o=>cat===all||o.category===cat).map(o=>({o,gaps:filterGaps(o,profile,gender)})).filter(item=>item.gaps.length===1);
  const activeLiveSources=liveState.sources.filter(s=>s.ok&&s.count>0).length;
  const tabs=[
    ["discover",Search,t("Discover","अवसर खोजें","संधी शोधा")],
    ["notice",FileText,t("Simplify Notice","सूचना आसान बनाएँ","सूचना सोपी करा")],
    ["tracker",BookmarkCheck,t("My Checklist","मेरी सूची","माझी यादी")],
    ["profile",User,profileTitle[lang]],
  ];
  const categoryNames={All:labels.All[lang],Scholarship:t("Scholarships","छात्रवृत्तियाँ","शिष्यवृत्त्या"),Internship:cats.Internship[lang]+(lang==="en"?"s":""),Fellowship:t("Fellowships","अध्येतावृत्तियाँ","संशोधनवृत्त्या"),Competition:t("Competitions","प्रतियोगिताएँ","स्पर्धा")};
  return <div className={"sp-app "+(lite?"sp-lite":"")} lang={lang}>
    <style>{styles}</style>
    <header className="sp-header" ref={header}><div className="sp-wrap sp-top">
      <div className="sp-brand flex items-center"><span className="sp-brand-symbol"><GraduationCap size={27} strokeWidth={1.8}/></span><div>
        <strong>Setu<span>Path</span></strong><small>{t("Verified Opportunities & Plain-Language Guide","सत्यापित अवसर और सरल भाषा में मार्गदर्शन","पडताळलेल्या संधी व सोप्या भाषेत मार्गदर्शन")}</small>
      </div></div>
      <div className="sp-controls flex flex-wrap items-center"><LanguageSwitch lang={lang} change={setLang}/>
        <button className="sp-lite-switch" aria-pressed={lite} onClick={()=>change(b=>({...b,lite:!b.lite}))}><Zap/>{t("Lite Mode (2G)","हल्का मोड (2G)","हलका मोड (2G)")}<span className="sp-switch" aria-hidden="true"/></button>
        <button className="sp-primary" onClick={useDemo}><Sparkles/>{t("Try Demo Student","नमूना विद्यार्थी आज़माएँ","नमुना विद्यार्थी वापरून पाहा")}</button>
        <div className="sp-account-controls">
          {(()=>{
            const headerName=profileMeta.name.trim()||auth.name;
            return <button className={auth.signedIn?"sp-account-pill":"sp-small"} aria-haspopup={auth.signedIn?undefined:"dialog"} aria-label={auth.signedIn?profileTitle[lang]+" · "+headerName:undefined} title={auth.signedIn?profileTitle[lang]:undefined}
              onClick={auth.signedIn?()=>navigate("profile"):()=>setAccountOpen(true)}>
              {auth.signedIn?<><User aria-hidden="true"/><span>{headerName}</span></>:<><LogIn aria-hidden="true"/>{signInLabel[lang]}</>}
            </button>;
          })()}
          {auth.signedIn&&<button className="sp-small" onClick={e=>{
            const profileButton=e.currentTarget.previousElementSibling;
            change(b=>({...b,auth:emptyAuth}));
            profileButton.focus();
          }}><LogOut aria-hidden="true"/>{t("Sign Out","साइन आउट करें","साइन आउट करा")}</button>}
        </div>
      </div></div>
      <nav className="sp-wrap sp-tabs" aria-label={t("Workspace","कार्यक्षेत्र","कार्यक्षेत्र")}>{tabs.map(([id,Icon,label])=><button key={id} aria-current={tab===id?"page":undefined} onClick={()=>navigate(id)}><Icon/>{label}{id==="tracker"&&<span className="sp-count">{items.length}</span>}</button>)}</nav>
    </header>
    <main className="sp-wrap sp-main flex-1">
      {lite&&<p className="sp-status" role="status"><Zap/>{t("Low-Bandwidth View Active — live external API auto-sync paused to save data","कम बैंडविड्थ दृश्य चालू — डेटा बचाने के लिए लाइव फ़ीड रुका है","कमी बँडविड्थ दृश्य सुरू — डेटा वाचवण्यासाठी थेट सिंक थांबवले आहे")}</p>}
      {temporary&&<p className="sp-status" role="status"><AlertTriangle/>{t("Browser storage is unavailable. Changes last until this tab closes.","ब्राउज़र में सहेजना उपलब्ध नहीं है। बदलाव इस टैब के बंद होने तक रहेंगे।","ब्राउझरमध्ये जतन करता येत नाही. बदल हा टॅब बंद करेपर्यंत राहतील.")}</p>}
      {tab==="discover"&&<>
        <div className="sp-page-heading sp-discover-heading"><h1>{t("Discover opportunities","अपने लिए अवसर खोजें","तुमच्यासाठी संधी शोधा")}</h1></div>
        <p className="sp-privacy"><ShieldCheck/>{t("Privacy-first: No login or Aadhaar required. Your filters and checklists stay on your device.","गोपनीयता पहले: लॉगिन या आधार की ज़रूरत नहीं। आपके फ़िल्टर और सूचियाँ आपके डिवाइस पर रहती हैं।","गोपनीयतेला प्राधान्य: लॉगिन किंवा आधार आवश्यक नाही. तुमची निवड व याद्या तुमच्या डिव्हाइसवरच राहतात.")}</p>
        <div className="sp-summary-strip" role="region" aria-label={t("Progress overview","प्रगति सारांश","प्रगतीचा गोषवारा")}>
          <div className="sp-stat-card">
            <span className="sp-stat-label">{t("Eligible Matches","पात्र अवसर","पात्र संधी")}</span>
            <strong className="sp-stat-val">{eligible.length}</strong>
          </div>
          <button className="sp-stat-card sp-stat-btn" onClick={()=>navigate("profile")}>
            <span className="sp-stat-label">{t("Document Wallet","दस्तावेज़ वॉलेट","कागदपत्र वॉलेट")}</span>
            <strong className="sp-stat-val">{readyDocs.length}/{coreDocs.length} <ChevronRight size={14} aria-hidden="true"/></strong>
          </button>
          <button className="sp-stat-card sp-stat-btn" onClick={()=>navigate("tracker")}>
            <span className="sp-stat-label">{t("Saved Checklists","सहेजी गई सूचियाँ","जतन केलेल्या याद्या")}</span>
            <strong className="sp-stat-val">{items.length} <ChevronRight size={14} aria-hidden="true"/></strong>
          </button>
        </div>
        <Matcher key={JSON.stringify([profile,gender,revision])} profile={profile} gender={gender} reset={reset} revision={revision} lite={lite} onApply={(nextProfile,nextGender)=>{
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
          {visible.length>0?<div className="sp-grid grid gap-4 md:grid-cols-2">{visible.map(o=>{
            const combined=new Set([...(tracked[o.id]?.docs||[]),...readyDocs]);
            const readyCount=o.documents.filter(d=>combined.has(d.id)).length;
            return <Card key={o.id} o={o} profile={profile} gender={gender} lite={lite} highlight={highlight} saved={!!tracked[o.id]?.saved} readyCount={readyCount} onSave={()=>updateItem(o.id,v=>({...v,saved:!v.saved}))} open={setGuide}/>;
          })}</div>:
          <div className="sp-panel sp-empty"><Search/><h3>{t("No opportunities match these filters","इन विकल्पों से कोई अवसर नहीं मिला","या निवडीशी जुळणारी संधी सापडली नाही")}</h3><p>{t("Try a wider income band or search across India.","आय सीमा हटाएँ या पूरे भारत में खोजें।","उत्पन्नाची मर्यादा काढा किंवा संपूर्ण भारतात शोधा.")}</p>
            <div className="sp-samples flex flex-wrap items-center"><button className="sp-primary" onClick={reset}><RotateCcw/>{t("Reset Filters","फ़िल्टर रीसेट करें","निवड साफ करा")}</button><button className="sp-small" onClick={()=>setProfile({state:india,income:"any"})}>{t("Broaden income / state","आय और राज्य की सीमा हटाएँ","उत्पन्न व राज्याची मर्यादा काढा")}</button></div></div>}
          {nearMatches.length>0 && <details className="sp-panel sp-pad"><summary>{t("Near matches","करीबी मिलान","जवळच्या जुळणाऱ्या संधी")} ({nearMatches.length})</summary>
            <p className="sp-muted">{t("One filter differs. Check the listed requirement in the official notice.","एक फ़िल्टर अलग है। आधिकारिक सूचना में दी गई शर्त जाँचें।","एक पर्याय जुळत नाही. अधिकृत सूचनेतील अट तपासा.")}</p>
            {nearMatches.map(({o,gaps})=><div key={o.id} className="sp-card-actions"><button className="sp-guide-link" onClick={()=>setGuide(o)}>{o.name[lang]}</button><span>{gaps[0](lang)}</span></div>)}
          </details>}
        </section>
      </>}
      {tab==="notice"&&<Notice value={notice} onChange={setNotice}/>}
      {tab==="tracker"&&<Tracker items={items} tracked={tracked} readyDocs={readyDocs} open={setGuide} remove={id=>updateItem(id,()=>emptyItem)} browse={()=>{reset();navigate("discover");}}/>}
      {tab==="profile"&&<StudentProfile profile={profile} meta={profileMeta} readyDocs={readyDocs} update={setProfile} updateMeta={setMeta} changeGender={changeGender}
        toggleDoc={id=>change(b=>({...b,readyDocs:b.readyDocs.includes(id)?b.readyDocs.filter(d=>d!==id):[...b.readyDocs,id]}))}
        apply={()=>{setCat(all);setSourceMode("all");showMatches(true);}}
        reset={()=>{change(b=>({...b,profile:defaults,profileMeta:emptyMeta}));resetDiscovery();setHighlight(false);}}/>}
    </main>
    <footer className="sp-footer"><div className="sp-wrap"><strong className="sp-footer-gold">SetuPath · PS 06</strong> <span>{t("Free for Students | Institutional SaaS Ready for Colleges & NGOs • Student data stays in this browser","विद्यार्थियों के लिए निःशुल्क | कॉलेज और गैर-सरकारी संगठनों के लिए संस्थागत सेवा • विद्यार्थी की जानकारी इसी ब्राउज़र में रहती है","विद्यार्थ्यांसाठी मोफत | महाविद्यालये व स्वयंसेवी संस्थांसाठी संस्थात्मक सेवा • विद्यार्थ्यांची माहिती याच ब्राउझरमध्ये राहते")}</span></div></footer>
    {guide&&<Guide o={guide} docs={tracked[guide.id]?.docs||[]} readyDocs={readyDocs} toggle={id=>updateItem(guide.id,v=>({...v,docs:v.docs.includes(id)?v.docs.filter(x=>x!==id):[...v.docs,id]}))} close={()=>setGuide(null)} changeLanguage={setLang} lite={lite}/>}
    {accountOpen&&!auth.signedIn&&<AccountDialog close={()=>setAccountOpen(false)} signIn={signInLocal} signInDemo={signInDemo} lite={lite}/>}
  </div>;
}
export default function App() {
  const [book,change,temporary]=useNotebook();
  return <Language.Provider value={book.lang}><Workspace book={book} change={change} temporary={temporary}/></Language.Provider>;
}

// Scoped component styles keep the same layout in Canvas and in Vite,
// including hosts with their own starter theme or without Tailwind preflight.
const styles = `
html:has(.sp-app){scroll-padding-top:120px}
body:has(.sp-app){margin:0;display:block;min-width:0;background:#fbfbf6}
#root:has(.sp-app){width:100%;max-width:none;margin:0;padding:0;text-align:left}
.sp-app{
  --burnt:#e35336;--burnt-deep:#b9381f;--burnt-soft:#fff1ee;
  --cream:#f5f5dc;--cream-border:#dfd7bc;--canvas:#fbfbf6;
  --sandy:#f4a460;--sandy-hover:#f7b67c;
  --sienna:#a0522d;--sienna-dark:#874222;
  --stone-200:#e6dec8;--stone-300:#d6ceb8;--stone-400:#a8a29e;--stone-600:#57534e;--stone-700:#44403c;--stone-900:#1c1917;
  --success:#15803d;--success-bg:#f0fdf4;--warning:var(--burnt-deep);--error:#b91c1c;--info:var(--sienna);
  --ink:var(--stone-900);--heading:var(--stone-900);--muted:var(--stone-600);--accent:var(--burnt);--green:var(--sienna);--line:var(--stone-200);
  min-height:100vh;display:flex;flex-direction:column;background:var(--canvas);color:var(--ink);font:14px/1.55 "Source Sans 3","Noto Sans Devanagari",system-ui,-apple-system,"Segoe UI",sans-serif;text-align:left;color-scheme:light
}
.sp-app *,.sp-app *::before,.sp-app *::after{box-sizing:border-box}
.sp-app :where(h1,h2,h3,p,ul,ol){margin:0}
.sp-app h1,.sp-app h2,.sp-app h3,.sp-brand strong{color:var(--heading);font-family:"Lexend","Noto Sans Devanagari",system-ui,-apple-system,sans-serif;text-wrap:pretty}
.sp-app h1{font-size:clamp(1.85rem,3.5vw,2.5rem);line-height:1.14;font-weight:740;letter-spacing:-.042em;color:var(--stone-900)}
.sp-app h2{font-size:clamp(1.2rem,2vw,1.5rem);line-height:1.3;font-weight:700;letter-spacing:-.035em}
.sp-app h3{font-size:1.14rem;line-height:1.36;font-weight:680;letter-spacing:-.022em}
.sp-app :is(button,a,select,input,textarea):focus-visible{outline:2px solid var(--burnt);outline-offset:2px}
.sp-app :is(button,a){-webkit-tap-highlight-color:transparent}
.sp-app button,.sp-app select,.sp-app textarea,.sp-app input{font:inherit;color:inherit}
.sp-app button,.sp-app a.sp-primary{display:inline-flex;align-items:center;justify-content:center;gap:7px;background:white;border:1px solid var(--line);border-radius:8px;padding:7px 12px;font-weight:600;line-height:1.4;cursor:pointer;text-decoration:none;letter-spacing:normal;box-shadow:none;transition:background-color 160ms ease,border-color 160ms ease,color 160ms ease}
.sp-app button:hover,.sp-app a.sp-primary:hover{border-color:var(--stone-400)}
.sp-app button svg,.sp-app a.sp-primary svg{width:16px;height:16px;flex-shrink:0}
.sp-app button.sp-primary,.sp-app a.sp-primary{background:var(--sienna);border-color:var(--sienna);color:white;min-height:38px}
.sp-app .sp-primary:hover{background:var(--sienna-dark);border-color:var(--sienna-dark)}
.sp-wrap{width:min(calc(100% - 64px),1184px);margin-inline:auto}
.sp-header{position:sticky;top:0;z-index:5;background:white;border-bottom:1px solid var(--line)}
.sp-top,.sp-controls,.sp-tabs,.sp-brand,.sp-card-meta,.sp-card-actions,.sp-source,.sp-samples,.sp-pills,.sp-filter-foot,.sp-matcher-head,.sp-feed-head,.sp-voice-buttons{display:flex;align-items:center}
.sp-top{min-height:78px;justify-content:space-between;gap:16px}
.sp-brand{gap:11px}
.sp-brand-symbol{display:grid;place-items:center;width:44px;height:44px;border-radius:12px;background:var(--burnt);color:var(--cream)}
.sp-brand strong{font-size:25px;line-height:1.05;display:block;letter-spacing:-.065em;font-weight:780;color:var(--stone-900)}
.sp-brand strong span{color:var(--sienna)}
.sp-brand small{display:block;font-size:11.5px;color:var(--muted);margin-top:4px}
.sp-controls{gap:10px;flex-wrap:wrap}
.sp-languages{display:inline-flex;align-items:center;gap:2px;border:1px solid var(--line);border-radius:8px;padding:3px;background:white}
.sp-languages>svg{margin:0 4px;color:var(--muted)}
.sp-languages button{font-size:12px;padding:4px 7px;border-color:transparent;border-radius:5px;min-height:26px}
.sp-languages button[aria-pressed=true]{color:var(--sienna-dark);background:var(--cream);font-weight:700}
.sp-app button.sp-lite-switch{font-size:12px;min-height:33px}
.sp-switch{width:25px;height:15px;background:var(--stone-300);border-radius:12px;padding:2px;display:block}
.sp-switch::before{content:"";display:block;width:11px;height:11px;border-radius:50%;background:white}
[aria-pressed=true]>.sp-switch{background:var(--burnt)}
[aria-pressed=true]>.sp-switch::before{margin-left:auto}
.sp-tabs{gap:22px}
.sp-tabs button{border:0;border-bottom:3px solid transparent;border-radius:0;padding:9px 2px 11px;background:transparent;font-size:13px;color:var(--muted);min-height:41px}
.sp-tabs button[aria-current=page]{color:var(--sienna-dark);border-bottom-color:var(--burnt)}
.sp-count{background:var(--cream);border:1px solid var(--cream-border);border-radius:999px;padding:0 6px;font-size:10.5px;color:var(--sienna-dark);font-weight:700}
.sp-main{padding-block:24px 36px;flex:1}
.sp-page-heading{margin-bottom:14px}
.sp-page-heading p,.sp-muted{color:var(--muted);font-size:13px}
.sp-page-heading p{margin-top:8px}
.sp-privacy,.sp-status{display:flex;align-items:center;gap:8px;color:var(--stone-700);font-size:12.5px;line-height:1.5}
.sp-privacy svg{color:var(--sienna)}
.sp-privacy{margin-bottom:14px}
.sp-privacy svg,.sp-status svg{width:16px;height:16px;flex-shrink:0}
.sp-status{border:1px solid var(--cream-border);background:var(--cream);color:var(--sienna-dark);border-radius:8px;padding:8px 12px;margin-bottom:15px}
.sp-panel{background:white;border:1px solid var(--line);border-radius:12px}
.sp-matcher{padding:0;overflow:hidden;box-shadow:0 2px 8px rgba(160,82,45,.06)}
.sp-matcher-head{justify-content:space-between;align-items:center;gap:16px;padding:18px 22px;background:var(--sienna);color:white;border-bottom:1px solid var(--sienna-dark)}
.sp-kicker{display:inline-block;margin-bottom:4px;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--sandy)}
.sp-matcher-head h2{font-size:20px;color:white}
.sp-matcher-head .sp-muted{margin-top:4px;color:var(--cream)}
.sp-voice{max-width:52%}
.sp-voice-buttons{justify-content:flex-end;flex-wrap:wrap;gap:6px}
.sp-app button.sp-small{font-size:12px;font-weight:600;min-height:32px;padding:5px 10px}
.sp-matcher-head button.sp-small{background:rgba(28,25,23,.22);border-color:rgba(245,245,220,.4);color:var(--cream)}
.sp-matcher-head button.sp-small:hover{background:var(--sienna-dark);border-color:var(--sandy);color:white}
.sp-app .sp-matcher-head button.sp-voice-main{background:var(--sandy);border-color:var(--sandy);color:var(--stone-900);font-weight:700}
.sp-app .sp-matcher-head button.sp-voice-main:hover{background:var(--sandy-hover);border-color:var(--sandy-hover)}
.sp-voice-note{margin-top:6px;font-size:12px;color:var(--cream);line-height:1.5}
.sp-transcript{animation:sp-appear .22s ease-out}
@keyframes sp-appear{from{opacity:0;transform:translateY(-3px)}to{opacity:1;transform:translateY(0)}}
.sp-fields{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;padding:18px 22px;background:var(--cream)}
.sp-fields label,.sp-label{font-size:12px;font-weight:650;display:block;color:var(--stone-700)}
.sp-fields select,.sp-app textarea{background:white;border:1px solid var(--stone-300);border-radius:8px;padding:8px 10px;width:100%;color:var(--ink)}
.sp-fields select{display:inline-block;margin-top:5px;font-size:14px;font-weight:500;min-height:40px;padding-right:30px;appearance:none;-webkit-appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%2357534e' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 10px center;cursor:pointer}
.sp-fields select::picker-icon{display:none}
.sp-filter-foot{justify-content:space-between;gap:12px;padding:12px 22px;font-size:12.5px;flex-wrap:wrap;background:white;border-top:1px solid var(--line)}
.sp-check{display:flex;align-items:center;gap:8px;cursor:pointer;color:var(--ink)}
.sp-check input{width:16px;height:16px;flex-shrink:0;accent-color:var(--burnt);margin:0}
.sp-app button.sp-text,.sp-app button.sp-guide-link{border-color:transparent;background:transparent;padding:5px 0;font-size:12.5px;color:var(--muted)}
.sp-app button.sp-text:hover,.sp-app button.sp-guide-link:hover{text-decoration:underline;color:var(--sienna)}
.sp-feed{margin-top:26px;scroll-margin-top:135px}
.sp-feed-head,.sp-card-meta,.sp-card-actions{justify-content:space-between;gap:10px}
.sp-total{font-size:12.5px;color:var(--sienna-dark);font-weight:700;font-variant-numeric:tabular-nums}
.sp-dir-filters{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px 20px;margin:12px 0 16px;padding:12px 14px;background:white;border:1px solid var(--line);border-radius:10px}
.sp-filter-group{display:flex;align-items:center;flex-wrap:wrap;gap:8px}
.sp-filter-label{font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin-right:2px}
.sp-pills,.sp-samples{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.sp-pills{margin:0}
.sp-pills button{border-radius:999px;font-size:12px;padding:5px 12px;min-height:31px;background:var(--canvas);border-color:var(--line);color:var(--stone-700)}
.sp-pills button:hover{border-color:var(--sienna);color:var(--sienna-dark)}
.sp-pills button[aria-pressed=true]{background:var(--sienna);border-color:var(--sienna);color:white}
.sp-source-seg{display:inline-flex;align-items:center;flex-wrap:wrap;gap:3px;padding:3px;background:var(--canvas);border:1px solid var(--line);border-radius:9px}
.sp-source-seg button.sp-source-pill{border:1px solid transparent;border-radius:6px;font-size:12px;padding:4px 10px;min-height:28px;background:transparent;color:var(--muted)}
.sp-source-seg button.sp-source-pill:hover{color:var(--ink)}
.sp-source-seg button.sp-source-pill[aria-pressed=true]{background:var(--cream);border-color:var(--cream-border);color:var(--sienna-dark);font-weight:700}
.sp-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.sp-card{display:flex;flex-direction:column;padding:17px 19px 0;min-width:0;box-shadow:0 1px 2px rgba(28,25,23,.04);transition:transform 180ms cubic-bezier(.2,.8,.2,1),box-shadow 180ms cubic-bezier(.2,.8,.2,1),border-color 180ms ease}
.sp-panel.sp-card:hover{border-color:var(--sandy);box-shadow:0 6px 18px rgba(160,82,45,.08);transform:translateY(-2px)}
.sp-card-meta{flex-wrap:wrap;font-size:11px}
.sp-category{display:inline-block;border-radius:4px;padding:2px 8px;font-weight:650;background:var(--burnt-soft);color:var(--burnt-deep);font-size:11px;border:1px solid #fbd5cd}
.sp-internship{background:var(--cream);color:var(--sienna-dark);border-color:var(--cream-border)}.sp-fellowship{background:#fef3c7;color:#92400e;border-color:#fde68a}.sp-competition{background:#f5f5f4;color:var(--stone-700);border-color:var(--stone-200)}
.sp-deadline,.sp-benefit,.sp-source span,.sp-guide-link,.sp-reasons b{display:inline-flex;align-items:center;gap:5px}
.sp-deadline{color:var(--muted);font-variant-numeric:tabular-nums}
.sp-deadline.sp-closing{color:var(--burnt-deep);font-weight:700}
.sp-card h3,.sp-track h3{margin:10px 0 6px;color:var(--stone-900)}
.sp-source{gap:4px 12px;flex-wrap:wrap;color:var(--muted);font-size:11.5px}
.sp-source a{color:var(--muted);text-decoration:underline;text-underline-offset:3px}
.sp-source a:hover{color:var(--sienna)}
.sp-source a svg{display:inline;vertical-align:middle}
.sp-source span{color:var(--success);font-weight:600}
.sp-benefit{gap:8px;margin-top:13px;font-weight:600;font-size:13.5px;color:var(--stone-900)}
.sp-benefit svg{color:var(--burnt);width:17px;height:17px;flex-shrink:0}
.sp-fine{font-size:11.5px;color:var(--muted);line-height:1.5;margin-top:10px}
.sp-card>.sp-fine{margin-bottom:12px}
.sp-reasons{display:flex;align-items:center;flex-wrap:wrap;gap:5px;margin-top:9px;font-size:11px}
.sp-reasons span{font-weight:600;margin-right:3px;color:var(--stone-700)}
.sp-reasons b{padding:2px 7px;background:var(--success-bg);border:1px solid #bbf7d0;border-radius:4px;color:var(--success);font-weight:600}
.sp-highlight b{outline:1px solid var(--burnt)}
.sp-card-actions{border-top:1px solid var(--line);padding:8px 0;min-height:44px}
.sp-card>.sp-card-actions{margin-top:auto}
.sp-app button.sp-guide-link{color:var(--sienna-dark);font-size:13px;font-weight:700}
.sp-app button.sp-save{font-size:12px;padding:4px 9px}
.sp-save[aria-pressed=true]{color:var(--sienna-dark);background:var(--cream);border-color:var(--cream-border)}
.sp-footer{background:var(--sienna);border-top:1px solid var(--sienna-dark);padding:18px 0;color:var(--cream);font-size:12px}
.sp-footer-gold{color:var(--sandy);font-weight:700;margin-right:6px}
.sp-empty{display:grid;justify-items:center;gap:10px;text-align:center;padding:30px 14px}.sp-empty>svg{color:var(--burnt)}
.sp-notice-layout,.sp-track{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:start}
.sp-pad,.sp-track,.sp-result{padding:20px}
.sp-samples{margin-block:10px}
.sp-app textarea{resize:vertical;line-height:1.65;min-height:165px}
.sp-result+.sp-result,.sp-track+.sp-track{margin-top:12px}
.sp-result h3{font-size:16px;color:var(--sienna-dark)}
.sp-result ul,.sp-dialog ul,.sp-dialog ol{margin:8px 0 0;padding-left:22px;list-style:disc}
.sp-dialog ol{list-style:decimal}
.sp-result li,.sp-dialog li{margin:5px 0;overflow-wrap:anywhere}
.sp-progress{margin:8px 0 12px}.sp-progress>div{display:flex;justify-content:space-between;font-size:12px}
.sp-progress b{color:var(--sienna-dark)}
.sp-progress progress{display:block;width:100%;height:7px;margin-top:6px;border:none;border-radius:6px;overflow:hidden;appearance:none;background:var(--stone-200);color:var(--burnt)}
.sp-progress progress::-webkit-progress-bar{background:var(--stone-200)}.sp-progress progress::-webkit-progress-value{background:var(--burnt)}.sp-progress progress::-moz-progress-bar{background:var(--burnt)}
.sp-dialog{position:fixed;inset:0;max-width:calc(100% - 24px);width:620px;max-height:90vh;max-height:90dvh;margin:auto;padding:0;overflow:auto;color:var(--ink);background:white;border:1px solid var(--line);border-radius:13px;font:inherit}
.sp-dialog::backdrop{background:rgba(28,25,23,.52)}
.sp-dialog-top{position:sticky;top:0;display:flex;justify-content:space-between;align-items:center;padding:10px 19px;background:white;border-bottom:1px solid var(--line);z-index:1}
.sp-dialog-body{padding:18px 22px 24px}.sp-dialog-body h2{margin:7px 0;color:var(--stone-900)}.sp-dialog-body>.sp-muted{margin:8px 0}
.sp-dialog-body section{border-top:1px solid var(--line);padding:14px 0}.sp-dialog-body section p{margin-top:6px}
.sp-doc{padding:7px 0}.sp-app .sp-icon{padding:7px}
@media(max-width:900px){.sp-top{align-items:flex-start;padding-block:12px;flex-wrap:wrap}.sp-matcher-head{flex-wrap:wrap}.sp-voice{max-width:100%}.sp-voice-buttons{justify-content:flex-start}.sp-feed{scroll-margin-top:188px}}
@media(max-width:700px){.sp-wrap{width:calc(100% - 28px)}.sp-top{gap:9px}.sp-brand-symbol{width:34px;height:34px;border-radius:8px}.sp-brand-symbol svg{width:23px}.sp-brand strong{font-size:21px}.sp-brand small{font-size:10.5px}.sp-controls{gap:5px}.sp-controls button,.sp-app .sp-controls button.sp-lite-switch{font-size:11px}.sp-controls>.sp-primary{padding:5px 7px;min-height:31px}.sp-controls .sp-lite-switch{padding:5px}.sp-controls .sp-languages{padding:1px}.sp-controls .sp-languages>svg{display:none}.sp-tabs{gap:15px;flex-wrap:wrap}.sp-tabs button{font-size:12px;gap:4px}.sp-main{padding-block:18px}.sp-page-heading{margin-bottom:10px}.sp-grid,.sp-notice-layout,.sp-track{grid-template-columns:1fr}.sp-fields{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;padding:14px}.sp-matcher-head{padding:14px;gap:10px}.sp-filter-foot{padding:10px 14px}.sp-voice-buttons{gap:4px}.sp-app .sp-voice button{font-size:10.5px;padding:5px 6px}.sp-feed{margin-top:18px;scroll-margin-top:205px}.sp-card{padding:14px 14px 0}.sp-total{font-size:11px}.sp-pills{gap:5px}.sp-pills button{padding:4px 8px;font-size:11px}.sp-feed-head{flex-wrap:wrap}.sp-track,.sp-pad,.sp-result{padding:15px}}
@media(max-height:540px){.sp-header{position:static}.sp-feed{scroll-margin-top:10px}}
.sp-lite,.sp-lite *,.sp-lite *::before,.sp-lite *::after{animation:none!important;transition:none!important;box-shadow:none!important;text-shadow:none!important}
.sp-lite{--ink:#000;--heading:#000;--muted:var(--stone-700);--green:#000;--line:var(--stone-600);background:white}
.sp-lite .sp-wrap{max-width:850px}
.sp-lite :is(.sp-grid,.sp-fields,.sp-notice-layout,.sp-track){display:grid;grid-template-columns:minmax(0,1fr)}
.sp-lite .sp-matcher-head,.sp-lite .sp-footer{display:block;background:white;color:#000;border-color:var(--line)}
.sp-lite .sp-matcher-head h2,.sp-lite .sp-matcher-head .sp-muted,.sp-lite .sp-kicker,.sp-lite .sp-footer-gold{color:#000}
.sp-lite .sp-voice{max-width:none;margin-top:7px}.sp-lite .sp-voice-buttons{justify-content:flex-start}
.sp-lite .sp-brand-symbol,.sp-lite .sp-controls svg,.sp-lite .sp-card svg,.sp-lite .sp-tabs svg{display:none}
.sp-lite .sp-panel,.sp-lite .sp-dialog,.sp-lite .sp-dir-filters{border-radius:0;background:white}
.sp-lite .sp-grid{gap:0;border-top:1px solid var(--line)}
.sp-lite .sp-card,.sp-lite .sp-track,.sp-lite .sp-result{border:0;border-bottom:1px solid var(--line);padding:12px 0}
.sp-lite .sp-fields{gap:6px;background:white}.sp-lite .sp-fields select{min-height:31px;padding:3px 7px}
.sp-lite .sp-lite-row{display:block}.sp-lite-row>.sp-lite-reasons{font-weight:600;color:#000}.sp-lite .sp-card-actions{border:0}.sp-lite .sp-category,.sp-lite .sp-reasons b{background:white;color:#000;padding-left:0;border-color:transparent}.sp-lite .sp-card h3{margin-top:5px}.sp-lite .sp-benefit{margin-top:4px}
@media(min-width:1000px) and (max-height:760px){
.sp-top{min-height:64px}.sp-main{padding-top:19px}.sp-discover-heading{margin-bottom:6px}.sp-discover-heading h1{font-size:32px}
.sp-matcher-head{padding:14px 20px}.sp-fields{padding:14px 20px}.sp-filter-foot{padding:10px 20px}.sp-feed{margin-top:20px}
.sp-card{padding-top:13px}.sp-card>.sp-fine{margin:6px 0 8px}.sp-feed{scroll-margin-top:115px}
}
@media(max-width:700px){
.sp-top{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:8px}
.sp-top .sp-controls{display:contents}.sp-top .sp-controls>.sp-primary{grid-column:2;grid-row:1;max-width:130px;font-size:11px}
.sp-top .sp-controls>.sp-languages{justify-self:start}.sp-top .sp-controls>.sp-lite-switch{justify-self:end}
.sp-brand{gap:6px}.sp-brand small{font-size:10px;line-height:1.3}.sp-brand-symbol{flex-shrink:0}
.sp-feed{scroll-margin-top:175px}
}
.sp-feed-tools{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.sp-sync-btn{font-size:12px;color:var(--sienna-dark);border-color:var(--cream-border);background:var(--cream);min-height:30px;padding:4px 10px}
.sp-sync-btn:hover{border-color:var(--sienna)}
.sp-live-bar{display:flex;align-items:center;gap:6px;margin-top:6px;font-size:12px;color:var(--sienna-dark)}
.sp-live-tag{color:var(--burnt-deep)!important;font-weight:600}
.sp-spin{animation:sp-rotate 1s linear infinite}
@keyframes sp-rotate{to{transform:rotate(360deg)}}
.sp-account-controls{display:flex;align-items:center;gap:6px;min-width:0}
.sp-app button.sp-account-pill{min-width:0;max-width:190px;min-height:33px;padding:5px 10px;border-radius:999px;background:var(--cream);border-color:var(--cream-border);color:var(--sienna-dark)}
.sp-account-pill span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sp-account-controls button{min-width:0}
.sp-account-dialog{width:510px}
.sp-account-dialog .sp-dialog-body{display:grid;gap:14px}
.sp-account-dialog .sp-dialog-body>.sp-muted{margin:0}
.sp-account-dialog .sp-dialog-top{gap:10px}
.sp-account-demo{width:100%}
.sp-account-form{display:grid;gap:12px;border-top:1px solid var(--line);padding-top:14px}
.sp-account-form h3{font-size:15px}
.sp-profile-layout{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:16px;align-items:start}
.sp-profile-panel>h2{display:flex;align-items:center;gap:8px}
.sp-profile-panel>h2>svg{width:20px;height:20px;flex-shrink:0;color:var(--burnt)}
.sp-profile-panel>.sp-muted{margin-top:6px}
.sp-profile-fields{grid-template-columns:repeat(2,minmax(0,1fr));padding:0;margin:16px 0;background:transparent}
.sp-profile-fields label,.sp-matcher-fields label{min-width:0}
.sp-account-form input,.sp-profile-fields input{display:block;width:100%;min-width:0;min-height:38px;margin-top:5px;padding:8px 10px;border:1px solid var(--stone-300);border-radius:8px;background:white;color:var(--ink);font-size:14px;font-weight:450}
.sp-profile-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
.sp-account-form .sp-profile-actions{margin-top:0}
.sp-wallet-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 12px}
.sp-wallet-list label{min-height:38px;padding:7px 0;border-top:1px solid var(--line);overflow-wrap:anywhere}
.sp-wallet-badge{display:inline-block;margin-inline-start:7px;padding:1px 6px;border-radius:4px;background:var(--cream);border:1px solid var(--cream-border);color:var(--sienna-dark);font-size:11px;font-weight:650;vertical-align:middle}
.sp-doc:has(input:disabled){cursor:default}
.sp-lite :is(.sp-profile-layout,.sp-wallet-list){grid-template-columns:minmax(0,1fr)}
.sp-lite :is(.sp-account-pill,.sp-wallet-badge){border-radius:0;background:white}
.sp-lite .sp-profile-panel>h2>svg,.sp-lite .sp-account-demo>svg{display:none}
@media(min-width:701px){
  .sp-matcher-fields{grid-template-columns:repeat(5,minmax(0,1fr))}
}
@media(max-width:850px){
  .sp-profile-layout{grid-template-columns:minmax(0,1fr)}
}
@media(max-width:700px){
  .sp-top .sp-controls>.sp-account-controls{grid-column:1/-1;justify-self:end}
  .sp-top .sp-controls>.sp-languages,.sp-top .sp-controls>.sp-lite-switch{grid-row:2}
  .sp-app button.sp-account-pill{max-width:165px;min-height:31px}
  .sp-tabs{gap:0 10px}
  .sp-tabs button>svg{display:none}
  .sp-profile-fields{padding:0}
  .sp-profile-actions>.sp-primary{max-width:100%}
  .sp-wallet-list{grid-template-columns:minmax(0,1fr)}
}
.sp-summary-strip{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-bottom:14px}
.sp-stat-card{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:11px 15px;background:white;border:1px solid var(--line);border-radius:10px;text-align:left}
.sp-app button.sp-stat-btn{width:100%;justify-content:space-between;padding:11px 15px;border-radius:10px;font-weight:inherit;transition:border-color 160ms ease,background-color 160ms ease}
.sp-app button.sp-stat-btn:hover{border-color:var(--sienna);background:var(--cream)}
.sp-stat-label{font-size:12px;color:var(--muted);font-weight:600}
.sp-stat-val{display:inline-flex;align-items:center;gap:4px;font-family:"Lexend",system-ui,sans-serif;font-size:16px;font-weight:700;color:var(--sienna-dark);font-variant-numeric:tabular-nums}
.sp-doc-pill{display:inline-flex;align-items:center;gap:5px;align-self:flex-start;margin-top:9px;padding:2px 8px;border-radius:999px;background:var(--cream);border:1px solid var(--cream-border);color:var(--sienna-dark);font-size:11.5px;font-weight:600;font-variant-numeric:tabular-nums}
.sp-dialog ol.sp-stepper{list-style:none;padding:0;margin:10px 0 0;display:grid;gap:10px}
.sp-stepper li{position:relative;display:grid;grid-template-columns:24px minmax(0,1fr);gap:10px;align-items:start;margin:0}
.sp-stepper li:not(:last-child)::after{content:"";position:absolute;left:11px;top:26px;bottom:-10px;width:2px;background:var(--line)}
.sp-step-num{display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:var(--canvas);border:1px solid var(--stone-300);color:var(--stone-700);font-size:11.5px;font-weight:700;font-variant-numeric:tabular-nums;z-index:1}
.sp-stepper li:first-child .sp-step-num{background:var(--burnt);border-color:var(--burnt);color:white}
.sp-lite .sp-summary-strip{grid-template-columns:minmax(0,1fr);gap:6px}
.sp-lite .sp-stat-card,.sp-lite button.sp-stat-btn,.sp-lite .sp-doc-pill{border-radius:0;background:white}
@media(max-width:700px){.sp-summary-strip{grid-template-columns:minmax(0,1fr);gap:8px}.sp-dir-filters{padding:10px}}
@media(prefers-reduced-motion:reduce){.sp-app *, .sp-app *::before{animation:none!important;transition:none!important}}
`;
