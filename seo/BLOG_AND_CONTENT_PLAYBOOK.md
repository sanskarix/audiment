# Blog & Conversion Page Writing Playbook

Every new blog post or BOFU landing page in `content/blog/` or `src/app/(website)/` must follow these rules.

---

## 1. The 4-Spot Keyword Rule

Pick **one** primary commercial or high-intent keyword per page. Place that exact phrase in **four places only**:
1. **Page `<title>` / `metaTitle`** (`<= 60` characters total)
2. **URL slug** (e.g. `/blog/clinic-inspection-checklist-app` or `/sop-software`)
3. **`H1`** (on blog posts, `title` in frontmatter renders as the `H1`)
4. **Beginning of the first sentence**

Do **not** repeat the exact target keyword across subheadings (`H2`/`H3`) or stuff it through body paragraphs. Use natural phrasing instead.

---

## 2. Frontmatter Rules (`content/blog/*.mdx`)

```yaml
---
title: "Exact Title With Target Keyword (<= 60 chars)"
metaTitle: "Short Meta Title (<= 60 chars)"
description: "70–160 char plain summary with concrete value and zero hype."
date: "YYYY-MM-DD"
author: "Audiment Team"
category: "Audit Management"
tags: ["primary keyword", "related term 1", "related term 2"]
featured: false
---
```

- **Never modify** `slug`, `title`, `metaTitle`, `description`, or `tags` on existing indexed/ranking blog posts during content refreshes.
- Always run `npm run audit:seo` after editing or adding `.mdx` files to verify:
  - `Page title <= 60 chars` (`240/240` pass required)
  - `Description 70–160 chars` (`240/240` pass required)

---

## 3. `/anti-ai-writing` Editorial Standard

Every draft must pass the `/anti-ai-writing` audit before shipping:

### Structure & Rhythm
- **Lead with the direct answer** in sentences 1–2 (critical for both human skimmers and AI search extraction).
- **Cut throat-clearing openers:** Never start with *"In today's fast-paced world..."*, *"You can't be everywhere."*, *"Let's dive in..."*, or *"Most operators..."* fluff.
- **Vary paragraph and sentence length:** Mix short direct claims with concrete explanations; avoid identical 3-sentence paragraphs.
- **Break the Rule-of-Three reflex:** Do not force every problem list into 3 bullets or repeat identical `Core Strengths / Limitations / Verdict` templates across sections.

### Specificity & Accuracy
- **Level 3+ specificity minimum:** Use real mechanisms and numbers (e.g. `48-hour CAPA SLA`, `5 to 500 sites`, `live camera blocking gallery uploads`, `$15–$30/user/month` vs per-location pricing).
- **Zero false product claims:**
  - Never claim offline sync or basement/offline mode (active Wi-Fi/cellular is required).
  - Never claim native ERP, POS, Salesforce, or Microsoft 365 connectors (PDF/CSV exports only).
  - Never invent customer names, logos, or fabricated case study metrics.

### Banned Patterns & Words
- **No negative parallelisms:** Cut *"It's not X, it's Y"*, *"Less X, more Y"*, *"The real problem isn't X, it's Y"*. State the positive claim directly with specifics.
- **No em-dashes (`—`)** in prose (use commas, periods, colons, or parentheses).
- **No AI hype vocabulary:** Avoid *delve, realm, harness, unlock, tapestry, leverage, synergy, seamless, robust, elevate, streamline, supercharge, game-changer, cutting-edge, revolutionize, transformative, crucial, pivotal, testament, foster, empower, holistic, frictionless, unparalleled, groundbreaking, scalable, intuitive, disruptive*.
- **No dead transitions or bait:** Cut *Furthermore, Additionally, Moreover, That said, At the end of the day, Read that again*.

---

## 4. Internal Linking & CTA Rules

- **Contextual internal links:** Link naturally inside body prose (not dumped only at the bottom) using descriptive anchor text to push authority toward priority BOFU/Page-1–2 targets.
- **Comparison honesty:** On competitive or integration posts (like `audit-software-integrations.mdx`), state honestly where SafetyCulture, GoAudits, Zenput, or AuditBoard fit better, and clearly define where Audiment wins.
- **CTA Copy:** Keep CTA text direct and plain (`Try for Free`, `Book a quick walkthrough`), never gimmicky marketing buzzwords. All `Try for Free` CTAs open Cal.com (`sanskarix/demo`) and redirect to `/signup` after booking.
