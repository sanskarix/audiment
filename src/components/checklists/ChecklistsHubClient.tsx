'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { CHECKLIST_TEMPLATES } from '@/lib/checklists';
import { Header } from '@/components/website/Header';
import { Footer } from '@/components/website/Footer';
import { initSmoothScroll } from '@/lib/smoothScroll';

export function ChecklistsHubClient() {
  useEffect(() => {
    return initSmoothScroll({ idleTimeout: 1200 });
  }, []);

  return (
    <>
      <div className="page-lines" />
      <Header ctaId="aud-checklists-nav-cta" />

      <main id="top">
        <section className="aud-solutions-hero">
          <div className="aud-inner">
            <div className="aud-solutions-hero-head">
              <h1>
                Inspection &amp; Audit <span className="muted">Checklist Templates</span>
              </h1>
              <p className="aud-solutions-hero-sub">
                Ready-to-run digital templates for hotels, restaurants, QSRs, cleaning operations, and retail stores. Preview every checkpoint interactively, then run live inside any mobile browser with camera proof and 48-hour CAPAs.
              </p>
            </div>
          </div>
        </section>

        <section className="aud-sol-detail-section aud-sol-detail-section--paper">
          <div className="aud-inner">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
              {CHECKLIST_TEMPLATES.map((tpl) => (
                <Link
                  key={tpl.slug}
                  href={`/checklists/${tpl.slug}`}
                  style={{
                    border: '1px solid var(--line)',
                    background: 'var(--paper)',
                    padding: 24,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    textDecoration: 'none',
                    color: 'inherit',
                  }}
                >
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--orange)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
                      {tpl.category} • {tpl.cadence}
                    </div>
                    <h2 style={{ fontSize: 20, margin: '0 0 10px', color: 'var(--ink)' }}>{tpl.heroH1.split(' – ')[0]}</h2>
                    <p style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.55, margin: 0 }}>
                      {tpl.metaDescription}
                    </p>
                  </div>
                  <div style={{ marginTop: 18, fontSize: 13, fontWeight: 600, color: 'var(--ink)' }}>
                    Preview &amp; Run {tpl.items.length} Checks →
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer service="general" />
    </>
  );
}
