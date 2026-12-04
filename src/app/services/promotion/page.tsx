import type { Metadata } from 'next';
import PromotionPageClient from './PromotionPageClient';
import { JsonLd } from '@/components/JsonLd';
import { organizationSchema, faqSchema, promotionServiceSchema, createBreadcrumbSchema } from '@/lib/structured-data';

const TITLE = 'Gói Marketing Cho App, Tối Ưu ASO & Tăng Trưởng Store';
const DESC =
  'Gói Marketing cho app từ 990.000đ ($45): tối ưu từ khoá ASO, screenshot, video promo dựng bằng Remotion/OpenMontage, seeding cộng đồng thật và cài đặt Google App Campaigns / Apple Search Ads chuẩn chính sách.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  keywords: [
    'gói marketing cho app',
    'tối ưu aso app store',
    'aso google play',
    'chạy quảng cáo app',
    'apple search ads',
    'tăng lượt tải app tự nhiên',
  ],
  alternates: {
    canonical: 'https://te2sr.com/services/promotion',
  },
  openGraph: {
    type: 'website',
    siteName: 'TE2SR',
    title: `${TITLE} — TE2SR`,
    description: DESC,
    url: 'https://te2sr.com/services/promotion',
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
  { name: 'Marketing & ASO', path: '/services/promotion' },
]);

export default function Page() {
  return (
    <>
      <JsonLd data={organizationSchema} />
      <JsonLd data={promotionServiceSchema} />
      <JsonLd data={breadcrumbs} />
      <JsonLd data={faqSchema} />
      <PromotionPageClient />
    </>
  );
}
