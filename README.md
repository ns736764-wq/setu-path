# SetuPath — Opportunity Access for Every Student (PS 06)

**SetuPath** helps Indian students—especially first-generation and Tier-2/3 learners—discover verified scholarships, internships, fellowships, and competitions in **English, हिंदी, and मराठी**, understand complex circulars in plain language, and track document readiness without mandatory logins or Aadhaar uploads.

Built by **Nikhil Singh Rathore** for **Pune Hacks by Nerds Room**.

---

## Key Features

- **30-Second Eligibility Matcher:** Filter by Education Level, Stream, State/Region, Annual Family Income, Gender, and First-Gen / Tier-2–3 focus with instant **"Why you qualify"** badges.
- **Voice Quick-Fill (`EN / हिंदी / मराठी`):** Uses the browser Web Speech API (with built-in Marathi & Hindi demo voice chips) to auto-fill eligibility filters from natural speech.
- **Verified + Live Real-World Opportunities:**
  - `public/opportunities.json`: 13 verified Indian portals (HDFC Parivartan ECSS, MahaDBT 2.0, AICTE Pragati, NSP PM-USP CSSS, ONGC Merit, Reliance Foundation, Tata Capital Pankh, PMIS, AICTE Internship, Internshala, IIT Madras SFP, IASc Fellowship, Smart India Hackathon).
  - `/api/live` (`api/live.js` + `lib/liveFeed.js`): Live serverless aggregator pulling open scholarships, internships, competitions, and hackathons from **Unstop, Devfolio, and Devpost**.
- **Plain-Language Guide & Stepper:** Breaks each opportunity into *"Am I eligible?"*, *"What do I get?"*, interactive document checklist synced with your **Master Document Readiness Wallet**, and a numbered 3-step application timeline.
- **Simplify Notice:** Paste any scholarship or college circular to extract eligibility rules, required documents, deadlines, and common pitfalls (e.g., Aadhaar/NPCI seeding, 75% attendance) in real time.
- **2G Lite Mode & Privacy-First:** Zero mandatory login, zero PII/Aadhaar uploads (`localStorage` only), and a **Lite Mode (2G)** toggle that flattens the UI and pauses background API calls to save mobile data.

---

## Tech Stack

- **Frontend:** React 19, Vite 6, Tailwind CSS v4, Lucide Icons
- **Serverless / Live Sync:** Vercel Serverless Function (`api/live.js`) + Vite dev middleware (`vite.config.js`)
- **Browser APIs:** Web Speech API (`SpeechRecognition`), `localStorage`
- **Design System:** `design-system/setupath/MASTER.md` (`Lexend` + `Source Sans 3` + `Noto Sans Devanagari`, Burnt Sienna palette)

---

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173/`.

## Deploy to Vercel

1. Push this folder to GitHub.
2. Import the repository in **Vercel** (`Framework Preset: Vite`).
3. Click **Deploy** — both the React frontend and `/api/live` serverless endpoint deploy automatically.
