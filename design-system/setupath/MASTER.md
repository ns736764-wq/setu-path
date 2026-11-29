# Design System Master File — SetuPath

> **LOGIC:** When building a specific page, first check `design-system/setupath/pages/[page-name].md`.
> If that file exists, its rules **override** this Master file.
> If not, strictly follow the rules below.

---

**Project:** SetuPath (PS 06 — Opportunity Access for Every Student)
**Updated:** 2026-11-29
**Style Direction:** Burnt Sienna Editorial (Warm Terracotta, Cream, Sandy Amber & Sienna Brown)
**Accessibility Target:** WCAG 2.2 AA minimum (`>= 4.5:1` body text, `>= 3:1` UI controls), full keyboard focus visibility, `prefers-reduced-motion` + 2G Lite Mode compliance.

---

## 1. Color Palette (Burnt Sienna — Extracted from Reference)

| Role | Token | Hex | Contrast / Usage |
| :--- | :--- | :--- | :--- |
| **Burnt Sienna** | `--burnt` | `#E35336` | Brand mark, active tab indicator, progress bars, accent highlights |
| **Sienna Brown** | `--sienna` | `#A0522D` | Primary buttons on light, Matcher header, Footer, active Category pills (`5.8:1` with white) |
| **Sienna Deep** | `--sienna-dark` | `#874222` | Primary button hover, high-contrast links & active labels (`7.3:1` on cream) |
| **Sandy Gold** | `--sandy` | `#F4A460` | Primary CTA on Sienna (`Fill by Voice` with `#1C1917` text), short kickers & footer accent |
| **Warm Cream** | `--cream` | `#F5F5DC` | Dropdown filter well, soft pills (`Saved`, `docs ready`, active `Data Source`), supporting text on Sienna |
| **Light Canvas** | `--canvas` | `#FBFBF6` | Main warm off-white page background |
| **Card Surface** | `--surface` | `#FFFFFF` | Cards, header, modals |
| **Warm Border** | `--line` | `#E6DEC8` | Hairline card borders & dividers |
| **Primary Ink** | `--ink` | `#1C1917` | Headings & body text (`17.1:1` on white) |
| **Muted Text** | `--muted` | `#57534E` | Secondary metadata (`7.2:1` on white) |
