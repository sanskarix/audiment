import { buildPageMeta } from '@/lib/seo';
import PricingClient from '@/components/website/PricingClient';

export const metadata = buildPageMeta({
  title: 'Audit Management Software Pricing – Custom Plans',
  description: 'Audit management software pricing built around your locations – not per-seat penalties. Start free for 1 site or request a custom multi-unit quote.',
  path: '/pricing',
  keywords: [
    'audit management software pricing',
    'audiment pricing',
    'multi-location audit software cost',
    'custom audit software pricing',
    'safetyculture alternative pricing',
  ],
});

const pricingStructuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': 'https://audiment.in/pricing/#webpage',
      url: 'https://audiment.in/pricing',
      name: 'Audiment Pricing – Free & Pro Tiers for Multi-Location Operations',
      description:
        'Official pricing guide for Audiment audit software. 1-location starter access (3 auditors, 25 audits/month) and custom multi-unit quotes scoped to active branches – with unlimited frontline users and automated 48-hour CAPA SLAs.',
      isPartOf: {
        '@type': 'WebSite',
        '@id': 'https://audiment.in/#website',
        name: 'Audiment',
        url: 'https://audiment.in',
      },
      breadcrumb: {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: 'https://audiment.in',
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Pricing',
            item: 'https://audiment.in/pricing',
          },
        ],
      },
    },
    {
      '@type': 'SoftwareApplication',
      '@id': 'https://audiment.in/#software',
      name: 'Audiment',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web, iOS, Android (Mobile Browser)',
      description:
        'Lightweight browser-based audit software for multi-location businesses. Features live camera photo evidence blocking gallery uploads, GPS verification, automated 48-hour corrective action SLAs, and custom location-based pricing.',
      publisher: {
        '@type': 'Organization',
        '@id': 'https://audiment.in/#organization',
        name: 'Audiment',
        url: 'https://audiment.in',
      },
      offers: [
        {
          '@type': 'Offer',
          '@id': 'https://audiment.in/pricing/#offer-free',
          name: 'Audiment Free Plan',
          category: 'Free Tier',
          price: '0',
          priceCurrency: 'USD',
          priceValidUntil: '2028-12-31',
          availability: 'https://schema.org/InStock',
          url: 'https://audiment.in/pricing',
          description:
            'Free forever plan for 1 location. Includes 1 location, up to 3 auditors, 25 audits per month, 3 custom audit templates, live in-app photo & video proof, and GPS submission verification. No credit card required.',
          eligibleQuantity: {
            '@type': 'QuantitativeValue',
            value: 1,
            unitText: 'Location',
          },
          itemOffered: {
            '@type': 'Service',
            name: 'Audiment Single-Location Free Inspection Tier',
          },
        },
        {
          '@type': 'Offer',
          '@id': 'https://audiment.in/pricing/#offer-pro',
          name: 'Audiment Pro Plan',
          category: 'Paid Tier / Enterprise',
          priceCurrency: 'USD',
          price: 'Contact for Quote',
          availability: 'https://schema.org/InStock',
          url: 'https://audiment.in/pricing',
          description:
            'Custom multi-location tier tailored to your branch footprint and inspection cadence with unlimited frontline users, automated 48-hour SLA CAPAs, multi-branch rollups, trend detection, surprise audits, global compliance blueprints (HACCP, FDA, EHO, FSSAI), PDF/CSV exports, and RBAC.',
          priceSpecification: {
            '@type': 'UnitPriceSpecification',
            priceType: 'https://schema.org/Subscription',
            unitText: 'Location / Month',
            description:
              'Custom pricing scoped to active locations with unlimited auditors and frontline users.',
          },
          itemOffered: {
            '@type': 'Service',
            name: 'Audiment Multi-Location Operational Accountability Platform',
          },
        },
      ],
    },
    {
      '@type': 'FAQPage',
      '@id': 'https://audiment.in/pricing/#faq',
      isPartOf: {
        '@id': 'https://audiment.in/pricing/#webpage',
      },
      mainEntity: [
        {
          '@type': 'Question',
          name: 'Can I use Audiment for free?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. Audiment Free is completely free forever with no credit card required. It is designed for single-location operations to run proof-based audits, capture photo evidence, and verify standards with up to 3 auditors and 25 audits per month.',
          },
        },
        {
          '@type': 'Question',
          name: 'How is multi-location pricing calculated?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'All multi-location plans are quoted custom based on your active site count and operational setup – without charging extra for every frontline manager or auditor.',
          },
        },
        {
          '@type': 'Question',
          name: 'Does Audiment charge per user or per location?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'We scope custom pricing around your locations rather than penalizing every shift supervisor or store manager login.',
          },
        },
        {
          '@type': 'Question',
          name: 'What happens when our business grows beyond 1 location?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'When you expand to multiple branches, book a quick scoping call for a custom multi-unit quote. Your templates, audit histories, and photo records carry straight over.',
          },
        },
        {
          '@type': 'Question',
          name: 'What is included in "Get a quote"?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'A 15-minute operational walkthrough with our team. We review your location count, team structure, and checklists, then share a tailored quote.',
          },
        },
        {
          '@type': 'Question',
          name: 'Are there integrations or IT setup fees required?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'No. Audiment is a lightweight browser-run standalone tool with zero setup fees and no ERP/POS integration bottleneck. You can export PDF compliance reports anytime.',
          },
        },
        {
          '@type': 'Question',
          name: 'How does Audiment compare to SafetyCulture (iAuditor) cost-wise?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'SafetyCulture typically charges $19 to $29 per user per month, which multiplies quickly when every store manager needs a seat. Audiment quotes custom location-based plans rather than taxing frontline headcount.',
          },
        },
        {
          '@type': 'Question',
          name: 'Can we test multi-location workflows before committing?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. You can start on the 1-location Free plan today or request a scoped multi-branch pilot during your walkthrough.',
          },
        },
      ],
    },
  ],
};

export default function PricingPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pricingStructuredData) }}
      />
      <PricingClient />
    </>
  );
}
