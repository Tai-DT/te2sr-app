import type { Metadata } from 'next';
import PublishingPageClient from './PublishingPageClient';
import { JsonLd } from '@/components/JsonLd';
import { organizationSchema, faqSchema, publishingServiceSchema, createBreadcrumbSchema } from '@/lib/structured-data';

export const metadata: Metadata = {
  title: 'Dịch vụ đăng tải app lên App Store và Google Play trọn gói',
  description:
    'Dịch vụ đưa app lên App Store và Google Play trọn gói: chuẩn bị hồ sơ chứng chỉ, tối ưu metadata ASO, Data Safety và xử lý kháng nghị xét duyệt cho tới khi app lên Store. Chi phí rõ ràng, thanh toán 2 đợt.',
  keywords: [
    'đăng app lên google play',
    'đăng app lên app store',
    'dịch vụ publish app',
    'dịch vụ đưa app lên app store',
    'duyệt app store',
    'xử lý app bị từ chối',
    'app store review guidelines',
  ],
  alternates: {
    canonical: 'https://te2sr.com/services/publishing',
  },
  openGraph: {
    title: 'Dịch vụ đăng tải app lên App Store và Google Play trọn gói — TE2SR',
    description: 'Lo trọn hồ sơ duyệt cho tới khi app lên Store. Google Play $50, App Store $70, cả hai $100.',
    url: 'https://te2sr.com/services/publishing',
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
