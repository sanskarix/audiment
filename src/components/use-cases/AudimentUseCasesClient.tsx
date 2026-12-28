'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { Footer } from '@/components/website/Footer';
import { Header } from '@/components/website/Header';
import { FAQSection } from '@/components/website/FAQSection';
import { initSmoothScroll } from '@/lib/smoothScroll';
import { getCalAttributes } from '@/lib/cal';

// ─── Inline SVG Line-Art Icons (Crisp, Fixed 20x20 matching Asellus) ────────

const IconSVG: React.FC<{ type: string }> = ({ type }) => {
  switch (type) {
    case 'clipboardCheck':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
          <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
          <path d="m9 14 2 2 4-4" />
        </svg>
      );
    case 'search':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
      );
    case 'mapPin':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
          <circle cx="12" cy="10" r="3" />
        </svg>
      );
    case 'shieldCheck':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    default:
      return null;
  }
};

const ArrowRightIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14" />
    <path d="M12 5l7 7-7 7" />
  </svg>
);

// ─── Dot-Border Button ───────────────────────────────────────────────────────

const DotBtn: React.FC<{
  label: React.ReactNode;
  variant?: 'default' | 'orange' | 'dark';
  href?: string;
  calAttrs?: Record<string, string>;
  id?: string;
}> = ({ label, variant = 'default', href, calAttrs, id }) => {
  const wrapClass = `btn-wrapper${variant === 'orange' ? ' btn-wrapper--orange' : variant === 'dark' ? ' btn-wrapper--dark' : ''}`;
  const btnClass = `button${variant === 'orange' ? ' button--orange' : ''}`;
  const inner = (
    <>
      <span className="dot top left" />
      <span className="dot top right" />
      <span className="dot bottom left" />
      <span className="dot bottom right" />
      <span className="line horizontal top" />
      <span className="line horizontal bottom" />
      <span className="line vertical left" />
      <span className="line vertical right" />
    </>
  );
  if (calAttrs) {
    return (
      <div className={wrapClass}>
        {inner}
        <button type="button" className={btnClass} id={id} {...calAttrs}>{label}</button>
      </div>
    );
  }
  return (
    <div className={wrapClass}>
      {inner}
      <Link className={btnClass} href={href ?? '#'} id={id}>{label}</Link>
    </div>
  );
};

// ─── Verbatim Data (100% sourced from audiment-public-website use-cases/page.tsx) ───

const useCasesData = [
  {
    num: '01',
    title: 'Digital Audit Checklists',
    description: 'Replace paper checklists with photo-verified, conditional-logic forms that show you what actually happened – not what someone claims happened.',
    href: '/use-cases/audit-checklist-software',
    iconKey: 'clipboardCheck',
  },
  {
    num: '02',
    title: 'Inspection Management',
    description: 'Schedule, execute, and track inspections across all locations. GPS verification and live photo evidence confirm on-site execution.',
    href: '/use-cases/inspection-management-software',
    iconKey: 'search',
  },
  {
    num: '03',
    title: 'Multi-Location Compliance',
    description: 'Get verified compliance data from every branch without being there. Dashboards, corrective actions, and trend alerts keep you on top of standards.',
    href: '/use-cases/multi-location-compliance',
    iconKey: 'mapPin',
  },
  {
    num: '04',
    title: 'Corrective Action Software',
    description: 'Auto-generated tasks with 48-hour SLA deadlines and live photo-proof closure keep every issue on track from detection to resolution.',
    href: '/corrective-action-software',
    iconKey: 'shieldCheck',
  },
  {
    num: '05',
    title: 'Audit Management Software',
    description: 'Centralize scheduled and surprise inspections across all branches with weighted scoring, live camera proof, and regional scorecards.',
    href: '/audit-management-software',
    iconKey: 'clipboardCheck',
  },
  {
    num: '06',
    title: 'Audit Trail Software',
    description: 'Maintain tamper-evident inspection histories with server timestamps, GPS coordinates, and photo-verified remediation records.',
    href: '/audit-trail-software',
    iconKey: 'shieldCheck',
  },
  {
    num: '07',
    title: 'Quality Audit Software',
    description: 'Standardize floor walks, SOP adherence, and product quality checks across outlets and production lines with instant failure alerts.',
    href: '/quality-audit-software',
    iconKey: 'search',
  },
  {
    num: '08',
    title: 'Layered Process Audits',
    description: 'Run multi-tier daily, weekly, and monthly verification walks across supervisors and plant leads without spreadsheets or paper binders.',
    href: '/layered-process-audit-software',
    iconKey: 'mapPin',
  },
];

export function AudimentUseCasesClient() {
  const cal = getCalAttributes('general');

  useEffect(() => {
    return initSmoothScroll({ idleTimeout: 1200 });
  }, []);

  return (
    <>
      {/* Signature vertical guide lines matching Asellus UI */}
      <div className="page-lines" />

      {/* Global Navigation Header */}
      <Header activeNav="use-cases" ctaId="aud-usecases-nav-cta" />

      <main id="top">
        {/* ── §1 Hero Section (Identical to Audiment Solutions & About Hero) ── */}
        <section className="aud-solutions-hero">
          <div className="aud-inner">
            <div className="aud-solutions-hero-head">
              <h1>
                How operations teams<br />
                <span className="muted">use Audiment.</span>
              </h1>
              <p className="aud-solutions-hero-sub">
                Every multi-location business faces the same challenge: maintaining consistent standards at scale. These use cases show how Audiment solves the specific operational problems that get worse as you add locations.
              </p>
            </div>
          </div>
        </section>

        {/* ── §2 4 Core Use Cases Grid (Connected Asellus Architectural Grid) ── */}
        <section className="aud-solutions-section" style={{ background: 'var(--paper)', borderBottom: 'none', padding: '90px 32px 90px' }}>
          <div className="aud-inner">
            <div className="aud-usecases-grid-connected">
              {useCasesData.map((useCase) => (
                <div
                  key={useCase.title}
                  style={{ display: 'flex' }}
                >
                  <Link
                    href={useCase.href}
                    className="aud-usecases-grid-cell"
                    style={{ width: '100%', textDecoration: 'none' }}
                  >
                    {/* Top Bar: Icon + Number */}
                    <div className="aud-usecases-grid-cell-top">
                      <div className="aud-card-icon">
                        <IconSVG type={useCase.iconKey} />
                      </div>
                      <span className="aud-usecase-num">{useCase.num}</span>
                    </div>

                    {/* Title */}
                    <h3>{useCase.title}</h3>

                    {/* Verbatim Description */}
                    <p>{useCase.description}</p>

                    {/* Learn More Link */}
                    <div className="aud-usecase-link">
                      <span>Learn more</span>
                      <ArrowRightIcon />
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── §2.5 Closed-Loop Execution Architecture ── */}
        <section className="aud-sol-detail-section aud-sol-detail-section--paper">
          <div className="aud-inner">
            <div className="aud-sol-detail-head">
              <h2>One closed-loop workflow from checklist to verified fix</h2>
              <p>
                Most teams fail because checklists, issue trackers, and branch follow-ups live in separate tools. Audiment connects all four use cases into a single auditable loop.
              </p>
            </div>
            <div className="aud-editorial-rows">
              <div className="aud-editorial-row">
                <div className="aud-editorial-left">
                  <h3>1. Standardize &amp; Verify On-Site</h3>
                </div>
                <div className="aud-editorial-right">
                  <p className="aud-editorial-body">
                    Deploy standardized templates across all branches with <Link href="/platform/proof-based-audits" className="aud-link-underline">live camera photo evidence</Link> and <Link href="/platform/geo-verified-audits" className="aud-link-underline">GPS location verification</Link> so every score reflects physical conditions, not memory.
                  </p>
                </div>
              </div>
              <div className="aud-editorial-row">
                <div className="aud-editorial-left">
                  <h3>2. Auto-Assign &amp; Track Remediation</h3>
                </div>
                <div className="aud-editorial-right">
                  <p className="aud-editorial-body">
                    When any critical check fails, <Link href="/platform/corrective-actions" className="aud-link-underline">automated CAPA workflows</Link> create a branch manager task with a 48-hour SLA and require fresh photo proof before closure inside <Link href="/platform/issue-tracking" className="aud-link-underline">Issue Tracking</Link>.
                  </p>
                </div>
              </div>
              <div className="aud-editorial-row">
                <div className="aud-editorial-left">
                  <h3>3. Surface Drift Across Every Region</h3>
                </div>
                <div className="aud-editorial-right">
                  <p className="aud-editorial-body">
                    <Link href="/platform/operational-dashboards" className="aud-link-underline">Operational Dashboards</Link> rank every outlet, highlight <Link href="/operational-drift" className="aud-link-underline">operational drift</Link> after 3 consecutive low scores, and export audit-ready compliance trails for <Link href="/solutions" className="aud-link-underline">restaurants, retail, hotels, and franchises</Link>.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <FAQSection
          id="faq"
          faqs={[
            {
              question: 'Which use case should a multi-location team start with first?',
              answer: 'Most teams start by replacing paper or WhatsApp opening/closing forms with Digital Audit Checklists, enforcing live photo proof on their top 5–8 high-risk checkpoints, and enabling automated 48-hour Corrective Action tracking.',
            },
            {
              question: 'How does Audiment prevent staff from bypassing checklists?',
              answer: 'Mandatory in-app camera capture blocks submission until live photos are taken, audit lock windows prevent pre-filling before shift start, and GPS coordinates verify on-site presence at submission.',
            },
            {
              question: 'Can regional managers see cross-branch compliance without chasing spreadsheets?',
              answer: 'Yes. Every completed audit updates network-wide dashboards immediately, ranking locations by weighted score and flagging repeat failures automatically.',
            },
          ]}
          subtitle={<>Practical answers about deploying Audiment workflows.</>}
        />

        {/* ── §3 Verbatim CTA Section (Asellus .aud-solutions-cta-box) ── */}
        <section className="aud-solutions-cta-section">
          <div className="aud-inner">
            <div className="aud-solutions-cta-box">
              <div className="aud-solutions-cta-content">
                <h2>See Audiment in action</h2>
                <p>
                  Audiment is free to try, and setup takes just a few minutes.
                </p>
                <div className="aud-solutions-cta-btn-wrap">
                  <DotBtn
                    id="aud-usecases-bottom-signup"
                    label="Try for Free"
                    variant="orange"
                    calAttrs={cal}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Global Footer */}
      <Footer service="general" hideCta />
    </>
  );
}
