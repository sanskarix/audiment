import UseCaseTemplate from '@/components/use-cases/UseCaseTemplate'
import { buildPageMeta } from '@/lib/seo'

export const metadata = buildPageMeta({
  title: 'Corrective Action Software – 48-Hour SLAs & Proof',
  description: 'Resolve non-conformances faster with corrective action software: auto-assigned branch tasks, 48-hour SLA countdowns, and mandatory live photo closure.',
  path: '/corrective-action-software',
  keywords: [
    'corrective action software',
    'non conformance management software',
    'CAPA tracking software',
    'corrective action tracking',
    'audit CAPA management',
  ],
})

export default function CorrectiveActionSoftware() {
  return (
    <UseCaseTemplate
      path="/corrective-action-software"
      title="Corrective Action Software"
      heroH1="Corrective Action Software – Close Every Audit Failure With Proof"
      heroSubheadline="Corrective action software from Audiment turns failed audit checks directly into owned branch tasks with 48-hour SLA deadlines and live photo proof of resolution – running in any mobile browser with zero app installs."
      primaryKeyword="corrective action software"
      operationalScenario={{
        title: "The difference between logging a finding and verifying the fix",
        before: "An area manager flags a blocked fire exit or warm reach-in fridge during a visit. They note it on a spreadsheet and tell the store manager to fix it. Next month, the issue is still open – creating safety, hygiene, and brand liability across 30 days.",
        after: "Audiment logs the failure on the spot and auto-assigns a remediation ticket to that store manager with a 24- or 48-hour deadline. If it remains open, leadership gets an automated escalation alert – and the ticket stays locked until live photo proof confirms the fix."
      }}
      features={[
        {
          title: "SLA-Driven Non-Conformance Tasks",
          description: "Whenever a critical audit item fails, the platform immediately assigns a resolution task to the site manager with an enforceable 48-hour countdown clock and automated 6-hour deadline reminders."
        },
        {
          title: "Mandatory Live Photo Closure",
          description: "Managers cannot simply tap 'Done' from home. Closing critical issues requires taking a live camera photo of the repaired equipment or cleaned station – blocking old gallery uploads."
        },
        {
          title: "Executive Escalation & Drift Signals",
          description: "Monitor mean time to resolution across regions and spot recurring location failures before minor non-conformances compound into customer complaints or failed third-party inspections."
        }
      ]}
      benefits={[
        {
          title: "End WhatsApp & Email Follow-Up Silos",
          description: "Replace scattered group-chat reminders and forgotten sticky notes with one auditable remediation ledger from initial failure detection through head-office sign-off."
        },
        {
          title: "Benchmark Branch Closure Speed",
          description: "See which managers resolve issues within hours and which locations let critical violations sit overdue – giving regional directors actionable accountability data."
        },
        {
          title: "Defensible Compliance Records",
          description: "Export complete PDF inspection trails showing both the original timestamped failure photo and the resolved verification image – ready for internal quality teams or regulators worldwide."
        }
      ]}
      faqs={[
        {
          question: "How does Audiment pricing work for multi-unit CAPA tracking?",
          answer:
            "Audiment provides 1-location starter access for evaluation and custom quotes scoped to your active branch count – with zero per-seat penalties or integration fees."
        },
        {
          question: "Can a task be assigned outside a single shift supervisor?",
          answer: "Critical non-conformances automatically assign to the designated location manager with SLA alerts escalating to regional administrators as deadlines approach."
        },
        {
          question: "Do branch managers need to download a native app to close tasks?",
          answer: "No. Audiment is a lightweight browser-run tool – managers open their browser over Wi-Fi or mobile data, capture the repair photo live, and submit closure."
        },
        {
          question: "Can we require live photo proof on every critical failure?",
          answer: "Yes. Photo proof rules and severity weights (Low, Medium, Critical) are configured directly per checklist item so critical hazards always enforce visual verification."
        },
        {
          question: "How are recurring site failures surfaced?",
          answer: "Audiment tracks score trends across consecutive audits at each branch and alerts headquarters when a location drops below threshold three times in a row."
        }
      ]}
    />
  )
}
