import { notFound } from 'next/navigation';
import { buildPageMeta } from '@/lib/seo';
import { CHECKLIST_TEMPLATES, getChecklistBySlug } from '@/lib/checklists';
import { InteractiveChecklistClient } from '@/components/checklists/InteractiveChecklistClient';

export function generateStaticParams() {
  return CHECKLIST_TEMPLATES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const spec = getChecklistBySlug(slug);
  if (!spec) return {};
  return buildPageMeta({
    title: spec.metaTitle,
    description: spec.metaDescription,
    path: `/checklists/${spec.slug}`,
    keywords: [spec.keyword, 'inspection checklist template', 'audit checklist software'],
  });
}

export default async function ChecklistDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const spec = getChecklistBySlug(slug);
  if (!spec) notFound();

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://audiment.in' },
      { '@type': 'ListItem', position: 2, name: 'Checklists', item: 'https://audiment.in/checklists' },
      { '@type': 'ListItem', position: 3, name: spec.heroH1.split(' – ')[0], item: `https://audiment.in/checklists/${spec.slug}` },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: spec.faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <InteractiveChecklistClient spec={spec} />
    </>
  );
}
