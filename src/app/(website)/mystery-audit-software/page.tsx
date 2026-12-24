import UseCaseTemplate from '@/components/use-cases/UseCaseTemplate'
import { buildPageMeta } from '@/lib/seo'

export const metadata = buildPageMeta({
  title: 'Mystery Audit Software – Live Camera & Hidden Checks',
  description: 'Run unannounced mystery audits in any mobile browser with mystery audit software featuring hidden schedules, live camera proof, and GPS stamps.',
  path: '/mystery-audit-software',
  keywords: [
    'mystery audit software',
    'mystery shopping app',
    'hotel mystery audits',
    'surprise branch audit software',
    'unannounced audit tool',
  ],
})

export default function MysteryAuditSoftwarePage() {
  return (
    <UseCaseTemplate
      path="/mystery-audit-software"
      title="Mystery Audit Software"
      heroH1="Mystery Audit Software – Verify Real Standards Without Warning"
      heroSubheadline="Mystery audit software from Audiment hides unannounced checks from branch managers until arrival, verifying evaluator presence with GPS coordinates, live camera proof, and automated 48-hour follow-up tasks."
      primaryKeyword="mystery audit software"
      operationalScenario={{
        title: "Eliminating rehearsed store visits and unverifiable evaluator claims",
        before: "When brand inspections are scheduled on shared calendars, locations scramble to stage displays only for inspection day. Meanwhile, third-party evaluators email unorganized spreadsheets with reused photos and disputed timestamps.",
        after: "Operations triggers Surprise Audits inside Audiment with time-boxed submission windows. Branch calendars stay blind until execution begins, evaluators capture live on-site photos over mobile data, and failures turn straight into 48-hour CAPAs."
      }}
      features={[
        {
          title: "Surprise Mode (Hidden From Branch Views)",
          description: "Dispatch unannounced inspections that stay invisible on local store dashboards until an auditor begins the check on-site."
        },
        {
          title: "GPS Presence & Live Camera Verification",
          description: "Confirm evaluators physically entered the property using browser GPS at submission and restrict gallery photo uploads."
        },
        {
          title: "Custom Scoring & Instant Branch Routing",
          description: "Convert failed mystery standards automatically into owned 48-hour remediation tasks so findings drive real fixes rather than sitting in agency PDFs."
        }
      ]}
      benefits={[
        {
          title: "Restricted Accounts for External Evaluators",
          description: "Invite third-party mystery evaluators directly via browser link with scoped auditor permissions, with no App Store installs or MDM setup needed."
        },
        {
          title: "Hospitality, QSR & Retail Ready",
          description: "Evaluate hotel arrival, front-of-house hospitality, cleanliness, pricing signage, and dining standards against unified weighted scorecards."
        },
        {
          title: "Custom Quote Flexibility",
          description: "Start free on 1 location or request custom multi-unit pricing without paying per-seat fees for seasonal or third-party evaluators."
        }
      ]}
      faqs={[
        {
          question: "How do surprise inspections stay hidden from store managers?",
          answer:
            "Schedules flagged as Surprise Audits are suppressed from location-manager calendars and notifications until the evaluator actually launches the audit."
        },
        {
          question: "Do external mystery evaluators have to download a dedicated app?",
          answer:
            "No. Audiment is 100% browser-run – evaluators log in via any phone browser over mobile data or Wi-Fi and capture live proof seamlessly."
        },
        {
          question: "How do you prove an evaluator actually visited the store or hotel?",
          answer:
            "Audiment checks high-accuracy browser GPS coordinates at final submission and records server timestamps alongside live camera evidence."
        },
        {
          question: "Can we restrict what third-party evaluators see?",
          answer:
            "Yes. The Auditor role sees only their assigned inspections, keeping network-wide analytics and internal dashboards hidden."
        },
        {
          question: "Does it support PDF scorecards for leadership?",
          answer:
            "Yes. Export formatted PDF reports with weighted scores, photos, timestamps, and follow-up actions in one click."
        }
      ]}
    />
  )
}
