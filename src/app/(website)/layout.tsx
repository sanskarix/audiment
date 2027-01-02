import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "@/styles/website.css";
import { cn } from "@/lib/utils";
import Script from "next/script";
import { WebsiteProviders } from "@/components/WebsiteProviders";
import { GoogleAnalyticsTag } from "@/components/GoogleAnalyticsTag";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
  display: 'swap',
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: 'swap',
});

const SITE_URL = "https://audiment.in";

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://audiment.in/#organization",
  "name": "Audiment",
  "url": "https://audiment.in",
  "logo": {
    "@type": "ImageObject",
    "@id": "https://audiment.in/#logo",
    "url": "https://audiment.in/icon.svg",
    "width": 512,
    "height": 512
  },
  "description": "Audit management software for multi-location businesses. Run proof-based audits with corrective action tracking across every location.",
  "foundingDate": "2024",
  "legalName": "Asellus LLP",
  "areaServed": "Worldwide",
  "email": "hello@audiment.in",
  "sameAs": [
    "https://www.linkedin.com/company/audiment",
    "https://twitter.com/audiment"
  ],
  "contactPoint": {
    "@type": "ContactPoint",
    "contactType": "customer support",
    "email": "hello@audiment.in",
    "availableLanguage": "English"
  }
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": "https://audiment.in/#website",
  "name": "Audiment",
  "url": "https://audiment.in",
  "description": "Audit management software for multi-location businesses.",
  "publisher": {
    "@id": "https://audiment.in/#organization"
  }
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    template: '%s | Audiment',
    default: 'Multi-Location Audit & Inspection Software | Audiment',
  },
  description:
    'Run audits across every location with proof, tracking, and corrective actions. Audiment is audit management software built for multi-location businesses.',
  keywords: [
    'audit and inspection software',
    'multi-location audit software',
    'quality consistency',
    'operational consistency',
    'proof-based audits',
    'corrective action tracking',
    'food safety audit software',
    'HACCP audit software',
    'field audit app',
    'multi-location compliance',
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    url: SITE_URL,
    siteName: 'Audiment',
    title: 'Multi-Location Audit & Inspection Software | Audiment',
    description:
      'Run audits across every location with proof, tracking, and corrective actions. Audiment is audit management software built for multi-location businesses.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Multi-Location Audit & Inspection Software | Audiment',
    description:
      'Run audits across every location with proof, tracking, and corrective actions. Audiment is audit management software built for multi-location businesses.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function WebsiteRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={cn("h-full", "antialiased", geistSans.variable, geistMono.variable, "font-sans")}
      suppressHydrationWarning
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
      </head>
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <Script id="silence-abort-error" strategy="beforeInteractive">
          {`
            (function() {
              const originalError = console.error;
              console.error = function(...args) {
                const msg = args.join(' ');
                if (
                  msg.includes('AbortError') || 
                  msg.includes('signal is aborted') || 
                  msg.includes('signal was aborted') ||
                  msg.includes('The user aborted a request')
                ) {
                  return;
                }
                originalError.apply(console, args);
              };
            })();
          `}
        </Script>
        <GoogleAnalyticsTag consentDefaultStrategy="beforeInteractive" />
        <Script id="cal-embed" strategy="lazyOnload">
          {`
            (function (C, A, L) { let p = function (a, ar) { a.q.push(ar); }; let d = C.document; C.Cal = C.Cal || function () { let cal = C.Cal; let ar = arguments; if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement("script")).src = A; cal.loaded = true; } if (ar[0] === L) { const api = function () { p(api, arguments); }; const namespace = ar[1]; api.q = api.q || []; if(typeof namespace === "string"){cal.ns[namespace] = cal.ns[namespace] || api;p(cal.ns[namespace], ar);p(cal, ["initNamespace", namespace]);} else p(cal, ar); return;} p(cal, ar); }; })(window, "https://app.cal.com/embed/embed.js", "init");
            Cal("init", "demo", {origin:"https://app.cal.com"});
            Cal.config = Cal.config || {};
            Cal.config.forwardQueryParams = true;
            Cal.ns.demo("ui", {"hideEventTypeDetails":false,"layout":"month_view"});
            if (!window.__audimentCalListenersAdded) {
              window.__audimentCalListenersAdded = true;
              var redirectToSignup = function () {
                if (!window.__audimentBookingSucceeded) return;
                if (window.__audimentSignupRedirectTimer) {
                  clearTimeout(window.__audimentSignupRedirectTimer);
                  window.__audimentSignupRedirectTimer = null;
                }
                window.location.assign("/signup");
              };
              Cal.ns.demo("on", {
                action: "__closeIframe",
                callback: redirectToSignup
              });
              Cal.ns.demo("on", {
                action: "navigatedToBooker",
                callback: function () {
                  window.dataLayer = window.dataLayer || [];
                  window.dataLayer.push({
                    event: "booking_start",
                    booking_method: "cal_booking",
                    page_path: window.location.pathname
                  });
                  if (typeof window.gtag === "function") {
                    window.gtag("event", "booking_start", {
                      booking_method: "cal_booking",
                      page_path: window.location.pathname
                    });
                  }
                }
              });
              Cal.ns.demo("on", {
                action: "bookingSuccessfulV2",
                callback: function () {
                  window.__audimentBookingSucceeded = true;
                  window.dataLayer = window.dataLayer || [];
                  window.dataLayer.push({
                    event: "generate_lead",
                    booking_method: "cal_booking",
                    page_path: window.location.pathname
                  });
                  if (typeof window.gtag === "function") {
                    window.gtag("event", "generate_lead", {
                      booking_method: "cal_booking",
                      page_path: window.location.pathname
                    });
                  }
                  if (!window.__audimentSignupRedirectTimer) {
                    window.__audimentSignupRedirectTimer = setTimeout(redirectToSignup, 5000);
                  }
                  document.querySelectorAll("cal-modal-box").forEach(function (box) {
                    box.addEventListener("close", redirectToSignup, { once: true });
                  });
                }
              });
            }
          `}
        </Script>
        <WebsiteProviders>{children}</WebsiteProviders>
      </body>
    </html>
  );
}
