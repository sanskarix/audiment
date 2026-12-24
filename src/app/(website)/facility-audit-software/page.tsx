import SolutionPageTemplate from '@/components/solutions/SolutionPageTemplate'
import { buildPageMeta } from '@/lib/seo'

export const metadata = buildPageMeta({
  title: 'Facility Audit Software – Live Proof & Maintenance CAPAs',
  description: 'Standardize facility inspections in any browser with facility audit software built for live photo proof, GPS presence, and 48-hour maintenance CAPAs.',
  path: '/facility-audit-software',
  keywords: [
    'facility audit software',
    'facilities audit software',
    'site audit software',
    'commercial facility inspection software',
    'building audit software',
  ],
})

export default function FacilityAuditSoftwarePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: 'Audiment – Facility Audit Software',
            applicationCategory: 'BusinessApplication',
            operatingSystem: 'Web, iOS, Android (Mobile Browser)',
            url: 'https://audiment.in/facility-audit-software',
            description:
              'Lightweight browser-based operational inspection software for commercial facilities, offices, fitness clubs, warehouses, and managed properties. Enforce live camera proof, GPS verification, and 48-hour remediation CAPAs.',
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
              description: '1-site starter access available; multi-site facility teams use custom quotes.',
            },
            provider: { '@id': 'https://audiment.in/#organization' },
          }),
        }}
      />
      <SolutionPageTemplate
        industry="Facilities"
        heroH1="Facility Audit Software – Verify Site Upkeep & Safety Live"
        heroSubheadline="Facility audit software from Audiment lets site supervisors and contractors verify restrooms, HVAC rooms, egress safety, and custodial SLAs in any mobile browser – backed by live camera proof, GPS verification, and 48-hour CAPAs."
        breadcrumbLabel="Facility Audit Software"
        canonicalPath="/facility-audit-software"
        painPoints={[
          {
            title: 'Contractor Walk-Throughs Signed Off Without Real Visits',
            description:
              'When outsourced janitorial or maintenance vendors log paper checklists from memory, broken fixtures, dirty lobbies, and blocked fire corridors remain invisible until tenants file complaints.',
          },
          {
            title: 'Maintenance Tickets Buried Across Emails & Group Chats',
            description:
              'A leaking pipe or failed emergency exit sign spotted on a weekly tour sits buried inside WhatsApp screenshots with zero ownership, deadline timer, or proof of repair.',
          },
          {
            title: 'No Portfolio Benchmark Across Commercial Sites',
            description:
              'Regional property leads cannot easily compare cleanliness, life-safety scores, and contractor SLA closure velocity across buildings from a single live scorecard.',
          },
        ]}
        features={[
          {
            title: 'GPS & Live Camera Verification On-Site',
            description:
              'Confirm inspectors physically walked the building using browser geolocation at submission while blocking saved gallery photos on critical safety and cleanliness checkpoints.',
          },
          {
            title: 'Automated Maintenance CAPA Routing',
            description:
              'Failed building items instantly create owned corrective tasks assigned to site managers with enforceable 48-hour SLAs and mandatory resolution photos.',
          },
          {
            title: 'Central Building Scorecards & Drift Alerts',
            description:
              'Track compliance trends across every office park, gym, clinic, or warehouse in one console – flagging repeat failures after three consecutive low scores.',
          },
        ]}
        operationalBottlenecks={[
          'Vendor walk-through logs signed off from off-site offices without physical checks.',
          'HVAC, fire extinguisher, and restroom issues forgotten between monthly inspections.',
          'Recycled inspection photos sent across unindexed chat threads.',
          'Regional managers spending hours compiling PDF site summaries manually.',
        ]}
        workflowSteps={[
          { title: 'Walk-Through Scheduled', description: 'Site supervisor opens the recurring checklist directly in their phone browser.' },
          { title: 'Defect Captured Live', description: 'Blocked fire exit or failed lighting is photographed live via the camera viewfinder.' },
          { title: 'CAPA Assigned (48h SLA)', description: 'Audiment generates an owned ticket with automated deadline countdowns.' },
          { title: 'Proof-Backed Closure', description: 'Site lead uploads a fresh live repair photo before the issue closes.' },
        ]}
        sampleChecklist={[
          { area: 'Life Safety & Egress', question: 'Are emergency exits unlocked, illuminated, and clear of boxes or storage within a 36-inch perimeter?' },
          { area: 'Fire & Electrical Rooms', question: 'Are fire extinguishers inspected within the past 12 months with electrical panel clearances unobstructed?' },
          { area: 'Restrooms & Custodial SLA', question: 'Are restrooms stocked, sanitized, dry, and free from odor with odor-control logs up to date?' },
          { area: 'Mechanical & HVAC Spaces', question: 'Are HVAC filters, drainage pans, and mechanical rooms free from leaks, clutter, or safety hazards?' },
        ]}
        faqs={[
          {
            question: 'Do building inspectors or contractors need to install a native app?',
            answer:
              'No. Audiment is a lightweight browser-run tool – inspectors open any link over active building Wi-Fi or cellular data with zero App Store installs.',
          },
          {
            question: 'How does pricing work across multiple managed properties?',
            answer:
              'Audiment offers 1-site starter access for testing and custom multi-site quotes tailored to your active portfolio rather than per-user seat fees.',
          },
          {
            question: 'Does Audiment integrate with CMMS or ERP suites?',
            answer:
              'No third-party integrations are required or included today – Audiment runs standalone in minutes and exports clean PDF site compliance reports anytime.',
          },
          {
            question: 'Does it work offline inside deep concrete sub-basements without signal?',
            answer:
              'No. Active Wi-Fi or mobile data connectivity is required to capture live photos, record GPS presence, and submit inspections cleanly.',
          },
        ]}
        relatedBlogLink="/blog/best-commercial-facility-inspection-software"
        relatedBlogTitle="Commercial Facility Inspection Software Guide"
        relatedIndustryLinks={[
          { title: 'Hotel Audit Software', href: '/solutions/hotel-audit-software' },
          { title: 'Retail Audit Software', href: '/solutions/retail-audit-software' },
        ]}
      />
    </>
  )
}
