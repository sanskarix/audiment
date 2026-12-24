import SolutionPageTemplate from '@/components/solutions/SolutionPageTemplate'
import { buildPageMeta } from '@/lib/seo'

export const metadata = buildPageMeta({
  title: 'Housekeeping Software – Hotel & Cleaning Photo Proof',
  description: 'Inspect guest rooms, corridors, and commercial cleaning SLAs in any browser with housekeeping software built for live photo proof and CAPAs.',
  path: '/housekeeping-software',
  keywords: [
    'housekeeping software',
    'housekeeping software for hotels',
    'housekeeping app',
    'janitorial inspection software',
    'cleaning inspection software',
  ],
})

export default function HousekeepingSoftwarePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: 'Audiment – Housekeeping Software',
            applicationCategory: 'BusinessApplication',
            operatingSystem: 'Web, iOS, Android (Mobile Browser)',
            url: 'https://audiment.in/housekeeping-software',
            description:
              'Lightweight browser-based inspection software for hotel housekeeping, serviced apartments, and commercial cleaning teams. Enforce live photo room checks and auto-route engineering fixes.',
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
              description: '1-property starter access available; hotel groups & cleaning contractors use custom quotes.',
            },
            provider: { '@id': 'https://audiment.in/#organization' },
          }),
        }}
      />
      <SolutionPageTemplate
        industry="Housekeeping & Cleaning"
        heroH1="Housekeeping Software – Photo-Verified Rooms & Cleaning SLAs"
        heroSubheadline="Housekeeping software from Audiment runs directly in any supervisor's phone browser – verifying room turnovers, public-area cleanliness, and custodial standards with live photo proof and automatic engineering repair tickets."
        breadcrumbLabel="Housekeeping Software"
        canonicalPath="/housekeeping-software"
        painPoints={[
          {
            title: 'Guest Complaints From Rushed Room Turnovers',
            description:
              'When supervisors sign paper checklists during peak check-in windows, hair, dust, streaked mirrors, and missing amenities slip straight past inspection into OTA reviews.',
          },
          {
            title: 'Slow Handoff Between Housekeeping & Engineering',
            description:
              'Spotting a dripping faucet, scuffed wall, or AC fault in Room 402 gets lost in shift chats – leaving rooms out of inventory or embarrassing arriving guests.',
          },
          {
            title: 'Uneven Custodial Quality Across Properties or Contracts',
            description:
              'Without live timestamped visual checks, hospitality directors and facility contractors cannot benchmark true cleanliness standards site by site.',
          },
        ]}
        features={[
          {
            title: 'Mobile-Browser Room & Area Checklists',
            description:
              'Open room turnover, deep-clean, or public-area templates in seconds on any smartphone browser – no App Store passwords or training manuals needed.',
          },
          {
            title: 'Live Photo Verification Before Sign-Off',
            description:
              'Mandate live camera captures on bathroom vanity finishes, linen alignment, and sanitized touchpoints while blocking recycled camera-roll uploads.',
          },
          {
            title: 'Instant Remediation Tickets With Repair Photos',
            description:
              'Failed room or facility checkpoints auto-spawn 48-hour SLA tasks requiring maintenance completion notes and a fresh repair photo before closing.',
          },
        ]}
        operationalBottlenecks={[
          'Paper room-inspection clipboards checked blindly during check-in rush.',
          'Maintenance defects spotted by room attendants never reaching engineering logs.',
          'Zero photographic trail when clients or OTAs dispute cleanliness claims.',
          'No cross-property comparison across housekeeping supervisors or shifts.',
        ]}
        workflowSteps={[
          { title: 'Supervisor Walks Room / Zone', description: 'Opens standardized turnover checklist in phone browser over property Wi-Fi.' },
          { title: 'Live Photo Proof Captured', description: 'Captures live photos of key cleanliness standards or spots a plumbing defect.' },
          { title: 'Fix Ticket Routed Automatically', description: 'Failed item spawns an owned remediation task with SLA deadline.' },
          { title: 'Guest-Ready Sign-Off', description: 'Repair proof photo submitted; portfolio dashboard updates room readiness.' },
        ]}
        sampleChecklist={[
          { area: 'Guest Bathroom', question: 'Are shower glass, chrome fixtures, mirrors, and vanity grout spotless, dry, and free of stray hairs?' },
          { area: 'Bed & Linens', question: 'Are linens crisp, stain-free, tautly fitted, and pillows positioned to exact brand presentation standards?' },
          { area: 'High-Touch Disinfection', question: 'Are light switches, TV remotes, thermostats, and door handles sanitized and undamaged?' },
          { area: 'Public Corridors & Lobbies', question: 'Are carpets vacuumed, glass doors smear-free, and linen closets shut and locked?' },
        ]}
        faqs={[
          {
            question: 'Do housekeeping supervisors need to download an app on personal phones?',
            answer:
              'No. Audiment is completely browser-run – supervisors open a direct link on any phone browser over property Wi-Fi or mobile data with zero downloads.',
          },
          {
            question: 'Can we separate daily room turnover checks from monthly deep-clean audits?',
            answer:
              'Yes. Publish distinct templates for daily room checks, weekly public-area sanitation, and seasonal deep cleans under one unified property console.',
          },
          {
            question: 'How does pricing scale for multiple hotels or commercial contracts?',
            answer:
              'Test starter access free on 1 property, then move to a custom quote aligned to active locations rather than paying per-attendant seats.',
          },
          {
            question: 'Does Audiment require PMS integration to run inspections?',
            answer:
              'No PMS or ERP integration is needed – Audiment runs standalone in minutes and exports clean PDF inspection reports.',
          },
        ]}
        relatedBlogLink="/blog/hotel-operations-audit-checklist"
        relatedBlogTitle="Hotel Operations Audit Checklist"
        relatedIndustryLinks={[
          { title: 'Hotel Audit Software', href: '/solutions/hotel-audit-software' },
          { title: 'Facility Audit Software', href: '/facility-audit-software' },
        ]}
      />
    </>
  )
}
