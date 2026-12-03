import UseCaseTemplate from '@/components/use-cases/UseCaseTemplate'
import { buildPageMeta } from '@/lib/seo'

export const metadata = buildPageMeta({
  title: 'Audit Checklist Software — Mobile Browser Proof & CAPA',
  description: 'Replace paper checklists with audit checklist software built for mobile browsers: live photo proof blocking gallery uploads, GPS checks, and 48h SLAs.',
  path: '/use-cases/audit-checklist-software',
})

export default function AuditChecklistSoftware() {
  return (
    <UseCaseTemplate
      path="/use-cases/audit-checklist-software"
      title="Audit Checklist Software"
      heroH1="Audit Checklist Software – Verified Execution at Every Location"
      heroSubheadline="Audit checklist software from Audiment runs lightweight in any smartphone browser so multi-site teams capture live camera proof, confirm GPS presence, and auto-assign 48-hour corrective actions without app downloads."
      primaryKeyword="audit checklist software"
      operationalScenario={{
        title: "The gap between a checked box and a verified standard",
        before: "Your opening checklist has 25 items. The kitchen manager checks all 25 in 3 minutes – without leaving the back office. The paper says 'pass'. The walk-in freezer has been at -12°C instead of -18°C for a week. You only find out when thousands of dollars of inventory spoils.",
        after: "The exact same checklist now requires a live photo of the freezer thermometer. The manager cannot submit the audit without it. When the photo shows -12°C, a corrective action is auto-created with a 24-hour SLA. You see the issue the same morning – not when it becomes a write-off."
      }}
      features={[
        {
          title: "Severity-Weighted Question Scoring",
          description: "Configure Low (1x), Medium (2x), and Critical (5x) weights directly in your Master Blueprint. If a freezer fails a Critical temperature check or scores below threshold, Audiment overrides the score as a Critical Failure and spawns a 48-hour CAPA task automatically."
        },
        {
          title: "Evidence-Mandatory Questions",
          description: "Mark high-risk items as photo-required. The audit cannot be submitted without a live, timestamped photo proving the physical state of that specific checkpoint. Gallery uploads are disabled, so you know the photo wasn't taken three days ago."
        },
        {
          title: "Server-Verified Timestamps",
          description: "Every interaction is logged against server time and GPS coordinates, creating a reliable accountability trail. This shows exactly when and where each check was performed, preventing managers from rushing through checklists at the end of their shift."
        }
      ]}
      benefits={[
        {
          title: "Actionable Data, Not Dead Forms",
          description: "Paper checklists go into a cabinet and stay there, offering no operational value. Digital checklists feed live dashboards showing you exactly where the same failures keep recurring across different shifts or locations, turning compliance into an active management tool."
        },
        {
          title: "Instant Root-Cause Identification",
          description: "Stop guessing why customer complaints rise on weekends or why a specific branch struggles with hygiene. Cross-reference shift audit scores with performance data to see the pattern immediately and deploy targeted retraining where it's actually needed."
        },
        {
          title: "Frictionless Staff Adoption",
          description: "Front-line employees don't need extensive training sessions. The mobile interface guides them step-by-step through the exact operational standard required for their specific role. They tap pass or fail, take a photo, and move on."
        }
      ]}
      faqs={[
          {
            question: "What is Audiment's pricing structure?",
            answer:
              "Audiment provides 1-location starter access for evaluation and custom multi-unit quotes scoped to your active branch count—with zero per-user licensing fees."
          },
        {
          question: "How do we import our existing Excel sheets or PDFs?",
          answer: "Our onboarding team routinely digitizes legacy spreadsheets and paper checklists into smart Audiment templates, usually within 48 hours of kickoff."
        },
        {
          question: "Can we prevent staff from uploading old photos?",
          answer: "Yes. Gallery uploads are blocked by default. Auditors must use the live in-app camera, ensuring the evidence represents the current state."
        },
        {
          question: "Does Audiment work offline without an internet connection?",
          answer: "No. Submitting audits, recording GPS coordinates, and streaming live in-app photos requires an active mobile data or Wi-Fi connection. Offline sync is not currently supported."
        },
        {
          question: "How does scoring work?",
          answer: "You assign custom weights to each question. The software aggregates responses into a percentage score, flagging critical compliance failures separately from minor issues."
        },
        {
          question: "Can reports be shared with supervisors or health inspectors?",
          answer: "Yes. Completed audits instantly generate a PDF report containing all photos, notes, timestamps, and locations, ready to export or share."
        }
      ]}
    />
  )
}
