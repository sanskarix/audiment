import UseCaseTemplate from '@/components/use-cases/UseCaseTemplate'
import { buildPageMeta } from '@/lib/seo'

export const metadata = buildPageMeta({
  title: 'Inspection App – Zero-Download Browser Field Tool',
  description: 'Run mobile inspections without App Store installs. Lightweight browser inspection app with live camera proof, GPS verification, and 48-hour CAPAs.',
  path: '/inspection-app',
  keywords: [
    'inspection app',
    'inspection mobile app',
    'inspection camera app',
    'digital inspection checklist app',
    'mobile inspection tool',
  ],
})

export default function InspectionAppPage() {
  return (
    <UseCaseTemplate
      path="/inspection-app"
      title="Inspection App"
      heroH1="Inspection App – Zero-Install Mobile Checks With Live Proof"
      heroSubheadline="Inspection app workflows in Audiment run directly in any smartphone browser with zero App Store downloads – giving operations teams live camera enforcement, GPS verification, and automated 48-hour corrective actions."
      primaryKeyword="inspection app"
      operationalScenario={{
        title: "Why traditional mobile apps stall across franchise and store teams",
        before: "You ask 80 store supervisors and franchisees to install a heavy enterprise mobile app. Half forget their passwords, old phones run out of storage, app updates fail, and managers revert to WhatsApp photos by week two.",
        after: "With Audiment, frontline managers open one browser URL on any Android or iOS phone over Wi-Fi or mobile data. They capture live photos straight through the viewfinder, validate GPS at submission, and finish an inspection in minutes."
      }}
      features={[
        {
          title: "Live Camera Capture (No Gallery Cheating)",
          description: "Force on-the-spot camera photos for hygiene, merchandising, and safety checkpoints rather than letting staff pick stale photos from their camera roll."
        },
        {
          title: "GPS Verification at Submission",
          description: "High-accuracy browser geolocation confirms field inspectors and managers were physically on-site before an audit can be finalized."
        },
        {
          title: "Automated Issue-to-CAPA Routing",
          description: "Critical failures instantly spawn remediation tasks with 48-hour SLAs and require live photographic proof of the fix before closure."
        }
      ]}
      benefits={[
        {
          title: "Fastest Frontline Adoption Worldwide",
          description: "Browser-first design removes IT provisioning bottlenecks, device storage barriers, and OS fragmentation across multi-unit teams."
        },
        {
          title: "Weighted Risk Scoring",
          description: "Severity multipliers (1x, 2x, 5x) prevent high cosmetic scores from hiding critical safety or food hygiene failures."
        },
        {
          title: "Three-Audit Drift Alerts",
          description: "Executive dashboards spot declining locations automatically after three consecutive low scores so regional leads act early."
        }
      ]}
      faqs={[
        {
          question: "Do field teams download an App Store or Google Play binary?",
          answer:
            "No. Audiment is a full browser-run lightweight tool – inspectors open it on Safari or Chrome on any smartphone without installing or updating native binaries."
        },
        {
          question: "Does it require active internet on-site?",
          answer:
            "Yes. An active Wi-Fi or cellular data connection is required to stream live photos, capture browser GPS coordinates, and submit checks in real time."
        },
        {
          question: "How does pricing work for multi-unit rollouts?",
          answer:
            "Audiment includes 1-location starter access for testing and custom multi-unit quotes built around active sites – no per-user licensing surcharges."
        },
        {
          question: "Can we inspect without ERP or POS integrations?",
          answer:
            "Yes. Audiment runs completely standalone with zero integration setup needed and exports PDF reports anytime."
        },
        {
          question: "What industries get the best results from browser mobile inspections?",
          answer:
            "Multi-unit restaurants, QSRs, retail chains, convenience stores, hotels, clinics, and manufacturing sites with reliable Wi-Fi or mobile coverage."
        }
      ]}
    />
  )
}
