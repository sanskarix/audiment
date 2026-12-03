#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

const BLOG_DIR = path.join(process.cwd(), 'content/blog');
const args = process.argv.slice(2);
const slugFlagIdx = args.indexOf('--slug');
const targetSlug = slugFlagIdx !== -1 ? args[slugFlagIdx + 1] : null;
const strictMode = args.includes('--strict');

const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const hasPhrase = (phrase, text) => {
  const p = norm(phrase);
  const t = norm(text);
  if (!p) return false;
  return new RegExp(`(?:^|\\s)${p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:$|\\s)`).test(t);
};
const countPhrase = (phrase, text) => {
  const p = norm(phrase);
  const t = norm(text);
  if (!p) return 0;
  const matches = t.match(new RegExp(`(?:^|\\s)${p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=$|\\s)`, 'g'));
  return matches ? matches.length : 0;
};

const stripInline = (s) =>
  s
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_`~]+/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

function splitSentences(text) {
  let t = text;
  for (const abbr of ['e.g.', 'i.e.', 'vs.', 'etc.', 'Dr.', 'Mr.', 'Ms.', 'No.', 'Fig.', 'U.S.', 'U.K.']) {
    t = t.replaceAll(abbr, abbr.replace('.', '<DOT>'));
  }
  t = t.replace(/(\d)\.(\d)/g, '$1<DOT>$2');
  return t
    .split(/(?<=[.!?])\s+(?=[A-Z0-9"'(])/)
    .map((s) => s.replaceAll('<DOT>', '.').trim())
    .filter((s) => s.split(/\s+/).length >= 2);
}

function extractProse(rawBody) {
  let body = rawBody
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/```[\s\S]*?```/g, '\n')
    .replace(/<BlogCTA\s*\/?>/gi, '')
    .replace(/<script\b[\s\S]*?(?:<\/script>|\/>)/gi, '')
    .replace(/<div\b[^>]*className="space-y-4[\s\S]*?<\/div>\s*(?=\n|$)/gi, '')
    .replace(/<table\b[\s\S]*?<\/table>/gi, '')
    .replace(/<details\b[\s\S]*?<\/details>/gi, '')
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, '');

  const paragraphs = [];
  const headings = [];
  let firstPara = '';
  let boldParrots = 0;
  let buf = [];
  let prevH2 = false;
  let divDepth = 0;

  const flush = () => {
    if (!buf.length) return;
    const raw = buf.join(' ').trim();
    buf = [];
    if (!raw) return;
    if (prevH2 && raw.startsWith('**')) boldParrots++;
    prevH2 = false;
    const clean = stripInline(raw);
    if (clean) {
      paragraphs.push(clean);
      if (!firstPara) firstPara = clean;
    }
  };

  for (const line of body.split(/\r?\n/)) {
    const s = line.trim();
    if (!s) {
      flush();
      continue;
    }
    const opens = (s.match(/<div\b/gi) || []).length;
    const closes = (s.match(/<\/div>/gi) || []).length;
    if (opens > 0 || divDepth > 0) {
      flush();
      divDepth = Math.max(0, divDepth + opens - closes);
      prevH2 = false;
      continue;
    }
    if (/^#\s+/.test(s)) {
      flush();
      prevH2 = false;
      continue;
    }
    if (/^#{2,6}\s+/.test(s)) {
      flush();
      headings.push(s);
      prevH2 = s.startsWith('## ');
      continue;
    }
    if (
      s === '---' ||
      s === '***' ||
      /^[-*+]\s+/.test(s) ||
      /^\d+\.\s+/.test(s) ||
      s.startsWith('|') ||
      s.startsWith('>') ||
      s.startsWith('<') ||
      s.startsWith('![')
    ) {
      flush();
      prevH2 = false;
      continue;
    }
    buf.push(s);
  }
  flush();

  return { paragraphs, headings, firstPara, boldParrots };
}

function auditFile(filePath, allKeywordsMap) {
  const slug = path.basename(filePath, '.mdx');
  const raw = fs.readFileSync(filePath, 'utf8');
  const { data, content } = matter(raw);

  const title = String(data.title || '');
  const metaTitle = String(data.metaTitle || data.meta_title || '');
  const pageTitle = metaTitle || title;
  const description = String(data.description || '');
  const tags = Array.isArray(data.tags) ? data.tags.map(String) : [];
  const explicitKw = String(data.targetKeyword || data.target_keyword || data.keyword || '').trim();
  const kw = explicitKw || tags[0] || '';

  const { paragraphs, headings, firstPara, boldParrots } = extractProse(content);
  const firstSents = splitSentences(firstPara);
  const firstSent = firstSents[0] || firstPara;

  const bodyNoScript = content
    .replace(/<script\b[\s\S]*?(?:<\/script>|\/>)/gi, '')
    .replace(/^#\s+.*$/gm, '')
    .replace(/```[\s\S]*?```/g, ' ');
  const bodyClean = stripInline(bodyNoScript);
  const restBody = firstSent && bodyClean.includes(firstSent) ? bodyClean.replace(firstSent, '') : bodyClean;

  const mdImgs = (content.match(/!\[[^\]]*\]\([^)]+\)/g) || []).length;
  const htmlImgs = (content.match(/<img\b|<Image\b/g) || []).length;
  const nonFaqSvgs = (content.replace(/<details[\s\S]*?<\/details>/gi, '').match(/<svg\b/gi) || []).length;
  const heroImg = Boolean(data.heroImage || data.hero_image || data.image);
  const totalImgs = mdImgs + htmlImgs + nonFaqSvgs + (heroImg ? 1 : 0);

  const paraWords = paragraphs.map((p) => p.split(/\s+/).length);
  const maxPara = paraWords.length ? Math.max(...paraWords) : 0;
  const allSents = paragraphs.flatMap(splitSentences);
  const sentLens = allSents.map((s) => s.split(/\s+/).length);
  const avgSent = sentLens.length ? +(sentLens.reduce((a, b) => a + b, 0) / sentLens.length).toFixed(1) : 0;

  const kwPos = norm(firstSent).indexOf(norm(kw));
  const checks = {
    explicitKeyword: Boolean(explicitKw),
    uniqueKeyword: kw ? (allKeywordsMap.get(norm(kw)) || 0) <= 1 : false,
    inTitle: hasPhrase(kw, pageTitle),
    inSlug: hasPhrase(kw, slug.replaceAll('-', ' ')),
    inH1: hasPhrase(kw, title),
    atStartFirstSent: kwPos >= 0 && kwPos <= 45,
    zeroBodyRepeats: countPhrase(kw, restBody) === 0,
    hasImages: totalImgs >= 1,
    noThickParas: maxPara <= 60,
    shortSents: avgSent <= 16,
    titleWithin60: pageTitle.length > 0 && pageTitle.length <= 60,
    descValid: description.length >= 70 && description.length <= 160,
    noBoldParrots: boldParrots === 0,
  };

  return {
    slug,
    kw,
    pageTitle,
    pageTitleLen: pageTitle.length,
    descLen: description.length,
    totalImgs,
    maxPara,
    avgSent,
    kwRepeats: countPhrase(kw, restBody),
    boldParrots,
    checks,
  };
}

const files = fs
  .readdirSync(BLOG_DIR)
  .filter((f) => f.endsWith('.mdx'))
  .sort()
  .map((f) => path.join(BLOG_DIR, f));

const kwCounts = new Map();
for (const f of files) {
  const { data } = matter(fs.readFileSync(f, 'utf8'));
  const tags = Array.isArray(data.tags) ? data.tags.map(String) : [];
  const kw = norm(data.targetKeyword || data.target_keyword || data.keyword || tags[0] || '');
  if (kw) kwCounts.set(kw, (kwCounts.get(kw) || 0) + 1);
}

const selected = targetSlug ? files.filter((f) => path.basename(f, '.mdx') === targetSlug) : files;
if (targetSlug && selected.length === 0) {
  console.error(`Blog post not found: ${targetSlug}`);
  process.exit(1);
}

const results = selected.map((f) => auditFile(f, kwCounts));

if (targetSlug) {
  const r = results[0];
  console.log(`\nSEO Pre-Publish Audit: ${r.slug}`);
  console.log(`  Target Keyword : "${r.kw}" (explicit: ${r.checks.explicitKeyword}, unique: ${r.checks.uniqueKeyword})`);
  console.log(`  Page Title     : "${r.pageTitle}" (${r.pageTitleLen} chars)`);
  console.log(`  Placements     : title=${r.checks.inTitle}, slug=${r.checks.inSlug}, h1=${r.checks.inH1}, start1stSent=${r.checks.atStartFirstSent}`);
  console.log(`  Body Repeats   : ${r.kwRepeats} (target: 0)`);
  console.log(`  Images         : ${r.totalImgs} (target: >=1)`);
  console.log(`  Max Paragraph  : ${r.maxPara} words (target: <=60)`);
  console.log(`  Avg Sentence   : ${r.avgSent} words (target: <=16)`);
  console.log(`  Description    : ${r.descLen} chars (target: 70-160)`);
  console.log(`  H2-Parrot Bold : ${r.boldParrots} (target: 0)`);
} else {
  const n = results.length;
  const count = (fn) => results.filter(fn).length;
  console.log(`\nAudited ${n} blog posts in content/blog/`);
  console.log(`  1. Explicit targetKeyword field : ${count((r) => r.checks.explicitKeyword)}/${n}`);
  console.log(`     Unique primary keyword       : ${count((r) => r.checks.uniqueKeyword)}/${n}`);
  console.log(`  2. All 4 keyword placements     : ${count((r) => r.checks.inTitle && r.checks.inSlug && r.checks.inH1 && r.checks.atStartFirstSent)}/${n}`);
  console.log(`  3. 0 keyword repeats in body    : ${count((r) => r.checks.zeroBodyRepeats)}/${n}`);
  console.log(`  5. >=1 real image               : ${count((r) => r.checks.hasImages)}/${n}`);
  console.log(`  6. No block paras (>60w)        : ${count((r) => r.checks.noThickParas)}/${n}`);
  console.log(`  7. Short sentences (avg <=16w)  : ${count((r) => r.checks.shortSents)}/${n}`);
  console.log(`  8. Page title <=60 chars        : ${count((r) => r.checks.titleWithin60)}/${n}`);
  console.log(`  9. Description 70-160 chars     : ${count((r) => r.checks.descValid)}/${n}`);
  console.log(` 10. 0 H2-parrot bold summaries   : ${count((r) => r.checks.noBoldParrots)}/${n}`);
}

if (strictMode) {
  const failing = results.filter((r) => !Object.values(r.checks).every(Boolean));
  if (failing.length > 0) {
    console.error(`\nStrict mode failed: ${failing.length} post(s) did not pass all checks.`);
    process.exit(1);
  }
}
