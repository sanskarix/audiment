import React from 'react';
import { buildPageMeta } from '@/lib/seo';
import { AudimentTermsClient } from '@/components/legal/AudimentTermsClient';

export const metadata = buildPageMeta({
  title: 'Terms of Service',
  description: 'Terms and conditions governing your access to and use of the Audiment multi-location audit management platform and audiment.in.',
  path: '/terms-of-service',
});

export default function TermsOfServicePage() {
  return <AudimentTermsClient />;
}
