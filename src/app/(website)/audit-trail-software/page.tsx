import UseCaseTemplate from '@/components/use-cases/UseCaseTemplate'
import { buildPageMeta } from '@/lib/seo'

export const metadata = buildPageMeta({
  title: 'Audit Trail Software – Live Photo, GPS & CAPA Logs',
  description: 'Build tamper-resistant records with browser-based audit trail software capturing live camera proof, GPS timestamps, and closed-loop CAPA logs.',
  path: '/audit-trail-software',
  keywords: [
    'audit trail software',
    'audit log software',
    'digital audit trail',
    'photo audit evidence software',
    'compliance record keeping software',
  ],
})

export default function AuditTrailSoftwarePage() {
  return (
    <UseCaseTemplate
      path="/audit-trail-software"
      title="Audit Trail Software"
      heroH1="Audit Trail Software – Verifiable Field Evidence & Immutable Logs"
      heroSubheadline="Audit trail software from Audiment records live in-browser camera photos, server timestamps, browser GPS coordinates, and closed-loop CAPA resolutions – replacing dispute-prone binders and chat photos."
      primaryKeyword="audit trail software"
      operationalScenario={{
        title: "Why paper logs and WhatsApp threads fail regulatory scrutiny",
        before: "When a regulator, franchise partner, or quality director asks for proof of last month's cooler temperatures or maintenance repairs, teams dig through unindexed WhatsApp chats or binders filled out in identical ink.",
        after: "Every check submitted inside Audiment creates a permanent, searchable inspection ledger containing live photos (gallery uploads restricted), server-authoritative timestamps, GPS submission verification, and photographic proof of repair."
      }}
      features={[
        {
          title: "Server-Verified Timestamps & GPS",
          description: "Every completed submission commits authoritative server timestamps alongside high-accuracy browser geolocation verifying physical branch presence."
        },
        {
          title: "Live Camera Proof Ledger",
          description: "Pair each pass/fail score with live on-site viewfinder photos so both original defects and verified repairs remain permanently linked."
        },
        {
          title: "Instant Branded PDF Exports",
          description: "Export clean, chronological compliance reports showing item answers, evidence thumbnails, score breakdowns, and CAPA sign-offs in seconds."
        }
      ]}
      benefits={[
        {
          title: "End He-Said / She-Said Franchise Disputes",
          description: "Objective photographic evidence and timestamps remove subjectivity when reviewing compliance scores or contractual cure periods."
        },
        {
          title: "Zero Manual Spreadsheet Archiving",
          description: "Organize every branch history automatically by date, template, score tier, and open resolution status in one cloud console."
        },
        {
          title: "Lightweight & Standalone",
          description: "No complex ERP integration required. Teams run checks over Wi-Fi or mobile data in any browser and pull verified archives on demand."
        }
      ]}
      faqs={[
        {
          question: "How does Audiment keep captured photos trustworthy?",
          answer:
            "Audiment triggers the in-browser live camera modal and blocks standard device gallery uploads on primary inspection captures, paired with server timestamps and browser GPS checks."
        },
        {
          question: "Does an audit trail include corrective action resolution proof?",
          answer:
            "Yes. Every failed critical item links directly to its assigned 48-hour CAPA task, manager notes, and closure photo so both detection and fix are preserved together."
        },
        {
          question: "Can we share inspection records with external regulators or franchisees?",
          answer:
            "Yes. Export complete PDF reports containing full scores, photographic proof, timestamps, and location details from the admin console."
        },
        {
          question: "Does Audiment store offline drafts locally if internet is down?",
          answer:
            "No. Active Wi-Fi or cellular connectivity is required to verify GPS coordinates, stream live camera evidence, and write records reliably to the cloud trail."
        },
        {
          question: "How is access scoped across roles?",
          answer:
            "Administrators oversee all locations, branch managers only view assigned sites and tasks, and auditors access assigned inspections."
        }
      ]}
    />
  )
}
