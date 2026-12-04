import type { Metadata } from 'next';
import TestingPageClient from './TestingPageClient';
import { JsonLd } from '@/components/JsonLd';
import { organizationSchema, faqSchema, testingServiceSchema, createBreadcrumbSchema } from '@/lib/structured-data';

const TITLE = 'Google Play Closed Testing 12 Tester 14 Ngày & Phân Tích Lỗi (Từ 300.000đ)';
const DESC =
  'Chạy đủ 12 tester thật trong 14 ngày vượt Google Play Closed Testing từ 300.000đ, kèm phân tích kiểm tra lỗi tùy gói, viết sẵn Production questionnaire và bảo hành chạy lại.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  keywords: [
    'google play closed testing',
    'thuê tester google play',
    '12 tester 14 ngày',
    'kiểm thử app 300k',
    'production questionnaire google play',
    'testflight ios',
  ],
  alternates: {
    canonical: 'https://te2sr.com/services/testing',
  },
  openGraph: {
    type: 'website',
    siteName: 'TE2SR',
    title: `${TITLE} — TE2SR`,
    description: DESC,
    url: 'https://te2sr.com/services/testing',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: TITLE }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${TITLE} — TE2SR`,
    description: DESC,
    images: ['/og.png'],
  },
};

const breadcrumbs = createBreadcrumbSchema([
  { name: 'Trang chủ', path: '/' },
  { name: 'Dịch vụ', path: '/#services' },
  { name: 'Kiểm thử ứng dụng', path: '/services/testing' },
]);

export default function Page() {
  return (
    <>
      <JsonLd data={organizationSchema} />
      <JsonLd data={testingServiceSchema} />
      <JsonLd data={breadcrumbs} />
      <JsonLd data={faqSchema} />
      <TestingPageClient />
    </>
  );
}
