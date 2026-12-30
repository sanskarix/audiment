# Measurement Roadmap & Future Checkpoints

This file tracks every major SEO, AEO, analytics, and conversion change shipped in December 2026, along with **exact date ranges** for measuring results and queued follow-up work.

---

## 1. Baseline History (Already Observed)

| Date | Change (`Commit`) | Observed Impact |
|---|---|---|
| **Dec 3, 2026** | `15b5ca3` / `e6e2211` — Global BOFU pages, accuracy cleanup, pricing copy normalization; removed client logos & testimonials | GSC impressions grew strongly through Dec (`23,371` impr / `137` clicks in Dec 1–21 vs `24,137` impr / `120` clicks in all 30 days of Nov). |
| **Dec 7, 2026** | `72342a0` — Scoped GA4 Consent Mode `denied` default strictly to EEA/UK/CH (`granted` globally) | GA4 tracked sessions jumped from `43` in Nov to `358` in Dec 1–21 (though `253` were low-engagement `Direct` sessions; `87` were `Organic Search` at `62%` engagement). |

---

## 2. Active Measurement Windows (What We Are Waiting On)

### Window A: Dec 23–25 Rollout -> **Measure Jan 10 – Jan 15, 2027**
*(Why this date range: Changes shipped during Christmas week when B2B ops/SaaS demo bookings globally dip; wait until 2 full post-holiday business weeks complete.)*
- **What shipped (`b8cb876`, `2d508e5`, `0eed273`, `fbfd410`, `fde2910`, `d66cca2`):**
  - Sticky blog sidebar CTA + inline bridges on top-clicked blogs.
  - Unified `Try for Free` -> **Cal.com (`sanskarix/demo`)** -> 5s/close auto-redirect to **`/signup`**.
  - GA4 `booking_start` and `generate_lead` events + CSP allowlist fix for `google.com` / `*.analytics.google.com` / `*.googletagmanager.com`.
  - `/anti-ai-writing` rewrites across Wave 1 flagship blogs, `#51–#100` flagged posts, `/pricing`, and `/solutions/mall-audit-software`.
- **What to check on Jan 10–15, 2027:**
  1. **GA4 Events:** Confirm `booking_start` and `generate_lead` (starred as Key Event in GA4 Admin -> Events) record cleanly alongside real Cal.com bookings.
  2. **Lead Conversion Rate:** Compare `Organic Search` -> Cal.com bookings/signups in Jan 1–15 vs Dec 1–22.
  3. **GSC Rank & CTR:** Check impressions, average position, and clicks for rewritten Wave 1 & `#51–#100` URLs (`best-inspection-checklist-apps`, `quality-control-checklist-app`, `best-audit-management-software`, `best-franchise-audit-software-brand-standards`, `best-field-audit-software`).

### Window B: Dec 26–28 Rollout -> **Measure Jan 18 – Jan 25, 2027**
*(Why this date range: Allows 3+ weeks for Googlebot & AI search crawlers to re-crawl updated internal links, `llms.txt`, and index the two new blog posts.)*
- **What shipped (pending push to `main`):**
  - Restored and enlarged `<LogosSection />` on homepage (`AudimentLandingClient.tsx`, `logo-cloud-3.tsx`, `website-style.css`).
  - Fixed `public/llms.txt` to use `# H1`, `>` summary blockquote, and Markdown `[Title](URL)` links.
  - Added `/blog/best-audit-management-software-for-mid-sized-companies` (AEO Prompt 3).
  - Added `/blog/clinic-inspection-checklist-app` (`265` GSC impr, `pos 24.8`).
  - Added Salesforce / Microsoft 365 / ERP section to `/blog/audit-software-integrations` (AEO Prompt 2).
  - Added `13` contextual internal links pointing to `/blog/quality-control-checklist-app`, `/blog/best-field-audit-software`, `/blog/best-franchise-audit-software-brand-standards`, `/facility-audit-software`, and `/blog/clinic-inspection-checklist-app`.
- **What to check on Jan 18–25, 2027:**
  1. **PageSpeed Insights:** Re-run Desktop & Mobile and verify **Agentic browsing** passes **`3/3`** (`llms.txt` error cleared).
  2. **GSC Indexing:** Confirm `/blog/best-audit-management-software-for-mid-sized-companies` and `/blog/clinic-inspection-checklist-app` are indexed.
  3. **GSC Position Movement:** Check whether `quality control checklist app` (`pos 10.1`), `field audit software` (`pos 8.2`), `best-franchise-audit-software-brand-standards` (`pos 5.9`), `facility audit software` (`pos 19.1`), and `clinic inspection checklist app` (`pos 24.8`) climbed from the new internal links.

---

## 3. Scheduled Maintenance & Queued Work

### 1. New Year Recency Refresh: **Jan 1 – Jan 3, 2027**
- ChatGPT Search weights **Recency** heavily on `"best ... 2027"` queries.
- Update `2026` references and `date` frontmatter on core comparison posts (starting with `/blog/best-audit-management-software`, `/blog/best-inspection-checklist-apps`, `/blog/best-audit-management-software-for-mid-sized-companies`) without changing URL slugs.

### 2. Wave 2 Blog De-Bloating Queue: **Mid-to-Late January 2027**
From the earlier site-wide audits (`top_50_blog_quality_audit.md`, `blogs_51_to_100_quality_audit.md`, `remaining_blogs_and_pages_audit.md`), these remaining `3,000–6,000`-word Q&A-heavy posts (`"You can't be everywhere."` template) are queued for `/anti-ai-writing` tightening once Jan 10–15 data is reviewed:
- Audit ranks `#4`, `#13`, `#15`, `#16`, `#19`, `#24`, `#28`, `#36`, `#37`, `#39`, `#48`, `#50`, `#67`, `#97`, `#108`, `#109`, `#114`, `#170`, `#226`, `#234` (plus `18` lower-traffic `#101–#238` FAQ stale pricing mentions).
- **Rule:** Re-run `npm run audit:seo` after each batch and never alter `title`, `metaTitle`, `description`, `tags`, or URLs.

### 3. Monthly GSC Commercial Regex Audit: **1st Monday of Every Month (starting Feb 2, 2027)**
- Export GSC Performance (`Web`, `Last 28 days` or `Last 3 months`) with the commercial buyer regex + `Position > 4` sorted by Impressions.
- Add 5–10 contextual internal links to the top Page 1–2 movers, and create 1 exact-match page only if a high-impression buyer query has no dedicated page.
