import SolutionPageTemplate from '@/components/solutions/SolutionPageTemplate'
import { buildPageMeta } from '@/lib/seo'

export const metadata = buildPageMeta({
  title: 'Quality Audit Software – Defect Proof & 48h CAPAs',
  description: 'Run standardized QA inspections in any browser with quality audit software enforcing live photo proof, weighted scoring, and 48h CAPAs.',
  path: '/quality-audit-software',
  keywords: [
    'quality audit software',
    'quality auditing software',
    'quality inspection software',
    'multi-site quality assurance tool',
    'non conformance tracking',
  ],
})

export default function QualityAuditSoftwarePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: 'Audiment – Quality Audit Software',
            applicationCategory: 'BusinessApplication',
            operatingSystem: 'Web, iOS, Android (Mobile Browser)',
            url: 'https://audiment.in/quality-audit-software',
            description:
              'Browser-run quality inspection platform for multi-site operations. Standardize weighted QA scoring, require live defect photo proof, and resolve non-conformances within 48 hours.',
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
              description: '1-site starter access available; multi-location quality teams use custom quotes.',
            },
            provider: { '@id': 'https://audiment.in/#organization' },
          }),
        }}
      />
      <SolutionPageTemplate
        industry="Quality Assurance"
        heroH1="Quality Audit Software – Weighted Scoring & Defect Closure"
        heroSubheadline="Quality audit software from Audiment replaces inconsistent spreadsheets across plants, commissaries, and stores with browser-based checks, live photo defect capture, weighted critical overrides, and 48-hour CAPAs."
        breadcrumbLabel="Quality Audit Software"
        canonicalPath="/quality-audit-software"
        painPoints={[
          {
            title: 'Cosmetic Passes Hiding Critical Defects',
            description:
              'Flat percentage scoring lets a branch score 92% overall even while failing a severe product safety, calibration, or contamination standard.',
          },
          {
            title: 'Vague Non-Conformance Logs With Zero Visual Proof',
            description:
              'Text-only defect descriptions create endless back-and-forth between quality teams and site managers over what actually looked wrong on the line.',
          },
          {
            title: 'Slow Defect Closure & Repeat Audit Findings',
            description:
              'When failed QA checks stay in static spreadsheets, managers close tickets verbally without uploading proof – causing the exact same error next month.',
          },
        ]}
        features={[
          {
            title: 'Weighted Critical-Failure Gating',
            description:
              'Score questions Low (1x), Medium (2x), or Critical (5x). Any severe defect triggers a Critical Failure status and auto-creates a remediation workflow.',
          },
          {
            title: 'Live Camera Defect Documentation',
            description:
              'Capture live photos of gauges, packaging seals, and line setups directly in the mobile browser – blocking old gallery images and stamping server time + GPS.',
          },
          {
            title: 'Closed-Loop CAPA & 3-Audit Drift Alerts',
            description:
              'Enforce 48-hour resolution deadlines requiring repair photo verification while alerting QA leadership when any site slips across three consecutive audits.',
          },
        ]}
        operationalBottlenecks={[
          'Flat scorecards masking severe product-quality breaches.',
          'Repeated non-conformances closed verbally without resolution evidence.',
          'Inconsistent QA evaluation criteria between regional inspectors.',
          'Slow manual compilation of audit reports before management reviews.',
        ]}
        workflowSteps={[
          { title: 'QA Checkpoint Inspected', description: 'Line lead or auditor scores tolerance, cleanliness, or packaging standards in browser.' },
          { title: 'Critical Failure Triggered', description: 'Below-threshold item overrides score and mandates a live defect photo.' },
          { title: 'CAPA Ticket Routed', description: 'Site manager receives a 48-hour remediation deadline with 6-hour reminders.' },
          { title: 'Verified Closure', description: 'Quality team verifies live resolution photo and archives PDF audit trail.' },
        ]}
        sampleChecklist={[
          { area: 'Process Tolerances', question: 'Do batch measurements, fill weights, and seal temperatures sit within published QA limits (attach live photo of readout)?' },
          { area: 'Sanitation & Cross-Contamination', question: 'Are changeover cleaning steps and tool color-coding strictly followed between production runs?' },
          { area: 'Packaging & Labeling Accuracy', question: 'Are lot codes, expiry dates, and allergen labels legible and verified against current packaging specs?' },
          { area: 'Calibration & Equipment Readiness', question: 'Are scales, thermometers, and inspection sensors calibrated within interval tolerances?' },
        ]}
        faqs={[
          {
            question: 'How does Audiment handle critical vs minor QA failures?',
            answer:
              'Questions carry Low (1x), Medium (2x), or Critical (5x) weights. Any Critical item failing threshold overrides the overall percentage grade and creates a mandatory 48-hour CAPA task.',
          },
          {
            question: 'Does it require downloading a heavy app onto floor tablets?',
            answer:
              'No. Audiment is a lightweight browser-run tool working over active Wi-Fi or mobile data with zero native installation required.',
          },
          {
            question: 'Can we export formatted QA documentation for external audits?',
            answer:
              'Yes. Generate PDF reports containing all item ratings, live defect images, GPS checks, timestamps, and closed-loop fix proof.',
          },
          {
            question: 'How are multi-facility licenses priced?',
            answer:
              'Starter access covers 1 location for testing; multi-site operations use custom quotes tailored to active sites rather than per-user fees.',
          },
        ]}
        relatedBlogLink="/blog/quality-audit-best-practices-methods-common-challenges"
        relatedBlogTitle="Quality Audit Best Practices & Methods"
        relatedIndustryLinks={[
          { title: 'Manufacturing Audit Software', href: '/solutions/manufacturing-audit-software' },
          { title: 'Food Safety Audit Software', href: '/solutions/food-safety-audit-software' },
        ]}
      />
    </>
  )
}
