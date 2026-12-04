import type { Metadata } from 'next';
import PublishingPageClient from './PublishingPageClient';
import { JsonLd } from '@/components/JsonLd';
import { organizationSchema, faqSchema, publishingServiceSchema, createBreadcrumbSchema } from '@/lib/structured-data';

const TITLE = 'Dịch Vụ Đăng Tải App Store iOS & Combo 2 Store';
const DESC =
  'Đưa ứng dụng lên App Store (từ 790.000đ) và Combo Google Play + App Store (từ 2.290.000đ). Cấu hình chứng chỉ, ảnh chụp màn hình, privacy labels và xử lý reject.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  keywords: [
    'đăng app lên app store',
    'đăng app lên google play',
    'dịch vụ publish app',
    'xử lý app bị từ chối',
    'app store review guidelines',
  ],
  alternates: {
    canonical: 'https://te2sr.com/services/publishing',
  },
  openGraph: {
    type: 'website',
    siteName: 'TE2SR',
    title: `${TITLE} — TE2SR`,
    description: DESC,
    url: 'https://te2sr.com/services/publishing',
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
  { name: 'Đăng tải ứng dụng', path: '/services/publishing' },
]);

export default function Page() {
  return (
    <>
      <JsonLd data={organizationSchema} />
      <JsonLd data={publishingServiceSchema} />
      <JsonLd data={breadcrumbs} />
      <JsonLd data={faqSchema} />
      <PublishingPageClient />
    </>
  );
}
