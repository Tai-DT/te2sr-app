import type { Metadata } from 'next';
import PromotionPageClient from './PromotionPageClient';
import { JsonLd } from '@/components/JsonLd';
import { organizationSchema, faqSchema, promotionServiceSchema, createBreadcrumbSchema } from '@/lib/structured-data';

export const metadata: Metadata = {
  title: 'Dịch vụ tăng đánh giá 5 sao và tối ưu ASO cho ứng dụng Store',
  description:
    'Gói hỗ trợ tăng trưởng ứng dụng: 10 đánh giá 5 sao từ người dùng thật theo ngôn ngữ chỉ định, rà soát từ khóa và tối ưu ASO cơ bản giúp ứng dụng nhanh chóng cải thiện thứ hạng và tỷ lệ chuyển đổi tải về.',
  keywords: [
    'tăng đánh giá 5 sao app',
    'tăng review app store',
    'đánh giá 5 sao google play',
    'tối ưu aso app store',
    'aso google play',
    'tăng lượt tải app',
    'aso marketing',
  ],
  alternates: {
    canonical: 'https://te2sr.com/services/promotion',
  },
  openGraph: {
    title: 'Dịch vụ tăng đánh giá 5 sao và tối ưu ASO ứng dụng — TE2SR',
    description: 'Tặng 10 đánh giá 5 sao từ người dùng thật, kèm tối ưu từ khoá ASO giúp tăng trưởng ứng dụng.',
    url: 'https://te2sr.com/services/promotion',
  },
};

const breadcrumbs = createBreadcrumbSchema([
  { name: 'Trang chủ', path: '/' },
  { name: 'Dịch vụ', path: '/#services' },
  { name: 'Tăng trưởng & ASO', path: '/services/promotion' },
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
