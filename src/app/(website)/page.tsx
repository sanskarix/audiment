import React from "react";
import { Metadata } from "next";
import AudimentLandingClient from "@/components/home/AudimentLandingClient";

export const metadata: Metadata = {
  title: { absolute: 'Audit Software for Multi-Location Businesses | Audiment' },
  description: 'Audit software built for multi-location chains. Run lightweight browser-based inspections with live camera proof, GPS verification, and 48-hour CAPAs.',
  keywords: ['audit software', 'multi-location audit software', 'audit management software', 'proof-based audits', 'corrective action tracking', 'browser-based audit tool'],
  alternates: { canonical: 'https://audiment.in' },
  openGraph: {
    title: 'Audit Software for Multi-Location Businesses | Audiment',
    description: 'Audit software built for multi-location chains. Run lightweight browser-based inspections with live camera proof, GPS verification, and 48-hour CAPAs.',
    url: 'https://audiment.in',
    siteName: 'Audiment',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Audit Software for Multi-Location Businesses | Audiment',
    description: 'Audit software built for multi-location chains. Run lightweight browser-based inspections with live camera proof, GPS verification, and 48-hour CAPAs.',
  },
};

function StructuredData() {
  const schemaData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        "@id": "https://audiment.in/#software",
        "name": "Audiment",
        "url": "https://audiment.in",
        "applicationCategory": "BusinessApplication",
        "operatingSystem": "Web, iOS, Android (Mobile Browser)",
        "description": "Audiment is lightweight browser-based audit software for multi-location businesses. Run proof-based audits across locations with live photo evidence, GPS verification, and automated 48-hour corrective actions.",
        "keywords": "audit software, multi-location audit software, inspection software, proof-based audits, corrective action tracking",
        "offers": {
          "@type": "Offer",
          "price": "0",
          "priceCurrency": "USD",
          "description": "1-location starter access available; multi-location plans use custom quotes tailored to active sites with unlimited auditors."
        },
        "publisher": {
          "@id": "https://audiment.in/#organization"
        }
      },
      {
        "@type": "FAQPage",
        "@id": "https://audiment.in/#faq",
        "isPartOf": {
          "@id": "https://audiment.in/#website"
        },
        "mainEntity": [
          {
            "@type": "Question",
            "name": "What is audit management software?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Software that replaces paper checklists with digital audits. You create templates, assign them to locations, and track results with photo evidence, scoring, and automatic follow-up tasks."
            }
          },
          {
            "@type": "Question",
            "name": "How does Audiment pricing work?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Audiment offers starter access for 1 location and custom pricing for multi-location networks tailored to your active branches and audit volume – with no per-seat penalties or integration fees."
            }
          },
          {
            "@type": "Question",
            "name": "Do my auditors need to download an app?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "No. Audiment is a lightweight browser-run tool. Open the link on any phone, log in, and start auditing."
            }
          },
          {
            "@type": "Question",
            "name": "Does Audiment require an internet connection?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes. Auditing in Audiment requires an active Wi-Fi or mobile data connection to stream live camera photos, verify browser GPS coordinates, and trigger corrective actions in real time. Offline sync is not currently supported."
            }
          },
          {
            "@type": "Question",
            "name": "Can managers see surprise audits before the auditor arrives?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "No. Surprise audits stay hidden on the manager’s dashboard until the auditor starts the inspection."
            }
          },
          {
            "@type": "Question",
            "name": "How does Audiment verify that the auditor was on-site?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "The auditor records a short geo-tagged video and selfie at the location. If they’re outside the registered GPS range, the system flags it."
            }
          },
          {
            "@type": "Question",
            "name": "Can I customise the audit templates?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes. Build your own templates from scratch – questions, severity levels, photo requirements, and how often they repeat."
            }
          },
          {
            "@type": "Question",
            "name": "Does Audiment support global food safety standards like HACCP, FDA, and FSSAI?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes. Load standardized templates covering HACCP critical control points, FDA food safety, EHO hygiene, and regional FSSAI guidelines, complete with live photo proof, GPS data, and corrective actions."
            }
          },
          {
            "@type": "Question",
            "name": "How is Audiment different from iAuditor?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "iAuditor is a general-purpose inspection tool. Audiment is built specifically for multi-location businesses where accountability is critical. We ensure photo evidence is mandatory, auditor presence is GPS-verified, and corrective actions are automatically generated with deadlines."
            }
          },
          {
            "@type": "Question",
            "name": "Who can see what?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Admins see all locations. Managers see only their assigned branches, and auditors see only their assigned audits. Access controls are enforced at the server level."
            }
          },
          {
            "@type": "Question",
            "name": "What happens when an audit score is low?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Critical failures trigger corrective action tasks immediately. If a location’s score keeps dropping across consecutive audits, alerts escalate to regional management and then leadership."
            }
          }
        ]
      },
      {
        "@type": "HowTo",
        "@id": "https://audiment.in/#howto",
        "name": "How to digitize and manage audits with Audiment",
        "description": "How Audiment handles an audit from start to finish – scheduling, on-site execution, evidence capture, issue detection, corrective actions, and reporting.",
        "isPartOf": {
          "@id": "https://audiment.in/#website"
        },
        "publisher": {
          "@id": "https://audiment.in/#organization"
        },
        "step": [
          {
            "@type": "HowToStep",
            "name": "Schedule & assign",
            "text": "HQ pushes a checklist to any location. Branch managers get notified instantly.",
            "url": "https://audiment.in#how-it-works"
          },
          {
            "@type": "HowToStep",
            "name": "Audit on-site",
            "text": "The auditor walks the floor and completes the checklist directly in any mobile browser – no app download needed.",
            "url": "https://audiment.in#how-it-works"
          },
          {
            "@type": "HowToStep",
            "name": "Capture proof",
            "text": "Critical questions require photos taken on-site, geo-tagged and timestamped automatically.",
            "url": "https://audiment.in#how-it-works"
          },
          {
            "@type": "HowToStep",
            "name": "Flag issues",
            "text": "When a standard fails – like a missed temperature log – the system flags it immediately.",
            "url": "https://audiment.in#how-it-works"
          },
          {
            "@type": "HowToStep",
            "name": "Assign the fix",
            "text": "A corrective action task is auto-created with a deadline and assigned to the branch manager.",
            "url": "https://audiment.in#how-it-works"
          },
          {
            "@type": "HowToStep",
            "name": "Resolve & report",
            "text": "The manager uploads proof of the fix. HQ sees resolution times and trends across every region.",
            "url": "https://audiment.in#how-it-works"
          }
        ],
        "tool": [
          {
            "@type": "HowToTool",
            "name": "Audiment Platform"
          }
        ]
      }
    ]
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
    />
  );
}

export default function Home() {
  return (
    <>
      <StructuredData />
      <AudimentLandingClient />
    </>
  );
}
