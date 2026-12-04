/**
 * ════════════════════════════════════════════════════════════════
 *  Dữ liệu có cấu trúc (JSON-LD) — schema.org
 * ════════════════════════════════════════════════════════════════
 *
 *  Mọi mức giá lấy trực tiếp từ src/lib/pricing.ts (nguồn duy nhất),
 *  khớp với bảng giá VND đang hiển thị mặc định cho khách truy cập.
 */

import { PACKAGES, MIN_PRICE, type PackageTier } from './pricing';
import { SOCIAL_LINKS } from './social';

const SITE = 'https://te2sr.com';

function vndOffer(tier: PackageTier, url: string) {
  const pkg = PACKAGES[tier];
  return {
    '@type': 'Offer',
    name: `${pkg.name.vi} (${pkg.platform})`,
    price: String(pkg.price.VND),
    priceCurrency: 'VND',
    availability: 'https://schema.org/InStock',
    url,
  };
}

export const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${SITE}/#organization`,
  name: 'TE2SR',
  alternateName: 'TE2SR — Testing to Store Release',
  url: SITE,
  logo: `${SITE}/logo.png`,
  image: `${SITE}/og.png`,
  description:
    'Dịch vụ Google Play closed testing (12+ tester chạy liên tục 14 ngày trên thiết bị Android thật, từ 300.000đ), đăng tải ứng dụng lên App Store & Google Play, kiểm thử website.',
  email: 'admin@te2sr.com',
  sameAs: [
    SOCIAL_LINKS.facebook,
    SOCIAL_LINKS.instagram,
    SOCIAL_LINKS.tiktok,
    SOCIAL_LINKS.youtube,
    SOCIAL_LINKS.github,
    SOCIAL_LINKS.x,
    SOCIAL_LINKS.telegram,
    SOCIAL_LINKS.linkedin,
  ],
  availableLanguage: ['vi', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'zh'],
  areaServed: { '@type': 'Place', name: 'Worldwide' },
};

export const servicesSchema = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  '@id': `${SITE}/#services`,
  itemListElement: [
    {
      '@type': 'Service',
      name: 'Google Play Closed Testing — 12 tester chạy đủ 14 ngày & phân tích lỗi theo gói',
      description:
        'Chạy đủ 12 tester thật trong 14 ngày liên tục trên thiết bị Android thực tế theo quy định Google Play, kèm phân tích kiểm tra lỗi tùy gói (Crash/UX/Play Vitals) và hỗ trợ Production questionnaire.',
      serviceType: 'Mobile app QA testing',
      provider: { '@id': `${SITE}/#organization` },
      url: `${SITE}/services/testing`,
      offers: [
        vndOffer('gp_basic', `${SITE}/services/testing#pricing`),
        vndOffer('gp_standard', `${SITE}/services/testing#pricing`),
        vndOffer('gp_full', `${SITE}/services/testing#pricing`),
      ],
    },
    {
      '@type': 'Service',
      name: 'Đăng tải ứng dụng lên App Store và Google Play',
      description:
        'Hướng dẫn hoặc làm trọn gói cấu hình App Store Connect, Google Play Console, chứng chỉ, ảnh chụp màn hình và xử lý phản hồi xét duyệt.',
      serviceType: 'App store publishing',
      provider: { '@id': `${SITE}/#organization` },
      url: `${SITE}/services/publishing`,
      offers: [
        vndOffer('ios_guide', `${SITE}/services/publishing#pricing`),
        vndOffer('ios_full', `${SITE}/services/publishing#pricing`),
        vndOffer('combo', `${SITE}/services/publishing#pricing`),
        vndOffer('combo_pro', `${SITE}/services/publishing#pricing`),
      ],
    },
    {
      '@type': 'Service',
      name: 'Marketing cho App, Tối ưu ASO & Tăng trưởng Store đúng chính sách',
      description:
        'Tối ưu ASO, video promo (Remotion/OpenMontage), seeding cộng đồng thật và cài đặt Google App Campaigns / Apple Search Ads từ 990.000đ ($45). Không dùng bot hay đánh giá giả.',
      serviceType: 'Mobile app marketing & ASO',
      provider: { '@id': `${SITE}/#organization` },
      url: `${SITE}/services/promotion`,
      offers: [
        vndOffer('mkt_launch', `${SITE}/services/promotion#pricing`),
        vndOffer('mkt_growth', `${SITE}/services/promotion#pricing`),
        vndOffer('mkt_ads', `${SITE}/services/promotion#pricing`),
      ],
    },
  ],
};

export const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  '@id': `${SITE}/#faq`,
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Google Play closed testing yêu cầu những gì?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Với tài khoản nhà phát triển cá nhân tạo sau tháng 11/2023, Google Play yêu cầu ít nhất 12 tester opt-in và duy trì cài đặt liên tục trong 14 ngày trước khi nộp xét duyệt Production. Tester phải là tài khoản Google thật trên thiết bị Android thực tế.',
      },
    },
    {
      '@type': 'Question',
      name: 'Chạy đủ 12 tester ở TE2SR mất bao lâu?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Tối thiểu 14 ngày liên tục theo quy định Google Play. Bạn theo dõi tiến độ từng ngày (ngày X/14) trong cổng đơn hàng của mình.',
      },
    },
    {
      '@type': 'Question',
      name: 'Chi phí tại TE2SR là bao nhiêu?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: `Gói Google Play Closed Testing bắt đầu từ ${MIN_PRICE.VND.toLocaleString('vi-VN')}đ (Cơ bản 12 tester), Tiêu chuẩn 590.000đ (12 tester + phân tích lỗi 2 lần/tuần), Trọn gói Production 990.000đ (12 tester + phân tích chuyên sâu Play Vitals). Gói iOS từ 790.000đ, Combo 2 store từ 2.290.000đ và Marketing app từ 990.000đ. Phí tài khoản Google (25 USD) và Apple (99 USD/năm) khách tự trả trực tiếp cho store.`,
      },
    },
    {
      '@type': 'Question',
      name: 'Thanh toán như thế nào?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Gói Cơ bản (300.000đ) và iOS Hướng dẫn (790.000đ) thanh toán 100% trước. Các gói từ 590.000đ trở lên chia 2 đợt 50% khi bắt đầu và 50% khi app live hoặc nghiệm thu trên Store. Nhận chuyển khoản ngân hàng qua mã QR hoặc Binance Pay.',
      },
    },
    {
      '@type': 'Question',
      name: 'Chính sách bảo hành và hoàn tiền ra sao?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Hoàn tiền 100% ở gói Cơ bản nếu TE2SR để số tester tụt dưới 12 trong 14 ngày. Gói Tiêu chuẩn được chạy lại miễn phí 1 lần và Trọn gói Production chạy lại tới 2 lần nếu bị Google báo "More testing required".',
      },
    },
    {
      '@type': 'Question',
      name: 'TE2SR có tặng đánh giá 5 sao không?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Không. Google Play và App Store cấm tuyệt đối đánh giá có thưởng hoặc mua bán review. TE2SR chỉ hỗ trợ tối ưu ASO và hướng dẫn tích hợp In-App Review API đúng chính sách.',
      },
    },
  ],
};

export const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE}/#website`,
  url: SITE,
  name: 'TE2SR',
  publisher: { '@id': `${SITE}/#organization` },
  inLanguage: ['vi', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'zh'],
};

/** Schema riêng cho trang Kiểm thử ứng dụng /services/testing */
export const testingServiceSchema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  '@id': `${SITE}/services/testing#service`,
  name: 'Kiểm thử ứng dụng — Google Play Closed Testing 12 tester 14 ngày & phân tích lỗi tùy gói',
  serviceType: 'Mobile app QA testing & Google Play Closed Testing',
  description:
    'Chạy đủ 12 tester thật trong 14 ngày liên tục cho Google Play Closed Testing từ 300.000đ, phân tích kiểm tra lỗi tùy gói (từ log crash cơ bản tới Play Vitals chuyên sâu) và hỗ trợ Production questionnaire.',
  provider: { '@id': `${SITE}/#organization` },
  url: `${SITE}/services/testing`,
  areaServed: { '@type': 'Place', name: 'Worldwide' },
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Gói Google Play Closed Testing',
    itemListElement: [
      vndOffer('gp_basic', `${SITE}/services/testing#pricing`),
      vndOffer('gp_standard', `${SITE}/services/testing#pricing`),
      vndOffer('gp_full', `${SITE}/services/testing#pricing`),
    ],
  },
};

/** Schema riêng cho trang Đăng tải ứng dụng /services/publishing */
export const publishingServiceSchema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  '@id': `${SITE}/services/publishing#service`,
  name: 'Đăng tải ứng dụng lên App Store và Combo 2 Store',
  serviceType: 'App store submission & compliance support',
  description:
    'Hướng dẫn hoặc làm trọn gói cấu hình App Store Connect, ảnh chụp màn hình, privacy labels và xử lý phản hồi xét duyệt. Gói iOS từ 790.000đ, Combo 2 store từ 2.290.000đ.',
  provider: { '@id': `${SITE}/#organization` },
  url: `${SITE}/services/publishing`,
  areaServed: { '@type': 'Place', name: 'Worldwide' },
  offers: [
    vndOffer('ios_guide', `${SITE}/services/publishing#pricing`),
    vndOffer('ios_full', `${SITE}/services/publishing#pricing`),
    vndOffer('combo', `${SITE}/services/publishing#pricing`),
    vndOffer('combo_pro', `${SITE}/services/publishing#pricing`),
  ],
};

/** Schema riêng cho trang Marketing & Tối ưu ASO /services/promotion */
export const promotionServiceSchema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  '@id': `${SITE}/services/promotion#service`,
  name: 'Marketing cho App, Tối ưu ASO & Tăng trưởng Store đúng chính sách',
  serviceType: 'Mobile App Marketing, ASO & Ads Setup',
  description:
    'Gói Marketing cho app từ 990.000đ ($45): nghiên cứu từ khoá ASO, ảnh chụp màn hình, video promo dựng bằng Remotion/OpenMontage, seeding cộng đồng thật và cài đặt Google App Campaigns / Apple Search Ads.',
  provider: { '@id': `${SITE}/#organization` },
  url: `${SITE}/services/promotion`,
  areaServed: { '@type': 'Place', name: 'Worldwide' },
  offers: [
    vndOffer('mkt_launch', `${SITE}/services/promotion#pricing`),
    vndOffer('mkt_growth', `${SITE}/services/promotion#pricing`),
    vndOffer('mkt_ads', `${SITE}/services/promotion#pricing`),
  ],
};

/** Tạo BreadcrumbList Schema chuẩn Google */
export function createBreadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.path.startsWith('http') ? item.path : `${SITE}${item.path}`,
    })),
  };
}
