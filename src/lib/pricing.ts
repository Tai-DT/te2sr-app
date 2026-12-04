/**
 * ════════════════════════════════════════════════════════════════
 *  TE2SR — NGUỒN GIÁ DUY NHẤT
 * ════════════════════════════════════════════════════════════════
 *
 *  File này được dùng chung bởi:
 *   - Giao diện (trang chủ, trang dịch vụ, form đặt hàng, trang đơn hàng)
 *   - Backend Worker (backend/src/index.ts import trực tiếp file này)
 *   - JSON-LD (src/lib/structured-data.ts)
 *
 *  Đổi giá → chỉ sửa ở đây, rồi cập nhật public/llms.txt (file tĩnh).
 *
 *  KHÔNG import gì từ React / DOM / Next ở file này: backend Worker cũng
 *  biên dịch nó.
 */

export type Currency = 'VND' | 'USD';
export type PackageTier =
  | 'gp_basic'
  | 'gp_standard'
  | 'gp_full'
  | 'ios_guide'
  | 'ios_full'
  | 'combo'
  | 'combo_pro'
  | 'mkt_launch'
  | 'mkt_growth'
  | 'mkt_ads';
export type PackagePlatform = 'Android' | 'iOS' | 'Both';
export type PackageService = 'Testing' | 'Publishing' | 'Marketing';
export type PackageGroup = 'googlePlay' | 'appStore' | 'combo' | 'marketing';

/** Chuỗi song ngữ. Ngôn ngữ khác tiếng Việt dùng bản tiếng Anh. */
export interface Localized {
  vi: string;
  en: string;
}

export interface PackageDef {
  tier: PackageTier;
  group: PackageGroup;
  service: PackageService;
  platform: PackagePlatform;
  price: Record<Currency, number>;
  /** Phần trả trước: 1 = trả đủ một lần, 0.5 = chia 2 đợt 50/50. */
  depositShare: 1 | 0.5;
  /** Số tester Google Play (nếu có). */
  testers?: number;
  /** Gói muốn đẩy bán (gắn nhãn "Phổ biến"). */
  featured?: boolean;
  name: Localized;
  tagline: Localized;
  features: Localized[];
  guarantee: Localized;
}

const L = (vi: string, en: string): Localized => ({ vi, en });

export const PACKAGES: Record<PackageTier, PackageDef> = {
  gp_basic: {
    tier: 'gp_basic',
    group: 'googlePlay',
    service: 'Testing',
    platform: 'Android',
    price: { VND: 300_000, USD: 15 },
    depositShare: 1,
    testers: 12,
    name: L('Cơ bản', 'Basic'),
    tagline: L('Đủ điều kiện 12 tester × 14 ngày · kiểm tra lỗi cơ bản', 'Meet 12 testers × 14 days · basic error logging'),
    features: [
      L('12 tester thật trên thiết bị Android thực tế (14 ngày liên tục)', '12 real testers on physical Android devices (14 continuous days)'),
      L('Kiểm tra lỗi cơ bản: ghi nhận crash & lỗi hiển thị chính phát sinh', 'Basic bug check: log crashes & visible UI blockers during runs'),
      L('Dashboard theo dõi ngày X/14 và số tester hoạt động', 'Dashboard: day X/14 and active tester count'),
      L('Thay tester rời nhóm trong 24 giờ', 'Replace dropped testers within 24 hours'),
      L('Mẫu trả lời Production questionnaire', 'Production questionnaire answer template'),
    ],
    guarantee: L('Hoàn tiền nếu TE2SR để số tester tụt dưới 12', 'Refund if TE2SR lets testers drop below 12'),
  },
  gp_standard: {
    tier: 'gp_standard',
    group: 'googlePlay',
    service: 'Testing',
    platform: 'Android',
    price: { VND: 590_000, USD: 25 },
    depositShare: 0.5,
    testers: 12,
    featured: true,
    name: L('Tiêu chuẩn', 'Standard'),
    tagline: L('12 tester + phân tích lỗi chi tiết tăng tỉ lệ duyệt', '12 testers + detailed bug analysis for high approval odds'),
    features: [
      L('12 tester thật chạy theo kịch bản tính năng chính của app', '12 real testers following your core-feature test script'),
      L('Phân tích & kiểm tra lỗi chi tiết 2 lần/tuần (kèm ảnh + bước tái hiện)', 'Detailed bug & UI/UX analysis twice a week (screenshots + repro steps)'),
      L('Nhắc và kiểm chứng lại sau khi đẩy 1–2 bản vá lỗi trong kỳ test', 'Guidance & re-verification across 1–2 bug-fix updates'),
      L('Viết sẵn Production questionnaire theo dữ liệu kiểm thử thật của app', 'Production questionnaire custom-written from real test telemetry'),
    ],
    guarantee: L('Chạy lại miễn phí 1 lần nếu bị "More testing required"', 'One free re-run if Google says "More testing required"'),
  },
  gp_full: {
    tier: 'gp_full',
    group: 'googlePlay',
    service: 'Testing',
    platform: 'Android',
    price: { VND: 990_000, USD: 39 },
    depositShare: 0.5,
    testers: 12,
    name: L('Trọn gói Production', 'Production Done-for-you'),
    tagline: L('12 tester ưu tiên + phân tích lỗi Play Vitals tới khi lên Production', '12 priority testers + deep Play Vitals analysis until Production'),
    features: [
      L('12 tester ưu tiên thay thế trong 12 giờ + toàn bộ quyền lợi Tiêu chuẩn', '12 priority testers (12h replacement) + everything in Standard'),
      L('Phân tích lỗi chuyên sâu Play Vitals (Crash/ANR), hiệu năng & rà chính sách Data safety / target API', 'Deep Play Vitals crash/ANR analysis, performance log & Data safety/API audit'),
      L('Kiểm chứng lại toàn bộ bản sửa lỗi trước khi nộp Production', 'Full verification of every bug-fix release before submission'),
      L('Rà soát questionnaire và hỗ trợ nộp Production trọn quy trình', 'Questionnaire review and end-to-end production submission support'),
      L('Hướng dẫn xin đánh giá đúng chuẩn bằng In-App Review API', 'Policy-compliant rating prompts with the In-App Review API'),
    ],
    guarantee: L('Chạy lại tới khi được cấp Production (tối đa 2 lần)', 'Re-runs until production is granted (up to 2)'),
  },
  ios_guide: {
    tier: 'ios_guide',
    group: 'appStore',
    service: 'Publishing',
    platform: 'iOS',
    price: { VND: 790_000, USD: 35 },
    depositShare: 1,
    name: L('iOS Hướng dẫn', 'iOS Guided'),
    tagline: L('Bạn tự nộp, TE2SR rà soát từng bước', 'You submit, we review every step'),
    features: [
      L('Checklist nộp App Store theo App Review Guidelines', 'App Store submission checklist per App Review Guidelines'),
      L('Rà soát metadata, ảnh chụp màn hình và privacy labels', 'Review of metadata, screenshots and privacy labels'),
      L('Hướng dẫn submit qua gọi chia sẻ màn hình', 'Guided submission over a screen-share call'),
    ],
    guarantee: L('Hỗ trợ đọc và trả lời phản hồi reject lần đầu', 'Help reading and answering the first rejection'),
  },
  ios_full: {
    tier: 'ios_full',
    group: 'appStore',
    service: 'Publishing',
    platform: 'iOS',
    price: { VND: 1_990_000, USD: 89 },
    depositShare: 0.5,
    featured: true,
    name: L('iOS Trọn gói', 'iOS Done-for-you'),
    tagline: L('TE2SR cấu hình và nộp App Store giúp bạn', 'We configure and submit to the App Store'),
    features: [
      L('Cấu hình App Store Connect, certificate và signing', 'App Store Connect, certificate and signing setup'),
      L('Ảnh chụp màn hình đúng kích thước iPhone/iPad', 'Screenshots in every required iPhone/iPad size'),
      L('Khai báo privacy labels, độ tuổi, mã hoá xuất khẩu', 'Privacy labels, age rating and export compliance'),
      L('Phân phối TestFlight và nộp duyệt', 'TestFlight distribution and review submission'),
    ],
    guarantee: L('Xử lý reject 2 vòng (metadata và cấu hình)', 'Two rounds of rejection handling (metadata & configuration)'),
  },
  combo: {
    tier: 'combo',
    group: 'combo',
    service: 'Publishing',
    platform: 'Both',
    price: { VND: 2_290_000, USD: 99 },
    depositShare: 0.5,
    featured: true,
    name: L('Ra mắt 2 store', 'Launch on both stores'),
    tagline: L('Google Play Tiêu chuẩn + iOS Trọn gói', 'Google Play Standard + iOS Done-for-you'),
    features: [
      L('Toàn bộ gói Google Play Tiêu chuẩn', 'Everything in Google Play Standard'),
      L('Toàn bộ gói iOS Trọn gói', 'Everything in iOS Done-for-you'),
      L('Một đầu mối hỗ trợ cho cả 2 store', 'One point of contact for both stores'),
    ],
    guarantee: L('Tiết kiệm 290.000đ so với mua lẻ', 'Save $15 vs. buying separately'),
  },
  combo_pro: {
    tier: 'combo_pro',
    group: 'combo',
    service: 'Publishing',
    platform: 'Both',
    price: { VND: 2_590_000, USD: 115 },
    depositShare: 0.5,
    name: L('Ra mắt 2 store Pro', 'Launch on both stores Pro'),
    tagline: L('Google Play Trọn gói + iOS Trọn gói', 'Google Play Done-for-you + iOS Done-for-you'),
    features: [
      L('Toàn bộ gói Google Play Trọn gói Production', 'Everything in Google Play Production Done-for-you'),
      L('Toàn bộ gói iOS Trọn gói', 'Everything in iOS Done-for-you'),
      L('Ưu tiên xếp lịch và hỗ trợ', 'Priority scheduling and support'),
    ],
    guarantee: L('Tiết kiệm 390.000đ so với mua lẻ', 'Save $13 vs. buying separately'),
  },
  mkt_launch: {
    tier: 'mkt_launch',
    group: 'marketing',
    service: 'Marketing',
    platform: 'Both',
    price: { VND: 990_000, USD: 45 },
    depositShare: 0.5,
    name: L('Launch ASO Kit', 'Launch ASO Kit'),
    tagline: L('Tối ưu Store & bộ tài nguyên ra mắt app', 'Store ASO & launch creative kit'),
    features: [
      L('Nghiên cứu 30+ từ khoá ASO & phân tích 5 đối thủ cùng ngách', '30+ ASO keyword research & top-5 competitor audit'),
      L('Viết tiêu đề, subtitle & mô tả chuẩn Store song ngữ VI/EN', 'ASO-ready title, subtitle & description copy (VI/EN)'),
      L('Thiết kế 6 screenshot chuẩn iOS/Android + banner ra mắt social', '6 iOS/Android Store screenshots + social launch banner'),
      L('Hướng dẫn tích hợp In-App Review API hợp lệ (không review ảo)', 'Policy-compliant In-App Review API setup guide'),
    ],
    guarantee: L('Bàn giao file gốc + tối ưu lại 1 vòng sau 14 ngày', 'Source files delivered + 1 post-launch refinement after 14 days'),
  },
  mkt_growth: {
    tier: 'mkt_growth',
    group: 'marketing',
    service: 'Marketing',
    platform: 'Both',
    price: { VND: 1_990_000, USD: 89 },
    depositShare: 0.5,
    featured: true,
    name: L('Growth & Community Seeding', 'Growth & Community Seeding'),
    tagline: L('ASO nâng cao, video promo & ra mắt cộng đồng thật', 'Advanced ASO, demo video & organic community launch'),
    features: [
      L('Toàn bộ gói Launch ASO Kit + bản địa hoá 4 ngôn ngữ', 'Everything in Launch ASO Kit + 4-language localization'),
      L('1 video promo dọc 30–45s dựng bằng Remotion/OpenMontage (Shorts/Reels/TikTok) + landing page app', 'One 30–45s vertical promo video rendered with Remotion/OpenMontage + app promo landing page'),
      L('Lộ trình seeding cộng đồng thật (Product Hunt, Reddit, Dev groups)', 'Organic launch seeding (Product Hunt, Reddit & dev groups)'),
      L('Báo cáo lượt hiển thị & tỉ lệ chuyển đổi Store trong 14 ngày đầu', '14-day store impression & conversion tracking report'),
    ],
    guarantee: L('100% lưu lượng tự nhiên — cam kết bàn giao đủ hạng mục đúng hẹn', '100% organic reach — full deliverable & timeline guarantee'),
  },
  mkt_ads: {
    tier: 'mkt_ads',
    group: 'marketing',
    service: 'Marketing',
    platform: 'Both',
    price: { VND: 3_490_000, USD: 149 },
    depositShare: 0.5,
    name: L('Full Ads & Launch', 'Full Ads & Launch'),
    tagline: L('Chiến dịch ra mắt toàn diện + cài đặt Google & Apple Ads', 'Full launch campaign + Google App & Apple Search Ads'),
    features: [
      L('Toàn bộ quyền lợi gói Growth & Community Seeding', 'Everything in Growth & Community Seeding'),
      L('Thiết lập Google App Campaigns & Apple Search Ads theo quốc gia mục tiêu', 'Google App Campaigns & Apple Search Ads geo-targeted setup'),
      L('Cài đo lường chuyển đổi (Firebase/SKAdNetwork) & 3 mẫu quảng cáo A/B', 'Conversion tracking setup + 3 A/B ad creative variants'),
      L('Theo dõi & tối ưu CPI/ROAS liên tục trong 14 ngày đầu', '14-day active CPI/ROAS optimization & reporting'),
    ],
    guarantee: L('Phí dịch vụ tách biệt ngân sách ads — tối ưu trực tiếp 14 ngày đầu', 'Service fee separate from ad spend — 14 days of live tuning'),
  },
};

export const PACKAGE_GROUPS: Record<PackageGroup, PackageTier[]> = {
  googlePlay: ['gp_basic', 'gp_standard', 'gp_full'],
  appStore: ['ios_guide', 'ios_full'],
  combo: ['combo', 'combo_pro'],
  marketing: ['mkt_launch', 'mkt_growth', 'mkt_ads'],
};

export const ALL_TIERS = Object.keys(PACKAGES) as PackageTier[];

/** Gói chọn sẵn khi khách bấm "Đặt" mà chưa chọn gói cụ thể. */
export const DEFAULT_TIER: Record<PackageService, PackageTier> = {
  Testing: 'gp_standard',
  Publishing: 'ios_full',
  Marketing: 'mkt_growth',
};

/** Dịch vụ bổ sung — hiện chỉ hiển thị; khách ghi vào phần ghi chú khi đặt. */
export interface AddonDef {
  id: string;
  price: Record<Currency, number>;
  /** Giá "từ" (báo giá theo phạm vi). */
  from?: boolean;
  name: Localized;
}

export const ADDONS: AddonDef[] = [
  { id: 'extra_testers', price: { VND: 80_000, USD: 4 }, name: L('+5 tester', '+5 testers') },
  { id: 'questionnaire', price: { VND: 150_000, USD: 7 }, name: L('Viết/sửa Production questionnaire (bạn đã tự test)', 'Write/fix your production questionnaire (self-tested apps)') },
  { id: 'rescue', price: { VND: 450_000, USD: 19 }, name: L('Cứu hộ "More testing required": chạy lại 14 ngày + questionnaire', '"More testing required" rescue: 14-day re-run + questionnaire') },
  { id: 'privacy', price: { VND: 200_000, USD: 9 }, name: L('Trang Privacy Policy + điền Data safety form', 'Privacy policy page + Data safety form') },
  { id: 'listing', price: { VND: 500_000, USD: 25 }, from: true, name: L('Bộ store listing: mô tả VI/EN, 4–8 ảnh chụp màn hình', 'Store listing kit: VI/EN copy, 4–8 screenshots') },
  { id: 'org_account', price: { VND: 300_000, USD: 12 }, name: L('Tư vấn tài khoản Tổ chức (D-U-N-S), được miễn 12×14', 'Organization account (D-U-N-S) consulting — exempt from 12×14') },
  { id: 'ios_rescue', price: { VND: 1_500_000, USD: 69 }, from: true, name: L('Cứu hộ app iOS bị reject', 'iOS rejection rescue') },
];

/** Gói theo tháng cho studio/agency — báo giá qua chat. */
export interface StudioPlanDef {
  id: string;
  appsPerMonth: number;
  price: Record<Currency, number>;
  name: Localized;
  perks: Localized;
}

export const STUDIO_PLANS: StudioPlanDef[] = [
  { id: 'studio5', appsPerMonth: 5, price: { VND: 1_250_000, USD: 55 }, name: L('Studio 5', 'Studio 5'), perks: L('5 lượt gói Cơ bản/tháng, dashboard nhiều app', '5 Basic runs/month, multi-app dashboard') },
  { id: 'studio10', appsPerMonth: 10, price: { VND: 2_200_000, USD: 95 }, name: L('Studio 10', 'Studio 10'), perks: L('10 lượt/tháng, hỗ trợ Zalo riêng, hoá đơn tổng', '10 runs/month, dedicated chat support, single invoice') },
];

// ── Helpers ─────────────────────────────────────────────────────

export function isPackageTier(x: unknown): x is PackageTier {
  return typeof x === 'string' && x in PACKAGES;
}

export function isCurrency(x: unknown): x is Currency {
  return x === 'VND' || x === 'USD';
}

/** Tiếng Việt → VND, các ngôn ngữ khác → USD. */
export function currencyForLang(lang: string): Currency {
  return lang === 'vi' ? 'VND' : 'USD';
}

export function pick(text: Localized, lang: string): string {
  return lang === 'vi' ? text.vi : text.en;
}

export function priceOf(tier: PackageTier, currency: Currency): number {
  return PACKAGES[tier].price[currency];
}

/** Phần trả trước của đơn. Đơn cũ không có gói → chia 50/50 như trước. */
export function depositShareOf(tier: PackageTier | null | undefined): 1 | 0.5 {
  return tier && isPackageTier(tier) ? PACKAGES[tier].depositShare : 0.5;
}

/** Chỉ những đơn Android Closed Testing hoặc combo 2 store mới cần 12×14 & Google Group. */
export function needsClosedTesting(
  serviceType: string,
  platform: string,
  packageTier?: PackageTier | null,
): boolean {
  if (serviceType === 'Testing') return platform === 'Android' || platform === 'Both';
  if (serviceType === 'Publishing') {
    if (packageTier && isPackageTier(packageTier)) {
      return packageTier === 'combo' || packageTier === 'combo_pro';
    }
    return platform === 'Android' || platform === 'Both';
  }
  return false;
}

const CLOSED_TESTING_ONLY_ADDONS = new Set(['extra_testers', 'questionnaire', 'rescue', 'org_account']);

/** Lọc các add-on hợp lệ theo gói/dịch vụ đang chọn. */
export function isAddonCompatible(
  addonId: string,
  serviceType: string,
  platform: string,
  packageTier?: PackageTier | null,
): boolean {
  if (CLOSED_TESTING_ONLY_ADDONS.has(addonId)) {
    return needsClosedTesting(serviceType, platform, packageTier);
  }
  return true;
}

function groupThousands(n: number, sep: string): string {
  return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, sep);
}

/**
 * Định dạng tiền cố định (không dùng toLocaleString) để HTML render sẵn
 * và lúc hydrate luôn khớp nhau.
 */
export function formatMoney(amount: number, currency: Currency): string {
  if (currency === 'VND') return `${groupThousands(amount, '.')}đ`;
  return `$${amount % 1 === 0 ? amount.toFixed(0) : amount.toFixed(2)}`;
}

/** Giá thấp nhất (gói Cơ bản) — dùng cho JSON-LD và nội dung SEO. */
export const MIN_PRICE: Record<Currency, number> = {
  VND: Math.min(...ALL_TIERS.map((t) => PACKAGES[t].price.VND)),
  USD: Math.min(...ALL_TIERS.map((t) => PACKAGES[t].price.USD)),
};
