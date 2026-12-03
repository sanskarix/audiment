import UseCaseTemplate from '@/components/use-cases/UseCaseTemplate'
import { buildPageMeta } from '@/lib/seo'

export const metadata = buildPageMeta({
  title: 'Audit Scheduling Software — Recurring & Surprise Checks',
  description: 'Automate recurring inspections and surprise sweeps with browser-run audit scheduling software enforcing active windows, GPS, and 48h CAPAs.',
  path: '/audit-scheduling-software',
  keywords: [
    'audit scheduling software',
    'audit calendar software',
    'surprise audit software',
    'recurring inspection scheduler',
    'multi-location audit schedule',
  ],
})

export default function AuditSchedulingSoftwarePage() {
  return (
    <UseCaseTemplate
      path="/audit-scheduling-software"
      title="Audit Scheduling Software"
      heroH1="Audit Scheduling Software – Lock Windows & Catch Real Conditions"
      heroSubheadline="Audit scheduling software from Audiment automates recurring branch checks, surprise inspections, and urgent compliance sweeps in any browser, preventing pre-filled forms with time locks and GPS verification."
      primaryKeyword="audit scheduling software"
      operationalScenario={{
        title: "Stopping early form pre-filling and rehearsed inspection days",
        before: "Field inspectors open Friday's checklist on Wednesday afternoon from their desk, pre-check compliant answers, or tip off general managers days ahead so problems get temporarily hidden before arrival.",
        after: "Audiment's Audit Lock Guard blocks checklists until their exact scheduled active window opens, while Surprise Mode hides assignments from store calendars so teams capture everyday operating standards inside the branch."
      }}
      features={[
        {
          title: "Automated Recurring Cadences",
          description: "Schedule daily shift openings, weekly safety walks, or monthly brand reviews automatically per location node with no manual calendar spreadsheets."
        },
        {
          title: "Time-Lock Guard & Surprise Audits",
          description: "Restrict inspections strictly to assigned execution hours and dispatch hidden surprise visits that reveal everyday floor reality."
        },
        {
          title: "Same-Day Unannounced Inspection Sweeps",
          description: "Trigger urgent time-boxed inspections across selected branches for hygiene reviews or operational checks with live completion tracking."
        }
      ]}
      benefits={[
        {
          title: "Automated Missed-Audit Escalation",
          description: "Background monitoring tracks overdue schedules across regions so missed mandatory checks never quietly slip past head office."
        },
        {
          title: "Browser-First Execution Anywhere",
          description: "Scheduled notifications open straight in any mobile browser over Wi-Fi or mobile data with live photo proof and GPS gating."
        },
        {
          title: "Unified Compliance Calendar",
          description: "Operations directors see scheduled, completed, missed, and overdue inspections across 5 to 500+ units in one consolidated timeline."
        }
      ]}
      faqs={[
        {
          question: "How does Audit Lock Guard prevent premature submissions?",
          answer:
            "Auditors cannot open or answer locked schedules before the configured start time, preventing forms from being pre-filled days ahead from a desk."
        },
        {
          question: "Can branch managers see upcoming surprise visits?",
          answer:
            "No. Unannounced surprise inspections remain hidden from store manager views until on-site execution starts."
        },
        {
          question: "Do inspectors need a mobile app for scheduled checks?",
          answer:
            "No. Assigned schedules open in any mobile web browser over an active internet connection with live camera proof and GPS validation."
        },
        {
          question: "What happens if a scheduled check is missed?",
          answer:
            "Missed checks appear immediately as overdue on regional and admin dashboards so leaders can intervene without waiting for end-of-month spreadsheets."
        },
        {
          question: "How is multi-branch scheduling priced?",
          answer:
            "1-location starter access is available for testing, and multi-site rollouts use custom quotes scoped to active locations."
        }
      ]}
    />
  )
}
