import React from 'react';
import { buildPageMeta } from '@/lib/seo';
import { CHECKLIST_TEMPLATES } from '@/lib/checklists';
import { ChecklistsHubClient } from '@/components/checklists/ChecklistsHubClient';

export const metadata = buildPageMeta({
  title: 'Audit & Inspection Checklist Templates (Interactive)',
  description: 'Preview free inspection and audit checklist templates for housekeeping, cleaning schedules, Ecosure, Steritech, retail opening, and root cause CAPA.',
  path: '/checklists',
  keywords: [
    'inspection checklists',
    'audit checklist templates',
    'housekeeping checklist template',
    'cleaning schedule template',
    'store opening checklist',
    'root cause analysis template',
  ],
});

const listSchema = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'Audiment Inspection & Audit Checklist Templates',
  itemListElement: CHECKLIST_TEMPLATES.map((c, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: c.heroH1,
    url: `https://audiment.in/checklists/${c.slug}`,
  })),
};

export default function ChecklistsHubPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(listSchema) }}
      />
      <ChecklistsHubClient />
    </>
  );
}
