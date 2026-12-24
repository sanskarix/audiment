import UseCaseTemplate from '@/components/use-cases/UseCaseTemplate'
import { buildPageMeta } from '@/lib/seo'

export const metadata = buildPageMeta({
  title: 'Audit Compliance Software – Global Field Proof',
  description: 'Run consistent brand, hygiene, and safety audits in any browser with audit compliance software built for live camera proof, GPS verification, and CAPAs.',
  path: '/audit-compliance-software',
  keywords: [
    'audit compliance software',
    'compliance audit software',
    'multi-location compliance platform',
    'operational compliance tracking',
    'audit trail software',
  ],
})

export default function AuditComplianceSoftware() {
  return (
    <UseCaseTemplate
      path="/audit-compliance-software"
      title="Audit Compliance Software"
      heroH1="Audit Compliance Software – Continuous Proof Across Every Location"
      heroSubheadline="Audit compliance software from Audiment helps multi-unit brands prove daily HACCP, safety, and brand standards in any mobile browser using live camera capture, GPS checks, and 48-hour corrective actions."
      primaryKeyword="audit compliance software"
      operationalScenario={{
        title: "Moving from pre-inspection fire drills to continuous readiness",
        before: "Corporate receives notice of a health or brand inspection. Managers spend three days backdating temperature binders and scrubbing WhatsApp threads, yet regional directors have zero real-time visibility into whether checks occurred yesterday.",
        after: "Shift leads run daily browser checklists locked to live camera captures and GPS coordinates. Failed standards spawn automatic 48-hour corrective tickets, giving quality teams timestamped, PDF-ready compliance trails year-round."
      }}
      features={[
        {
          title: "Global Standard & Custom Blueprints",
          description: "Deploy standardized checklists for Codex HACCP, FDA FSMA, UK EHO, Ecosure/Steritech internal prep, ISO 9001 floor checks, or custom brand SOPs in seconds – zero version drift."
        },
        {
          title: "Hardware-Level Anti-Cheat Guardrails",
          description: "Disable camera-roll gallery uploads on critical safety items and capture high-accuracy browser GPS plus server timestamps at submission to prevent couch auditing."
        },
        {
          title: "One-Click Defensible Audit Trails",
          description: "Every submitted check permanently records auditor identity, timestamps, photos, scores, and closed-loop CAPA resolution photos ready for immediate PDF export."
        }
      ]}
      benefits={[
        {
          title: "Standalone Browser Deployment",
          description: "No IT backlog, App Store approvals, MDM provisioning, or complex ERP integrations. Open on any connected phone browser and go live in minutes."
        },
        {
          title: "Critical-Failure Severity Gating",
          description: "Weight questions Low (1x), Medium (2x), or Critical (5x) so serious hygiene or safety breaches automatically flag the entire site regardless of cosmetic scores."
        },
        {
          title: "Early Warning Trend Detection",
          description: "Spot slipping units automatically when any location posts three consecutive low scores, allowing coaching well before external citations hit."
        }
      ]}
      faqs={[
        {
          question: "How is Audiment priced for multi-site teams?",
          answer:
            "Audiment offers 1-location starter access for evaluation and custom quotes tailored to your active branch footprint – without per-seat pricing penalties."
        },
        {
          question: "Which regulatory frameworks can we standardize on Audiment?",
          answer:
            "Teams run workflows aligned to HACCP, FDA FSMA, OSHA floor checks, UK FSA/EHO, 5S manufacturing standards, NABH/JCI clinical hygiene, and regional FSSAI codes."
        },
        {
          question: "Does Audiment require an internet connection on-site?",
          answer:
            "Yes. Auditing requires active Wi-Fi or mobile data so live photos, server timestamps, and GPS coordinates verify in real time. Offline sync is not currently supported."
        },
        {
          question: "Do we need IT integrations before launching?",
          answer:
            "No. Audiment is a lightweight standalone browser tool with zero POS or ERP integrations required – built to complement your stack alongside one-click PDF exports."
        },
        {
          question: "Does using Audiment replace legal or regulatory certification?",
          answer:
            "No. Software provides verifiable documentation, scheduled checks, and CAPA enforcement; meeting external regulations always depends on physical on-site adherence."
        }
      ]}
    />
  )
}
