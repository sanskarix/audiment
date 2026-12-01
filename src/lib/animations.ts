/**
 * Scroll Reveal & Animation Observer Utility
 * Provides lightweight, 60fps IntersectionObserver-based animations for below-the-fold sections.
 * Never hides heroes or elements already within the initial viewport so LCP is never delayed.
 */

const REVEAL_SELECTOR =
  '.reveal-on-scroll, section:not(.hero):not(.aud-hero):not(.aud-hero--pricing):not(.aud-solutions-hero):not(.aud-sol-detail-hero):not(.aud-article-body-section):not(.aud-article-header-section):not(.aud-legal-body-section):not(.aud-legal-section):not(.logo-cloud-section):not([data-no-reveal]), .faq, .accordions details, .scenarios-grid article, .testimonials-grid article';

let sharedObserver: IntersectionObserver | null = null;

function getRevealObserver(): IntersectionObserver | null {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
    return null;
  }

  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries, observer) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }
      },
      {
        threshold: 0.01,
        rootMargin: '0px 0px -20px 0px',
      }
    );
  }

  return sharedObserver;
}

export function initScrollReveals() {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const elements = Array.from(document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR));
  const observer = prefersReducedMotion ? null : getRevealObserver();
  const vh = window.innerHeight || 800;

  // Batch all layout reads before any DOM writes to avoid forced reflows
  const pending: { el: HTMLElement; belowFold: boolean }[] = [];
  for (const el of elements) {
    if (el.dataset.revealObserved === '1' || el.classList.contains('is-visible')) {
      continue;
    }
    const top = el.getBoundingClientRect().top;
    pending.push({ el, belowFold: top > vh * 0.95 });
  }

  for (const { el, belowFold } of pending) {
    el.dataset.revealObserved = '1';

    if (prefersReducedMotion || !observer || !belowFold) {
      // Keep anything in or near the initial viewport immediately visible
      el.classList.add('is-visible');
      continue;
    }

    if (!el.classList.contains('reveal-on-scroll')) {
      el.classList.add('reveal-on-scroll');
    }

    const parent = el.parentElement;
    if (
      parent &&
      (parent.classList.contains('scenarios-grid') ||
        parent.classList.contains('testimonials-grid') ||
        parent.classList.contains('accordions'))
    ) {
      const childIndex = Array.prototype.indexOf.call(parent.children, el);
      el.style.transitionDelay = `${(childIndex % 4) * 0.08}s`;
    }

    observer.observe(el);
  }
}

export function handleHashScroll() {
  if (typeof window === 'undefined' || !window.location.hash) return;
  const targetId = window.location.hash.substring(1);
  const targetEl = document.getElementById(targetId);
  if (targetEl) {
    setTimeout(() => {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 150);
  }
}

export function observeAnimations() {
  if (typeof window === 'undefined') return;

  if (document.readyState === 'loading') {
    document.addEventListener(
      'DOMContentLoaded',
      () => {
        initScrollReveals();
        handleHashScroll();
      },
      { once: true }
    );
  } else {
    initScrollReveals();
    handleHashScroll();
  }
}
