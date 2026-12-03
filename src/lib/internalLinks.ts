import type { BlogPost } from '@/lib/blog';

export interface HubLink {
  label: string;
  title: string;
  href: string;
  description: string;
}

/**
 * Deterministically maps a blog post (by slug, category, and tags) to its primary
 * canonical Solution/Use-Case page, Platform Capability page, and Topic/Compare guide.
 */
export function getPostHubLinks(post: Pick<BlogPost, 'slug' | 'title' | 'category' | 'tags'>): HubLink[] {
  const hay = `${post.slug} ${post.title} ${post.category} ${post.tags.join(' ')}`.toLowerCase();

  // 1. Primary Commercial Solution / Use-Case Target
  let primarySolution: HubLink;
  if (/\bhaccp\b|food-processing|food processing/.test(hay)) {
    primarySolution = {
      label: 'Compliance Blueprint',
      title: 'HACCP Audit Software',
      href: '/haccp-audit-software',
      description: 'Automate CCP monitoring, cold-chain logs, and audit-ready CAPAs.',
    };
  } else if (/\bfda\b|\bfsma\b|21 cfr/.test(hay)) {
    primarySolution = {
      label: 'Compliance Blueprint',
      title: 'FDA Food Safety Audit Software',
      href: '/fda-audit-software',
      description: 'Digitize FSMA checks with timestamped photo proof and 48-hour SLAs.',
    };
  } else if (/\bfssai\b|swiggy|zomato|sweet-shop|bakery|cloud-kitchen|canteen/.test(hay)) {
    primarySolution = {
      label: 'India Food Compliance',
      title: 'FSSAI Audit Software',
      href: '/fssai-audit-software',
      description: 'Keep every outlet FSSAI-ready with pre-built templates and live photo proof.',
    };
  } else if (/\bqsr\b|quick service|fast food|ice-cream/.test(hay)) {
    primarySolution = {
      label: 'Industry Solution',
      title: 'QSR Audit Software',
      href: '/solutions/qsr-audit-software',
      description: 'Standardize shift checklists and temperature logs across 10–500+ outlets.',
    };
  } else if (/restaurant|kitchen|food-safety|food safety|cold-chain|cold-storage|freezer/.test(hay)) {
    primarySolution = /\bfood safety\b|cold-chain|cold-storage|freezer|hygiene/.test(hay) && !/restaurant/.test(hay)
      ? {
          label: 'Industry Solution',
          title: 'Food Safety Audit Software',
          href: '/solutions/food-safety-audit-software',
          description: 'Enforce hygiene, temperature checks, and non-conformance alerts everywhere.',
        }
      : {
          label: 'Industry Solution',
          title: 'Restaurant Audit Software',
          href: '/solutions/restaurant-audit-software',
          description: 'Verify opening, hygiene, and brand standards across every kitchen.',
        };
  } else if (/clinic|hospital|healthcare|nabh|medical-device|pharmaceutical|gxp/.test(hay)) {
    primarySolution = {
      label: 'Healthcare Solution',
      title: 'Healthcare Audit Software',
      href: '/healthcare-audit-software',
      description: 'Standardize clinic hygiene, infection control, and readiness trails.',
    };
  } else if (/franchise|franchisor|franchisee/.test(hay)) {
    primarySolution = {
      label: 'Industry Solution',
      title: 'Franchise Audit Software',
      href: '/solutions/franchise-audit-software',
      description: 'Enforce brand standards across franchisees with dispute-free photo proof.',
    };
  } else if (/hotel|housekeeping|hospitality|resort/.test(hay)) {
    primarySolution = {
      label: 'Industry Solution',
      title: 'Hotel Audit Software',
      href: '/solutions/hotel-audit-software',
      description: 'Standardize room inspections and auto-route fixes to engineering.',
    };
  } else if (/manufacturing|plant|\b5s\b|gmp|warehouse|construction|energy-utility/.test(hay)) {
    primarySolution = {
      label: 'Industry Solution',
      title: 'Manufacturing Audit Software',
      href: '/solutions/manufacturing-audit-software',
      description: 'Run safety walks, equipment checks, and 5S audits with live proof.',
    };
  } else if (/retail|store|grocery|merchandising|shelf|signage/.test(hay)) {
    primarySolution = {
      label: 'Industry Solution',
      title: 'Retail Audit Software',
      href: '/solutions/retail-audit-software',
      description: 'Verify visual merchandising, store presentation, and campaign rollouts.',
    };
  } else if (/checklist|paper|excel|google-forms|whatsapp/.test(hay)) {
    primarySolution = {
      label: 'Core Workflow',
      title: 'Audit Checklist Software',
      href: '/use-cases/audit-checklist-software',
      description: 'Replace paper and spreadsheets with photo-verified mobile checklists.',
    };
  } else if (/inspection|field-audit|field audit|mobile-fieldwork/.test(hay)) {
    primarySolution = {
      label: 'Core Workflow',
      title: 'Inspection Management Software',
      href: '/use-cases/inspection-management-software',
      description: 'Schedule browser-based checks, verify with live photos, and track inspections across every location.',
    };
  } else if (/corrective-action|capa|follow-up|issue/.test(hay)) {
    primarySolution = {
      label: 'Core Workflow',
      title: 'Corrective Action Software',
      href: '/corrective-action-software',
      description: 'Turn failed checks into owned branch tasks with 48-hour SLAs.',
    };
  } else {
    primarySolution = {
      label: 'Platform Solution',
      title: 'Multi-Location Audit Software',
      href: '/multi-location-audit-software',
      description: 'Keep standards consistent across 10 to 500+ distributed branches.',
    };
  }

  // 2. Primary Platform Capability Target (ensuring strong equity to Proof-Based, Geo, CAPA, Dashboards)
  let platformLink: HubLink;
  if (/fake|backdat|skipping|pencil|proof|photo|evidence|camera|tamper/.test(hay)) {
    platformLink = {
      label: 'Platform Capability',
      title: 'Proof-Based Audits',
      href: '/platform/proof-based-audits',
      description: 'Require live in-app photo capture on critical questions to stop pencil-whipping.',
    };
  } else if (/geo|gps|visited|physically|location|surprise|field/.test(hay)) {
    platformLink = {
      label: 'Platform Capability',
      title: 'Geo-Verified Audits',
      href: '/platform/geo-verified-audits',
      description: 'Confirm auditors were physically on-site with GPS verification at submission.',
    };
  } else if (/capa|corrective|sla|resolution|fixing|maintenance|ticket/.test(hay)) {
    platformLink = {
      label: 'Platform Capability',
      title: 'Corrective Actions (CAPA)',
      href: '/platform/corrective-actions',
      description: 'Auto-assign failed checks with 48-hour deadlines and photo proof of fix.',
    };
  } else if (/score|trend|dashboard|report|analytics|benchmark|compare-store/.test(hay)) {
    platformLink = {
      label: 'Platform Capability',
      title: 'Operational Dashboards',
      href: '/platform/operational-dashboards',
      description: 'Track branch rankings and trigger alerts on 3 consecutive low scores.',
    };
  } else {
    platformLink = {
      label: 'Platform Capability',
      title: 'Proof-Based Audits',
      href: '/platform/proof-based-audits',
      description: 'Eliminate trust-based self-reporting with live camera and GPS proof.',
    };
  }

  // 3. Operational Governance / Comparison Target
  let thirdLink: HubLink;
  if (/safetyculture|iauditor|goaudits|zenput|jolt|compare|alternative|pricing|evaluate/.test(hay)) {
    thirdLink = {
      label: 'Software Comparison',
      title: 'Compare Audit Platforms',
      href: '/compare',
      description: 'Side-by-side evaluations of Audiment vs SafetyCulture, GoAudits, Zenput, and Jolt.',
    };
  } else if (/drift|consistency|scale|standards|20-outlets|50-locations|100-/.test(hay)) {
    thirdLink = {
      label: 'Operational Guide',
      title: 'Stopping Operational Drift',
      href: '/operational-drift',
      description: 'Why branch standards erode silently at scale—and how verified audits stop it.',
    };
  } else if (/accountab|manager|hidden|blind|skip/.test(hay)) {
    thirdLink = {
      label: 'Operational Guide',
      title: 'Improving Accountability',
      href: '/improving-accountability',
      description: 'Bind every inspection failure to a named manager, deadline, and photo closure.',
    };
  } else {
    thirdLink = {
      label: 'Compliance Hub',
      title: 'Multi-Location Compliance',
      href: '/use-cases/multi-location-compliance',
      description: 'Maintain audit-ready records and real-time visibility across every branch.',
    };
  }

  // Deduplicate by href just in case
  const seen = new Set<string>();
  return [primarySolution, platformLink, thirdLink].filter((item) => {
    if (seen.has(item.href)) return false;
    seen.add(item.href);
    return true;
  });
}

const STOP_WORDS = new Set([
  'how', 'what', 'why', 'when', 'where', 'best', 'for', 'the', 'and', 'with',
  'your', 'that', 'this', 'from', 'into', 'across', 'multi', 'location',
  'locations', 'audit', 'audits', 'software', 'guide', '2026', '2025',
]);

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !STOP_WORDS.has(w))
  );
}

/**
 * Ranks related blog posts by tag overlap, title/slug keyword similarity, and category match,
 * rather than simply taking the 3 newest posts in the same category.
 */
export function getRelevantRelatedPosts(
  current: BlogPost,
  allPosts: BlogPost[],
  limit = 3
): BlogPost[] {
  const currentTags = new Set(current.tags.map((t) => t.toLowerCase()));
  const currentTokens = tokenize(`${current.slug.replace(/-/g, ' ')} ${current.title}`);

  return allPosts
    .filter((p) => p.slug !== current.slug)
    .map((candidate) => {
      let score = 0;
      if (candidate.category === current.category) score += 2;
      for (const tag of candidate.tags) {
        if (currentTags.has(tag.toLowerCase())) score += 4;
      }
      const candTokens = tokenize(`${candidate.slug.replace(/-/g, ' ')} ${candidate.title}`);
      for (const tok of candTokens) {
        if (currentTokens.has(tok)) score += 3;
      }
      return { post: candidate, score };
    })
    .sort((a, b) => b.score - a.score || new Date(b.post.date).getTime() - new Date(a.post.date).getTime())
    .slice(0, limit)
    .map((item) => item.post);
}
