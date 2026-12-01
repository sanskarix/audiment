import React from 'react';
import { buildPageMeta } from '@/lib/seo';
import { AudimentCookieClient } from '@/components/legal/AudimentCookieClient';

export const metadata = buildPageMeta({
  title: 'Cookie Policy',
  description: 'How Audiment uses essential, analytics, and preference cookies across audiment.in and how you can manage your consent settings.',
  path: '/cookie-policy',
});

export default function CookiePolicyPage() {
  return <AudimentCookieClient />;
}
