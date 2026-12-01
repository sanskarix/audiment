import React from 'react';
import { buildPageMeta } from '@/lib/seo';
import { AudimentPrivacyClient } from '@/components/legal/AudimentPrivacyClient';

export const metadata = buildPageMeta({
  title: 'Privacy Policy',
  description: 'How Audiment (Asellus LLP) collects, processes, stores, and protects operational audit data and personal information across audiment.in.',
  path: '/privacy-policy',
});

export default function PrivacyPolicyPage() {
  return <AudimentPrivacyClient />;
}
