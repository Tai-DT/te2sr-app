import type { Metadata } from 'next';
import TestingPageClient from './TestingPageClient';
import { JsonLd } from '@/components/JsonLd';
import { organizationSchema, faqSchema, testingServiceSchema, createBreadcrumbSchema } from '@/lib/structured-data';

export const metadata: Metadata = {
  title: 'Dịch vụ kiểm thử Google Play 12-20 tester chạy 14 ngày & iOS TestFlight',
  description:
    'Dịch vụ thuê 12 đến 20 tester chạy đủ 14 ngày vượt kiểm thử kín (closed testing) Google Play Console. Thiết bị thật 100%, kèm log báo cáo lỗi và bảo hành hoàn tiền nếu không đạt yêu cầu.',
  keywords: [
    'google play closed testing',
    'thuê tester google play',
    '12 tester 14 ngày',
    '20 tester 14 days',
    'kiểm thử app',
    'dịch vụ closed testing',
    'testflight ios',
    'closed testing 14 days google play',
  ],
  alternates: {
    canonical: 'https://te2sr.com/services/testing',
  },
  openGraph: {
    title: 'Kiểm thử app — 12-20 tester chạy đủ 14 ngày Google Play & iOS',
    description: 'Chạy đủ 12 đến 20 tester trong 14 ngày vượt yêu cầu closed testing của Google Play trên thiết bị thật.',
    url: 'https://te2sr.com/services/testing',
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
