'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Footer } from '@/components/website/Footer';
import { Header } from '@/components/website/Header';
import { FAQSection } from '@/components/website/FAQSection';
import { initSmoothScroll } from '@/lib/smoothScroll';
import { getCalAttributes } from '@/lib/cal';
import type { ChecklistTemplateSpec } from '@/lib/checklists';

export function InteractiveChecklistClient({ spec }: { spec: ChecklistTemplateSpec }) {
  const cal = getCalAttributes('general');
  const [statuses, setStatuses] = useState<Record<number, 'pass' | 'fail'>>({});

  useEffect(() => {
    return initSmoothScroll({ idleTimeout: 1200 });
  }, []);

  const toggle = (idx: number, next: 'pass' | 'fail') => {
    setStatuses((prev) => ({
      ...prev,
      [idx]: prev[idx] === next ? (undefined as unknown as 'pass') : next,
    }));
  };

  const answeredCount = Object.values(statuses).filter(Boolean).length;
  const criticalFails = spec.items.filter(
    (item, idx) => item.severity === 'Critical' && statuses[idx] === 'fail'
  ).length;

  return (
    <>
      <div className="page-lines" />
      <Header ctaId="aud-chk-nav-cta" />

      <main id="top">
        <section className="aud-sol-detail-hero">
          <div className="aud-inner">
            <div className="aud-sol-detail-hero-content">
              <div style={{ marginBottom: 14, display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                <Link href="/checklists" className="aud-link-underline" style={{ fontSize: 13 }}>
                  ← All Checklist Templates
                </Link>
                <span style={{ color: 'var(--line-dark)' }}>•</span>
                <span style={{ fontSize: 13, color: 'var(--orange)', fontWeight: 600 }}>{spec.category}</span>
                <span style={{ color: 'var(--line-dark)' }}>•</span>
                <span style={{ fontSize: 13, color: 'var(--muted)' }}>{spec.cadence}</span>
              </div>

              <h1>
                {spec.heroH1.includes(' – ') ? (
                  <>
                    {spec.heroH1.split(' – ')[0]}{' '}
                    <span className="muted">– {spec.heroH1.split(' – ').slice(1).join(' – ')}</span>
                  </>
                ) : (
                  spec.heroH1
                )}
              </h1>
              <p className="aud-sol-detail-hero-sub">{spec.heroSubheadline}</p>

              <div className="actions" style={{ justifyContent: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
                <Link id="aud-chk-hero-signup" className="button button--orange" href="/signup">
                  Run Live in Audiment (Free)
                </Link>
                <a className="button" href="javascript:void(0);" id="aud-chk-hero-cta" {...cal}>
                  Book a 15-Min Walkthrough
                </a>
                <a className="button" href="#interactive-template" style={{ textDecoration: 'none' }}>
                  Preview Checklist
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="aud-sol-detail-section aud-sol-detail-section--paper" id="interactive-template">
          <div className="aud-inner">
            <div className="aud-sol-detail-head" style={{ marginBottom: 28 }}>
              <h2>Interactive Browser Checklist Preview</h2>
              <p>
                Click Pass or Fail below to see how Audiment flags critical items and routes automated 48-hour corrective actions.
              </p>
            </div>

            <div
              style={{
                border: '1px solid var(--line)',
                background: 'var(--paper)',
                padding: '16px 20px',
                marginBottom: 20,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 12,
              }}
            >
              <div style={{ fontSize: 14, color: 'var(--ink)' }}>
                <strong>Checked:</strong> {answeredCount} / {spec.items.length} checkpoints
                {criticalFails > 0 && (
                  <span style={{ marginLeft: 14, color: '#dc2626', fontWeight: 600 }}>
                    • {criticalFails} Critical Fail{criticalFails > 1 ? 's' : ''} → Auto-spawns 48h CAPA
                  </span>
                )}
              </div>
              <Link href={spec.solutionHref} className="aud-link-underline" style={{ fontSize: 14 }}>
                Explore {spec.solutionLabel} →
              </Link>
            </div>

            <div style={{ border: '1px solid var(--line)', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: 640 }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--line)', background: 'var(--stone)' }}>
                    <th style={{ padding: '14px 16px', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Zone</th>
                    <th style={{ padding: '14px 16px', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Inspection Check</th>
                    <th style={{ padding: '14px 16px', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Proof &amp; Weight</th>
                    <th style={{ padding: '14px 16px', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Test Status</th>
                  </tr>
                </thead>
                <tbody>
                  {spec.items.map((item, idx) => {
                    const state = statuses[idx];
                    return (
                      <tr key={idx} style={{ borderBottom: '1px solid var(--line)' }}>
                        <td style={{ padding: '16px', fontWeight: 600, fontSize: 14, color: 'var(--ink)', verticalAlign: 'top', width: '18%' }}>
                          {item.zone}
                        </td>
                        <td style={{ padding: '16px', fontSize: 14, color: 'var(--ink)', lineHeight: 1.55, verticalAlign: 'top' }}>
                          {item.check}
                        </td>
                        <td style={{ padding: '16px', fontSize: 12, color: 'var(--muted)', verticalAlign: 'top', whiteSpace: 'nowrap' }}>
                          <div style={{ fontWeight: 600, color: item.severity === 'Critical' ? 'var(--orange)' : 'var(--ink)' }}>
                            {item.severity}
                          </div>
                          <div>{item.photoRequired ? '📷 Live camera required' : '✓ Text / note check'}</div>
                        </td>
                        <td style={{ padding: '16px', verticalAlign: 'top', whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button
                              type="button"
                              onClick={() => toggle(idx, 'pass')}
                              style={{
                                padding: '6px 12px',
                                fontSize: 12,
                                fontWeight: 600,
                                border: '1px solid var(--line)',
                                background: state === 'pass' ? '#16a34a' : 'transparent',
                                color: state === 'pass' ? '#ffffff' : 'var(--ink)',
                                cursor: 'pointer',
                              }}
                            >
                              Pass
                            </button>
                            <button
                              type="button"
                              onClick={() => toggle(idx, 'fail')}
                              style={{
                                padding: '6px 12px',
                                fontSize: 12,
                                fontWeight: 600,
                                border: '1px solid var(--line)',
                                background: state === 'fail' ? '#dc2626' : 'transparent',
                                color: state === 'fail' ? '#ffffff' : 'var(--ink)',
                                cursor: 'pointer',
                              }}
                            >
                              Fail
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div
              style={{
                marginTop: 28,
                padding: '28px 32px',
                border: '1px solid var(--line)',
                background: 'var(--stone)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 20,
              }}
            >
              <div>
                <h3 style={{ margin: 0, fontSize: 20, color: 'var(--ink)' }}>
                  Deploy this checklist across all branches in minutes
                </h3>
                <p style={{ margin: '6px 0 0', fontSize: 14, color: 'var(--muted)' }}>
                  100% browser-run (no app install) • Live camera lock • GPS verification • Custom multi-site quotes.
                </p>
              </div>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <Link className="button button--orange" href="/signup">
                  Try Free (1 Location)
                </Link>
                <a className="button" href="javascript:void(0);" {...cal}>
                  Get Multi-Site Quote
                </a>
              </div>
            </div>
          </div>
        </section>

        <FAQSection
          id="faq"
          faqs={spec.faqs}
          subtitle={<>Practical answers on running digital checklists with Audiment.</>}
        />
      </main>

      <Footer service="general" />
    </>
  );
}
