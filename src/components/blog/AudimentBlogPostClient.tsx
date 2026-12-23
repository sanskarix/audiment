'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Footer } from '@/components/website/Footer';
import { Header } from '@/components/website/Header';
import { FAQSection, FAQItem } from '@/components/website/FAQSection';
export type { FAQItem };
import { initSmoothScroll } from '@/lib/smoothScroll';
import { getCalAttributes } from '@/lib/cal';
import type { HubLink } from '@/lib/internalLinks';

// ─── Inline SVG Icons ────────────────────────────────────────────────────────

const ArrowRightIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14" />
    <path d="M12 5l7 7-7 7" />
  </svg>
);

// ─── Asellus Dot-Border Button ───────────────────────────────────────────────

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
        <a className={btnClass} href="javascript:void(0);" id={id} {...calAttrs}>{label}</a>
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

export interface TOCItem {
  id: string;
  text: string;
}

export interface RelatedPost {
  slug: string;
  title: string;
  description: string;
  category: string;
  date: string;
  readingTime?: string;
}


export interface BlogPostClientProps {
  title: string;
  description: string;
  category: string;
  author: string;
  date: string;
  readingTime?: string;
  slug: string;
  tldr?: string;
  heroImage?: string;
  heroImageAlt?: string;
  toc: TOCItem[];
  relatedPosts: RelatedPost[];
  hubLinks?: HubLink[];
  faqs?: FAQItem[];
  children: React.ReactNode;
}

export function AudimentBlogPostClient({
  title,
  description,
  category,
  author,
  date,
  readingTime,
  tldr,
  heroImage,
  heroImageAlt,
  toc,
  relatedPosts,
  hubLinks,
  faqs,
  children,
}: BlogPostClientProps) {
  const cal = getCalAttributes('general');
  const [activeSection, setActiveSection] = useState<string>(toc[0]?.id || '');

  useEffect(() => {
    // TOC active-section tracking (rAF-throttled)
    let rafId: number | null = null;
    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        const scrollPosition = window.scrollY + 160;
        for (let i = toc.length - 1; i >= 0; i--) {
          const item = toc[i];
          const el = document.getElementById(item.id);
          if (el && el.offsetTop <= scrollPosition) {
            setActiveSection(item.id);
            break;
          }
        }
      });
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    const cleanupScroll = initSmoothScroll({ idleTimeout: 1500 });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      cleanupScroll();
    };
  }, [toc]);

  return (
    <>
      <div className="page-lines" />

      {/* Global Header */}
      <Header activeNav="blog" ctaId="aud-article-nav-cta" />

      <main id="top">


        {/* ── §2 Article Header Section ── */}
        <section className="aud-article-header-section">
          <div className="aud-inner">
            <div className="aud-article-header-wrap">
              <div className="aud-article-tag-wrap">
                <span className="aud-blog-tag active">{category}</span>
              </div>
              <h1 className="aud-article-main-title">{title}</h1>
              {description && (
                <p className="aud-article-lead">
                  {description}
                </p>
              )}
              <div className="aud-article-meta-bar">
                <div className="meta-left">
                  <span>Written by <strong className="author-name">{author}</strong></span>
                  <span>•</span>
                  <time dateTime={date}>{new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</time>
                  {readingTime && (
                    <>
                      <span>•</span>
                      <span>{readingTime}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Main Dual Grid Layout */}
        <section className="aud-article-body-section">
          <div className="aud-inner">
            <div className="aud-article-dual-grid">
              {/* Left Sticky Sidebar Table of Contents */}
              {toc && toc.length > 0 ? (
                <aside className="aud-article-sidebar">
                  <div className="aud-toc-box">
                    <span className="aud-toc-label">Table of Contents</span>
                    <nav className="aud-toc-list">
                      {toc.map((item) => {
                        const isActive = activeSection === item.id;
                        return (
                          <div
                            key={item.id}
                            className={`aud-toc-item-wrap ${isActive ? 'active' : ''}`}
                          >
                            <a
                              href={`#${item.id}`}
                              className={`aud-toc-link ${isActive ? 'active' : ''}`}
                            >
                              {item.text}
                            </a>
                          </div>
                        );
                      })}
                    </nav>
                  </div>

                  {/* Sticky Sidebar Conversion CTA (visible across all blog posts) */}
                  <div
                    style={{
                      marginTop: '16px',
                      padding: '18px 16px',
                      background: '#ffffff',
                      border: '1px solid var(--line)',
                      borderTop: '3px solid var(--orange)',
                      borderRadius: '4px',
                    }}
                  >
                    <span
                      style={{
                        display: 'block',
                        fontSize: '10.5px',
                        fontWeight: 700,
                        letterSpacing: '0.1em',
                        textTransform: 'uppercase',
                        color: 'var(--orange)',
                        marginBottom: '6px',
                      }}
                    >
                      Run Audits in Browser
                    </span>
                    <p
                      style={{
                        margin: '0 0 12px',
                        fontSize: '13.5px',
                        lineHeight: 1.45,
                        color: 'var(--ink)',
                        fontWeight: 500,
                      }}
                    >
                      Enforce live photo proof, GPS check-in &amp; 48h CAPAs — free for 1 location.
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <DotBtn id="aud-article-sidebar-signup" label="Try for Free" variant="orange" href="/signup" />
                      <a
                        href="javascript:void(0);"
                        id="aud-article-sidebar-cal"
                        {...cal}
                        style={{
                          fontSize: '12.5px',
                          fontWeight: 600,
                          color: 'var(--muted)',
                          textDecoration: 'underline',
                          textAlign: 'center',
                          padding: '4px 0',
                        }}
                      >
                        Or book a 15-min walkthrough →
                      </a>
                    </div>
                  </div>
                </aside>
              ) : (
                <div />
              )}

              {/* Right Prose Content Column */}
              <div className="aud-article-main-col">
                {tldr && (
                  <div className="aud-article-tldr" role="note" aria-label="Quick Answer">
                    <span className="aud-article-tldr-label">Quick Answer</span>
                    <p>{tldr}</p>
                  </div>
                )}
                {heroImage && (
                  <figure className="aud-article-hero-figure">
                    <img
                      src={heroImage}
                      alt={heroImageAlt || title}
                      loading="eager"
                      decoding="async"
                    />
                  </figure>
                )}
                <article className="aud-article-prose">
                  {children}
                </article>

                {/* Recommended Solution & Platform Workflows (Internal Pillar Links) */}
                {hubLinks && hubLinks.length > 0 && (
                  <div
                    style={{
                      marginTop: '48px',
                      padding: '28px 32px',
                      background: 'var(--paper)',
                      border: '1px solid var(--line)',
                      borderLeft: '3px solid var(--orange)',
                      borderRadius: '4px',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        letterSpacing: '0.1em',
                        textTransform: 'uppercase',
                        color: 'var(--orange)',
                        display: 'block',
                        marginBottom: '8px',
                      }}
                    >
                      Related Audiment Workflows
                    </span>
                    <h4 style={{ margin: '0 0 16px', fontSize: '17px', fontWeight: 600, color: 'var(--ink)' }}>
                      Put this workflow into practice across your locations
                    </h4>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                        gap: '16px',
                      }}
                    >
                      {hubLinks.map((hl) => (
                        <Link
                          key={hl.href}
                          href={hl.href}
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '6px',
                            padding: '16px',
                            background: '#ffffff',
                            border: '1px solid var(--line)',
                            borderRadius: '4px',
                            textDecoration: 'none',
                            color: 'inherit',
                          }}
                        >
                          <span style={{ fontSize: '10.5px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--orange)' }}>
                            {hl.label}
                          </span>
                          <span style={{ fontSize: '15px', fontWeight: 600, color: 'var(--ink)' }}>
                            {hl.title} →
                          </span>
                          <span style={{ fontSize: '13px', lineHeight: 1.5, color: 'var(--muted)' }}>
                            {hl.description}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Author & Editorial Trust Box */}
                <div className="aud-article-author-box">
                  <div className="author-avatar">AT</div>
                  <div className="author-text">
                    <h4>Written by the Audiment Editorial Team</h4>
                    <p>
                      Audiment is built by Asellus LLP to help multi-location restaurant, retail, hotel, and healthcare operators eliminate operational drift. We publish practical, research-backed guides on audit management, proof-based verification, and corrective action workflows.
                    </p>
                    <div className="author-links">
                      <Link href="/about">About Audiment</Link>
                      <span>•</span>
                      <Link href="/solutions">Industry Solutions</Link>
                      <span>•</span>
                      <Link href="/compare">Software Comparisons</Link>
                    </div>
                  </div>
                </div>

                {/* Bottom CTA Box */}
                <div className="aud-article-cta-box">
                  <h3>Run this workflow live in your mobile browser</h3>
                  <p>
                    Start free for 1 location with mandatory live photo proof, GPS check-ins, and 48-hour CAPA tracking — or request a custom multi-site quote.
                  </p>
                  <div className="cta-btn-center">
                    <DotBtn id="aud-article-bottom-signup" label="Try for Free" variant="orange" href="/signup" />
                    <DotBtn id="aud-article-bottom-cta" label="Book a Discovery Call" calAttrs={cal} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── §3 Frequently Asked Questions (Universal Component) ── */}
        {faqs && faqs.length > 0 && (
          <FAQSection
            id="faq"
            anchorId="frequently-asked-questions"
            title={
              <>
                Frequently asked
                <br />
                questions.
              </>
            }
            subtitle={
              <>
                Clear, practical answers
                <br />
                about this audit workflow.
              </>
            }
            faqs={faqs}
          />
        )}

        {/* Related Posts Section */}
        {relatedPosts && relatedPosts.length > 0 && (
          <section className="aud-related-posts-section">
            <div className="aud-inner">
              <div style={{ marginBottom: '32px' }}>
                <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--orange)', display: 'block', marginBottom: '8px' }}>
                  Related Reading
                </span>
                <h2 className="aud-related-title" style={{ textAlign: 'left', margin: 0 }}>
                  More from our blog
                </h2>
              </div>

              <div className="aud-blog-clean-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
                {relatedPosts.map((rp) => (
                  <Link
                    key={rp.slug}
                    href={`/blog/${rp.slug}`}
                    className="aud-blog-clean-card"
                  >
                    <div className="aud-blog-card-thumb">
                      <span className="aud-blog-tag">{rp.category}</span>
                      {rp.readingTime && (
                        <span style={{ fontSize: '11.5px', color: 'var(--muted)', fontWeight: 600, background: '#ffffff', padding: '2px 8px', borderRadius: '4px', border: '1px solid var(--line)' }}>
                          {rp.readingTime}
                        </span>
                      )}
                    </div>
                    <div className="aud-blog-card-body">
                      <h3>{rp.title}</h3>
                      <p>{rp.description}</p>
                    </div>
                    <div className="aud-blog-card-footer">
                      <div className="aud-blog-card-meta">
                        <span>{rp.date}</span>
                      </div>
                      <span className="aud-blog-card-link">
                        Read Article <ArrowRightIcon />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer service="general" hideCta />
    </>
  );
}
