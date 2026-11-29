# SetuPath

SetuPath helps students in India find scholarships, internships, fellowships, and competitions, understand their requirements, and prepare to apply. It is designed with first-generation learners and students in smaller towns in mind, and supports English, Hindi, and Marathi.

Built by Nikhil Singh Rathore for Pune Hacks by Nerds Room, Problem Statement 6.

## Why SetuPath

The accompanying Phase 1 research points to document and verification friction, confusing or fragmented information, language and digital-access barriers, and limited hands-on guidance as important obstacles. It recommends helping students understand near matches and prepare documents before they reach an application portal.

The research is directional. It combines secondary sources and synthesized personas, and does not include original student interviews or hands-on testing of competitor products. Its findings should be treated as hypotheses to validate with students.

## What the app includes

- **Opportunity discovery:** Filter by education level, stream, state or union territory, family-income band, and first-generation focus.
- **Eligibility explanations:** See which selected criteria match an opportunity. Near matches show opportunities that differ on one profile filter and explain that requirement.
- **Opportunity guides:** Review eligibility, benefits, application steps, and a document checklist for each listing.
- **Document readiness prompts:** Track documents in a local wallet and use a self-check to compare names, dates of birth, and certificate dates before applying. This is a reminder checklist, not document authentication.
- **Notice simplifier:** Paste notice text to identify eligibility details, document names, dates, and common application cautions.
- **Live listings:** Refresh feeds from Unstop, Devfolio, Devpost, Greenhouse employer boards, and Lever employer boards. Employer feeds are limited to configured public boards. Availability and eligibility can change, so follow each source link to confirm details before applying.
- **Privacy and access:** No required account or document uploads. Profile and checklist data are stored in browser local storage. Lite Mode reduces visual effects and background data use.
- **Voice quick-fill:** Use browser speech recognition where supported, or the sample voice prompts.

The site currently lists all 28 states and 8 union territories in its region selectors. A region selector does not imply that every listed opportunity is available in every region. Listings are filtered using the location information returned by their source.

## Responsible use

- A match means the profile fits the rules represented in the listing. It does not guarantee selection or payment.
- Always confirm current eligibility, deadlines, fees, required documents, and application status on the official opportunity page.
- Live feeds can fail or return incomplete information. The directory also includes a curated catalogue, whose cycle dates may become stale.
- The document self-check relies on information the student enters. It does not inspect uploaded documents or verify identity.
- The app does not resolve institutional verification delays, scholarship disbursement failures, or other administrative barriers described in the research.

## Research-informed next steps

The report recommends deeper document readiness support, including certificate validity and lead-time guidance, scam and fee-request reporting, realistic payout and fit information, and anonymized cohort insights for institutions. These are research recommendations, not features currently provided by the app. They need reliable sources and student feedback before being presented as definitive guidance.

## Technology

- React 19 and Vite 6
- Tailwind CSS v4 and Lucide icons
- Vercel serverless endpoint at `/api/live` and a Vite development middleware
- Browser Web Speech API and local storage

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:5173/.

## Deploy

Import this repository into Vercel using the Vite framework preset. The frontend and `/api/live` endpoint are included in the project.

## Accounts and optional participation reports

Guest profiles and checklists are stored in the browser. Signed-in students can explicitly save a backup to Supabase or load their saved profile. Signing out keeps the device copy. Reports are optional and can be withdrawn. Matches shown count unique listings displayed on the device. Application stages and underserved-area status are self-reported. Reports represent participating accounts only.

Apply `supabase/migrations/001_profiles.sql` to your Supabase database. Enable email authentication and set the Site URL and redirect allowlist to the production site. Configure Vercel build variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` and redeploy. Use the public publishable key. Account data uses row-level security. Project owners can query the regional_participation view in SQL Editor for groups of at least five reports.

POST /api/document-check checks document checklist IDs, a supplied expiry date and the student's readability confirmation. It does not receive document files or verify certificates with an issuer.
