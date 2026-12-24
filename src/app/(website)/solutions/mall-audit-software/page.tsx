import SolutionPageTemplate from '@/components/solutions/SolutionPageTemplate'
import { buildPageMeta } from '@/lib/seo'

export const metadata = buildPageMeta({
  title: 'Mall Audit Software – Shift, Utility & Tenant Checks',
  description: 'Run morning DG and LPG readiness, 2 PM duty manager walks, 9 PM energy shutdowns, and tenant audits in any mobile browser with live photo proof and CAPAs.',
  path: '/solutions/mall-audit-software',
  keywords: [
    'mall audit software',
    'shopping mall audit software',
    'mall inspection software',
    'duty manager checklist app',
    'mall facility management software',
  ],
})

const mallSoftwareSchema = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'Audiment – Mall Audit Software',
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web, iOS, Android (Mobile Browser)',
  url: 'https://audiment.in/solutions/mall-audit-software',
  description:
    'Browser-based audit management platform for shopping malls and commercial retail properties. Standardize morning readiness, duty manager handovers, 9 PM energy shutdowns, food court safety, and outsourced vendor CAPAs with live camera proof and zero per-seat fees on paid plans.',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
    description: 'Free forever for 1 physical location (up to 3 logins, 25 audits/month); custom flat pricing with unlimited users for multi-mall portfolios.',
  },
  provider: { '@id': 'https://audiment.in/#organization' },
}

export default function MallAuditSoftware() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(mallSoftwareSchema) }} />
      <SolutionPageTemplate
        industry="Shopping Malls & Commercial Retail"
        heroH1="Mall Audit Software – Daily Readiness, Shifts & Tenant Proof"
        heroSubheadline="Mall audit software from Audiment replaces paper clipboards and WhatsApp chats across rotating duty managers, basement utility rooms, food courts, and outsourced vendors – with live camera proof, GPS verification, and photo-verified CAPAs."
        painPoints={[
          {
            title: "Lost Defects Across Shift Handovers",
            description: "When seven duty managers rotate across morning readiness, 2 PM floor walks, and 9 PM closings, verbal handovers and WhatsApp threads drop pending issues before the evening crowd arrives."
          },
          {
            title: "Unverified Plant Room & Utility Rounds",
            description: "DG diesel gauges, LPG gas bank pressure checks, fire pumps, and STP/WTP water levels on paper registers can be ticked from the security desk without walking down to the basement."
          },
          {
            title: "Zero Proof From Outsourced Vendors",
            description: "Third-party housekeeping, security, and MEP agencies mark 4 PM anomaly repairs complete in chat without visiting the site – leaving mall heads with no objective SLA data at month-end billing."
          }
        ]}
        features={[
          {
            title: "Unlimited Users for Rotating Shift Pools",
            description: "Paid plans include unlimited users and auditor logins on flat custom pricing – onboard your entire 7-person duty manager pool plus maintenance, housekeeping, and security supervisors without per-seat penalties."
          },
          {
            title: "Live Camera Proof & GPS Check-In",
            description: "Disable gallery uploads so every DG fuel gauge, washroom check, fire exit door, and food court hood inspection uses a fresh photo stamped with time and physical GPS coordinates."
          },
          {
            title: "Critical-Failure Override Scoring",
            description: "Weight questions by Low (1x), Medium (2x), and Critical (5x) severity. Even a 94% morning readiness score automatically flags as critical_fail if a fire exit is locked or an LPG sensor fails."
          }
        ]}
        operationalBottlenecks={[
          "Morning DG diesel, LPG bank, and water tank logs stuck in grease-stained plant room registers.",
          "4 PM anomaly reports pasted into WhatsApp groups with no single owner, deadline, or closure photo.",
          "Missed 9 PM chiller, AHU, and escalator shutdowns inflating monthly electricity and tenant CAM charges.",
          "Food court exhaust hoods, grease traps, and service corridor fire clearances going unverified until an incident."
        ]}
        workflowSteps={[
          { title: "Morning Readiness", description: "Team logs live photos of DG diesel, LPG manifold pressure, fire pumps, and washrooms before opening." },
          { title: "2 PM Duty Manager Walk", description: "Incoming manager reviews open morning tickets and walks every floor and service corridor for anomalies." },
          { title: "4 PM CAPA Dispatch", description: "Failed critical checks auto-assign to maintenance, housekeeping, or security with 48-hour SLA deadlines." },
          { title: "9 PM Closing & Proof", description: "Closing manager verifies HVAC/lighting shutdowns and reviews live after-photos before approving ticket closure." }
        ]}
        sampleChecklist={[
          { area: "Power & Fuel", question: "Does the DG backup diesel tank gauge meet minimum reserve threshold (live photo of meter required)?" },
          { area: "LPG Gas Bank", question: "Are cylinder manifold pressures normal, leak detectors powered, and ground-floor shed ventilation clear per IS 6044?" },
          { area: "Fire & Life Safety", question: "Are all Group F emergency exit doors unlocked from the inside and 2.0m exit corridors free of tenant cartons?" },
          { area: "Vertical Transport", question: "Are escalator comb plates, skirt brushes, and emergency stop switches intact with zero loose panels?" },
          { area: "Food Court Safety", question: "Are kitchen exhaust hood baffle filters degreased, grease traps skimmed, and oil TPM below 25%?" }
        ]}
        faqs={[
          {
            question: "How does Audiment pricing work for a single mall vs. a multi-mall portfolio?",
            answer: "Audiment is free forever for 1 physical location with up to 3 auditor logins and 25 audits per month. Multi-location and full-staff mall deployments use custom flat pricing with unlimited locations, unlimited users, and unlimited monthly audits."
          },
          {
            question: "Can all seven duty managers and outsourced agency supervisors log in?",
            answer: "Yes. On paid plans, there are zero per-seat fees – you can invite every rotating duty manager plus maintenance, housekeeping, and security leads directly through their mobile browser."
          },
          {
            question: "How does Audiment handle basement DG rooms and parking decks with weak signal?",
            answer: "Audiment supports offline draft auto-save in the mobile browser so plant room and basement rounds do not get wiped when cellular bars drop, syncing once connectivity returns."
          },
          {
            question: "Can we audit both common areas and individual food court or retail tenants?",
            answer: "Yes. You can configure common-area shifts alongside dedicated templates for food court kitchens, LPG isolation, retail opening discipline, and store fit-out hot-work permits."
          },
          {
            question: "How does Audiment differ from a CMMS like MaintainX?",
            answer: "A CMMS focuses on spare-parts inventory and asset depreciation. Audiment focuses on proof-based field inspections, anti-tamper live photos, shift handovers, tenant compliance, and photo-verified CAPA closure across teams."
          }
        ]}
        relatedBlogLink="/blog/mall-inspection-checklist"
        breadcrumbLabel="Mall Audit Software"
        canonicalPath="/solutions/mall-audit-software"
        relatedBlogTitle="Mall Inspection Checklist: Readiness, Shift & Closing Audits"
        relatedIndustryLinks={[
          { title: "Facility Audit Software", href: "/facility-audit-software" },
          { title: "Retail Audit Software", href: "/solutions/retail-audit-software" },
          { title: "Housekeeping Software", href: "/housekeeping-software" }
        ]}
        crossLinks={[
          { tag: "Checklist", title: "Mall Inspection Checklist", href: "/blog/mall-inspection-checklist", description: "Complete morning readiness, 2 PM walk, and 9 PM closing audit guide." },
          { tag: "Shift Ops", title: "Mall Duty Manager Checklist", href: "/blog/mall-duty-manager-checklist", description: "Run 7-person rotations and hold outsourced IFM vendors to SLAs." },
          { tag: "Tenants", title: "Mall Food Court Audit", href: "/blog/mall-food-court-audit", description: "Kitchen hood fire risks, IS 6044 LPG banks, and NBC corridor rules." },
          { tag: "Compare", title: "Shopping Mall Audit Software Guide", href: "/blog/shopping-mall-audit-software", description: "How Audiment compares to per-seat apps and CMMS platforms." },
          { tag: "Platform", title: "Corrective Actions (CAPA)", href: "/platform/corrective-actions", description: "Auto-assign 4 PM anomalies with 48-hour SLAs and after-photo proof." },
          { tag: "Platform", title: "Proof-Based Audits", href: "/platform/proof-based-audits", description: "Live camera locks and GPS checks that stop gallery photo recycling." }
        ]}
      />
    </>
  )
}
