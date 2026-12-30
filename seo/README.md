# Audiment SEO & AEO Strategy (Master Playbook)

This folder is the single source of truth for Audiment's search engine optimization (SEO) and answer engine optimization (AEO) strategy on `https://audiment.in`.

## Folder Contents

- [README.md](./README.md) — Execution order (what we do 1st, 2nd, 3rd, and ongoing), core rules, technical hygiene, AEO, and conversion funnel.
- [BLOG_AND_CONTENT_PLAYBOOK.md](./BLOG_AND_CONTENT_PLAYBOOK.md) — How we write blogs and BOFU pages, the 4-spot keyword rule, `/anti-ai-writing` standards, and pre-publish checks.
- [TARGET_KEYWORDS_AND_PAGES.md](./TARGET_KEYWORDS_AND_PAGES.md) — Every live BOFU page, solution, comparison, and priority GSC/AEO keyword we are already targeting (plus queries to ignore).
- [MEASUREMENT_AND_ROADMAP.md](./MEASUREMENT_AND_ROADMAP.md) — Exact date ranges for what we are waiting to measure, upcoming refresh windows, and the Wave 2 cleanup queue.

---

## Core Positioning & Non-Negotiable Product Truths

- **Target Market:** Worldwide English (US, UK, Europe, APAC, Middle East). Do not lock copy to India unless a specific regional framework (e.g., FSSAI) requires it.
- **What Audiment Actually Is:**
  - `100%` browser-run mobile and desktop tool (Chrome/Safari on Android/iOS; zero App Store or MDM install).
  - **Requires an active Wi-Fi or cellular connection** at submission to stream live photos and capture GPS coordinates (**no offline sync**).
  - **Live camera lock:** Blocks gallery/camera-roll uploads by default.
  - **Browser GPS + server timestamps** at submission.
  - **Automated 48-hour CAPA workflows:** Failed checklist items assign corrective tasks with a 48h SLA and require photo proof of resolution to close.
  - **Custom per-location pricing with unlimited users** (zero per-seat fees).
  - **Standalone execution:** Clean PDF and CSV exports; **no native ERP, POS, Salesforce, or Microsoft 365 integrations yet**.
  - **Social proof status:** Client logo marquee (`<LogosSection />`) is restored on the homepage; never invent fabricated case studies or fake pricing tiers.

---

## Execution Order (What We Do 1st -> 2nd -> 3rd -> Ongoing)

### Phase 1 (First): Technical Foundation, Harm Removal & Indexing Hygiene
Do not build new content on top of broken indexing or inaccurate claims:
1. **Canonical Domain:** Single canonical origin `https://audiment.in` (`www` -> apex `301` redirect).
2. **Protect Crawl Budget & Index Quality:**
   - Keep `noIndex: true` enterprise GRC/pharma comparison pages (e.g., AuditBoard, SAP, Veeva, LogicGate) excluded from `src/app/sitemap.ts`.
   - Allow AI search & web crawlers (`OAI-SearchBot`, `GPTBot`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`, `Bingbot`, `Applebot-Extended`) in `public/robots.txt` while blocking `/dashboard/`, `/api/`, `/login`, `/ui-lab`, `/twenty`.
   - Maintain `public/llms.txt` with `# H1`, `>` summary blockquote, and standard Markdown `[Title](URL)` links so PageSpeed's Agentic Browsing check passes `3/3`.
3. **Never Break Ranking Slugs:** Never rename URLs or alter `title`, `metaTitle`, `description`, or `tags` on already-indexed/ranking pages unless consolidating a dead `0`-click duplicate via `301`.
4. **Measurement Hygiene:** GA4 Consent Mode v2 is scoped to opt-in EEA/UK/CH regions only (`granted` globally elsewhere), CSP allows `www.google.com`, `*.googletagmanager.com`, and `*.analytics.google.com`, and Cal.com emits `booking_start` and `generate_lead`.

### Phase 2 (Second): Bottom-of-Funnel (BOFU) Conversion Pages
Capture buyers who are actively searching for what Audiment does using the **4-Spot Keyword Rule** (exact keyword in `<title>`, URL slug, `H1`, and first sentence — nowhere else):
1. **Root-Level Exact-Match BOFU Pages** (`/sop-software`, `/inspection-app`, `/audit-management-software`, `/multi-location-audit-software`, `/audit-compliance-software`, `/audit-scheduling-software`, `/audit-trail-software`, `/facility-audit-software`, `/quality-audit-software`, `/corrective-action-software`, etc.).
2. **Vertical `/solutions/*` Pages** (Restaurant, QSR, Retail, Hotel, Franchise, Food Safety, Manufacturing, Mall).
3. **Switcher `/compare/audiment-vs-*` Pages** (SafetyCulture, GoAudits, Zenput, Jolt, generic checklist apps).
4. **Turn Limitations Into Buying Angles:** Frame browser-only as zero App Store/MDM friction; frame standalone exports as zero IT/ERP backlog; frame custom per-location pricing as zero per-seat tax.

### Phase 3 (Third): Content Quality (`/anti-ai-writing`) & Conversion Bridges
1. **Audit & Rewrite Slop/Low-Value Blogs:** Replace generic AI filler, repetitive 3-bullet templates, and stale claims with direct answers, concrete Level 3+ specifics, and accurate product specs.
2. **Bridge Readers to Demos:** Every blog has a sticky sidebar `Try for Free` CTA (and top-clicked posts have mid-article bridges) wired to **Cal.com (`sanskarix/demo`)**, which auto-redirects to `/signup` 5 seconds after booking or on modal close.

### Phase 4 (Ongoing Monthly Loop): GSC Commercial Regex -> Internal Linking -> Gap Pages
Run this loop every month in Google Search Console:
1. Filter **Search results -> Query -> Custom (regex)** for commercial buyer modifiers (`vs|alternative|best|pricing|software|app|tool|...`) with **`Position > 4`**, sorted by **Impressions (high -> low)**.
2. Strip out crawler/off-ICP noise (such as German offline tablet prompts or SOX financial controls).
3. **Page 1–2 Rescue (`pos 4–25`):** Add contextual internal links with exact descriptive anchor text from related indexed blog/solution pages pointing to the target page.
4. **Missing Exact-Match Pages:** If a high-impression commercial query has no dedicated page (e.g., `clinic inspection checklist app`), create one page using the 4-spot rule and link related indexed pages to it.

### Phase 5 (Ongoing): AEO (ChatGPT Search, Perplexity, Google AI Overviews)
ChatGPT Search fans prompts out into web search queries and ranks results on **Relevance**, **Recency** (for year-sensitive queries), and **Intent**:
- Lead every target page with a **2-sentence direct answer** before any background context.
- Include crisp **comparison tables** and `SoftwareApplication` + `FAQPage` JSON-LD.
- Refresh `"best ..."` comparison dates and year references at the start of each year (see [MEASUREMENT_AND_ROADMAP.md](./MEASUREMENT_AND_ROADMAP.md)).
