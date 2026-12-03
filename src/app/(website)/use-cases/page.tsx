import React from 'react';
import { buildPageMeta } from '@/lib/seo';
import { AudimentUseCasesClient } from '@/components/use-cases/AudimentUseCasesClient';

const useCases = [
  {
    title: 'Digital Audit Checklists',
    href: '/use-cases/audit-checklist-software',
  },
  {
    title: 'Inspection Management',
    href: '/use-cases/inspection-management-software',
  },
  {
    title: 'Multi-Location Compliance',
    href: '/use-cases/multi-location-compliance',
  },
  {
    title: 'Corrective Action Software',
    href: '/corrective-action-software',
  },
  {
    title: 'Audit Compliance Software',
    href: '/audit-compliance-software',
  },
];

export const metadata = buildPageMeta({
  title: 'Operations Audit Use Cases & Workflows',
  description: 'See how multi-location operations teams use Audiment for digital checklists, field inspections, compliance tracking, and corrective action workflows.',
  path: '/use-cases',
});

const itemListSchema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  "name": "Audit Management Use Cases",
  "itemListElement": useCases.map((uc, i) => ({
    "@type": "ListItem",
    "position": i + 1,
    "name": uc.title,
    "url": `https://audiment.in${uc.href}`,
  })),
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://audiment.in" },
    { "@type": "ListItem", "position": 2, "name": "Use Cases", "item": "https://audiment.in/use-cases" },
  ],
};

export default function UseCasesHub() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <AudimentUseCasesClient />
    </>
  );
}
