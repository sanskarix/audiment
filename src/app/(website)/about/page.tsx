import { buildPageMeta } from '@/lib/seo';
import { AudimentAboutClient } from '@/components/about/AudimentAboutClient';

export const metadata = buildPageMeta({
  title: 'About Audiment | Multi-Location Audit Software',
  description: 'Learn how Audiment helps multi-location brands enforce operational consistency with live photo proof, GPS verification, and 48-hour CAPA tracking.',
  path: '/about',
  keywords: ['about Audiment', 'audit management company', 'multi-location audit software', 'Asellus', 'proof-based audit software', 'operational consistency software'],
});

const aboutPageSchema = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  "@id": "https://audiment.in/about/#aboutpage",
  "name": "About Audiment",
  "url": "https://audiment.in/about",
  "description": "Audiment is audit management software built by Asellus LLP for multi-location businesses. Proof-based audits, issue tracking, and corrective actions maintain quality consistency across distributed operations.",
  "isPartOf": {
    "@id": "https://audiment.in/#website"
  },
  "about": {
    "@id": "https://audiment.in/#organization"
  },
  "publisher": {
    "@id": "https://audiment.in/#organization"
  }
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "@id": "https://audiment.in/about/#breadcrumb",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://audiment.in" },
    { "@type": "ListItem", "position": 2, "name": "About", "item": "https://audiment.in/about" },
  ],
};

export default function AboutPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutPageSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <AudimentAboutClient />
    </>
  );
}
