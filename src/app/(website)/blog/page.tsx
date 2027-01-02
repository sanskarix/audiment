import React from 'react';
import { getAllPosts } from '@/lib/blog';
import { AudimentBlogHubClient } from '@/components/blog/AudimentBlogHubClient';

export const metadata = {
  title: { absolute: 'Audiment Blog | Multi-Location Audit Guides' },
  description:
    'Operator-focused field guides on multi-location audit management, food safety compliance (HACCP, FDA, FSSAI), corrective actions, and proof-based audits.',
  alternates: { canonical: 'https://audiment.in/blog' },
  openGraph: {
    title: 'Audiment Blog | Multi-Location Audit Guides',
    description:
      'Operator-focused field guides on multi-location audit management, food safety compliance (HACCP, FDA, FSSAI), corrective actions, and proof-based audits.',
    url: 'https://audiment.in/blog',
    type: 'website',
    images: [{ url: 'https://audiment.in/opengraph-image.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Audiment Blog | Multi-Location Audit Guides',
    description:
      'Operator-focused field guides on multi-location audit management, food safety compliance (HACCP, FDA, FSSAI), corrective actions, and proof-based audits.',
    images: ['https://audiment.in/opengraph-image.png'],
  },
  keywords: ['audit software', 'restaurant compliance', 'field audits', 'multi-location operations'],
};

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; c?: string; page?: string }>;
}) {
  const posts = getAllPosts().filter((p) => !p.noIndex);
  const resolvedSearchParams = await searchParams;
  const searchQuery = resolvedSearchParams?.q || '';
  const categoryQuery = resolvedSearchParams?.c || '';
  const currentPage = Math.max(1, parseInt(resolvedSearchParams?.page || '1', 10) || 1);

  const semanticOrder = [
    'Audit Management',
    'Operational Drift',
    'Quality Consistency',
    'Accountability',
    'Compliance',
    'Corrective Actions',
    'Proof-Based Audits',
  ];
  const availableCategories = Array.from(new Set(posts.map((p) => p.category)));
  const semanticCategories = semanticOrder.filter((c) => availableCategories.includes(c));

  const blogSchema = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'Audiment Blog',
    url: 'https://audiment.in/blog',
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema) }}
      />
      <AudimentBlogHubClient
        posts={posts.map(({ content: _content, ...rest }) => rest)}
        initialCategory={categoryQuery}
        initialSearchQuery={searchQuery}
        initialPage={currentPage}
        semanticCategories={semanticCategories}
      />
    </>
  );
}
