import UseCaseTemplate from '@/components/use-cases/UseCaseTemplate'
import { buildPageMeta } from '@/lib/seo'

export const metadata = buildPageMeta({
  title: 'SOP Software – Turn Procedures Into Photo-Verified Checks',
  description: 'Convert static handbooks into daily shift routines with browser-run SOP software enforcing live camera proof, GPS checks, and 48-hour CAPAs.',
  path: '/sop-software',
  keywords: [
    'sop software',
    'standard operating procedure management software',
    'sop creation software',
    'digital sop tool',
    'multi-location sop execution',
  ],
})

export default function SopSoftwarePage() {
  return (
    <UseCaseTemplate
      path="/sop-software"
      title="SOP Software"
      heroH1="SOP Software – Turn Static Playbooks Into Verified Daily Execution"
      heroSubheadline="SOP software from Audiment converts PDF manuals and kitchen binders into interactive mobile browser checklists backed by live photo proof, GPS presence checks, and 48-hour corrective actions."
      primaryKeyword="sop software"
      operationalScenario={{
        title: "The gap between publishing a manual and verifying shift compliance",
        before: "Operations emails a 40-page updated opening playbook PDF to 60 stores. Half the locations never print it, new hires miss critical sanitizer and temperature steps, and headquarters has no idea who is still following last year's handbook.",
        after: "HQ updates one central blueprint inside Audiment. Every connected branch immediately receives the live shift checklist with mandatory camera-only photo steps, timestamped completion proof, and automatic follow-up tasks whenever a step fails."
      }}
      features={[
        {
          title: "Instant Master Blueprint Rollouts",
          description: "Create and revise operational procedures once at head office and push updates simultaneously to every site – eliminating local binder drift and outdated printouts."
        },
        {
          title: "Camera-Enforced Step Verification",
          description: "Require live in-browser camera captures on critical steps (cooler readouts, opening displays, equipment setups) while disabling old gallery photo uploads."
        },
        {
          title: "48-Hour Deviation Remediation",
          description: "Whenever a shift fails an operating standard, Audiment auto-generates an owned fix ticket with a 48-hour SLA countdown and mandatory resolution photo before closure."
        }
      ]}
      benefits={[
        {
          title: "Works in Any Phone Browser (Zero App Install)",
          description: "High-turnover shift teams open direct browser links without App Store passwords, MDM setup, or IT tickets – cutting onboarding to minutes."
        },
        {
          title: "Consistent Standards Across All Shifts",
          description: "Weighted scoring (Low, Medium, Critical) surfaces whether morning, mid-day, and closing shifts actually follow procedures uniformly across every region."
        },
        {
          title: "Standalone & Ready Today",
          description: "No complex ERP or POS integrations required. Launch independently across 5 to 500+ connected outlets and export clean PDF procedure records anytime."
        }
      ]}
      faqs={[
        {
          question: "How is Audiment priced for multi-site standard operating procedures?",
          answer:
            "Audiment provides 1-location starter access for evaluation and custom quotes scoped to your active site footprint – without charging per-user license fees for every shift supervisor."
        },
        {
          question: "Do staff have to install a mobile app to follow daily procedures?",
          answer: "No. Audiment is a lightweight browser-run tool. Teams open a link in any mobile browser over Wi-Fi or mobile data with zero downloads."
        },
        {
          question: "Can we prevent teams from uploading old photos on daily checks?",
          answer: "Yes. Critical checkpoints invoke the live camera workflow and block saved photo-library uploads during primary execution, paired with GPS submission checks."
        },
        {
          question: "Can different store formats run different procedure sets?",
          answer: "Yes. Assign tailored checklists by location format, department, or region while rolling overall compliance scores into one executive view."
        },
        {
          question: "Does this work without an internet connection?",
          answer: "No. Active Wi-Fi or cellular data is required so live photos, timestamps, and GPS coordinates validate in real time at submission."
        }
      ]}
    />
  )
}
