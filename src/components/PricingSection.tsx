'use client';

import React, { useState, useEffect, useId } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { motionTokens } from '@/lib/motionTokens';
import { RevealGrid, RevealItem } from '@/components/motion/MotionPrimitives';
import {
  ADDONS,
  PACKAGES,
  PACKAGE_GROUPS,
  STUDIO_PLANS,
  currencyForLang,
  formatMoney,
  pick,
  type Currency,
  type PackageGroup,
  type PackageTier,
} from '@/lib/pricing';
import { useLanguage } from '@/lib/i18n/language-context';
import type { ServiceType } from '@/lib/types';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';
import { CheckCircle, CreditCard, ShieldCheck, Layers, Plus, PhoneCall } from 'lucide-react';

interface PricingSectionProps {
  groups?: PackageGroup[];
  showAddonsAndStudio?: boolean;
  showEnterprise?: boolean;
  onSelectTier: (tier: PackageTier, currency: Currency) => void;
  onContactQuote?: (service?: ServiceType) => void;
  heading?: string;
  subheading?: string;
}

export const PricingSection: React.FC<PricingSectionProps> = ({
  groups = ['googlePlay', 'appStore', 'combo', 'marketing'],
  showAddonsAndStudio = true,
  showEnterprise = true,
  onSelectTier,
  onContactQuote,
  heading,
  subheading,
}) => {
  const { lang, t } = useLanguage();
  const vi = lang === 'vi';
  const reduce = useReducedMotion();
  const uid = useId().replace(/:/g, '');
  const [currencyOverride, setCurrencyOverride] = useState<Currency | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<'all' | PackageGroup>(
    groups.length > 1 ? 'all' : groups[0] ?? 'googlePlay',
  );

  useEffect(() => {
    setCurrencyOverride(null);
  }, [lang]);

  useEffect(() => {
    if (groups.length === 1) {
      setSelectedCategory(groups[0]);
    }
  }, [groups]);

  const currency: Currency = currencyOverride ?? currencyForLang(lang);
  const isVnd = currency === 'VND';
  const minBasicTxt = isVnd ? '300.000đ' : '$15';
  const maxSaveTxt = isVnd ? '390.000đ' : '$15';

  const groupMeta: Record<PackageGroup, { short: string; title: string; subtitle: string }> = {
    googlePlay: {
      short: 'Google Play 12×14',
      title: vi ? 'Google Play Closed Testing (12 tester × 14 ngày & phân tích lỗi)' : 'Google Play Closed Testing (12 testers × 14 days & bug analysis)',
      subtitle: vi
        ? `Cả 3 gói đều đủ 12 tester thật × 14 ngày từ ${minBasicTxt} — khác nhau ở mức độ phân tích kiểm tra lỗi (cơ bản → chi tiết 2 lần/tuần → Play Vitals) và bảo hành.`
        : `All 3 tiers include 12 real testers × 14 days from ${minBasicTxt}, scaled by bug & crash analysis depth (basic check → twice-weekly reports → Play Vitals audit).`,
    },
    appStore: {
      short: vi ? 'App Store (iOS)' : 'App Store iOS',
      title: vi ? 'Đăng tải App Store (iOS)' : 'App Store Publishing (iOS)',
      subtitle: vi
        ? 'Tự nộp có kỹ sư rà soát hoặc giao trọn gói cấu hình, ảnh chụp màn hình và xử lý reject.'
        : 'Guided review or full App Store Connect setup, screenshots and rejection handling.',
    },
    combo: {
      short: vi ? 'Combo 2 Store' : 'Dual-Store Combo',
      title: vi ? 'Combo Ra Mắt 2 Store (Android + iOS)' : 'Dual-Store Launch Combos (Android + iOS)',
      subtitle: vi
        ? `Tiết kiệm tới ${maxSaveTxt} so với mua lẻ — một đầu mối lo từ closed testing tới ngày app live cả hai store.`
        : `Save up to ${maxSaveTxt} vs. separate plans — one team taking your app live on Google Play and App Store.`,
    },
    marketing: {
      short: vi ? 'Marketing & ASO' : 'Marketing & ASO',
      title: vi ? 'Marketing & Tăng Trưởng App (ASO, Seeding & Ads)' : 'App Marketing & Growth (ASO, Seeding & Ads)',
      subtitle: vi
        ? 'Tối ưu ASO, video promo, seeding cộng đồng thật và cài đặt Google/Apple Ads — không dùng bot hay review ảo. Ngân sách ads khách tự trả trực tiếp cho hãng.'
        : 'Store ASO, launch video, organic community seeding & ad setup — zero bots or fake reviews. Ad spend is paid directly to Google/Apple.',
    },
  };

  const visibleGroups =
    groups.length > 1 && selectedCategory !== 'all'
      ? groups.filter((g) => g === selectedCategory)
      : groups;

  return (
    <div className="space-y-10">
      {/* Header + Category + Currency Switchers */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <Badge tone="neutral" className="bg-white border-slate-300 uppercase tracking-wider">
            {t('home_pricing_chip')}
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold font-display text-slate-900 leading-[1.15]">
            {heading ?? t('pricing_heading')}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            {subheading ??
              (vi
                ? `Từ ${minBasicTxt} cho gói Cơ bản. Không phí ẩn — khách tự trả phí tài khoản Google ($25) và Apple ($99/năm) trực tiếp cho hãng.`
                : `Starting at ${minBasicTxt} for Basic closed testing. Developer platform fees ($25 Google / $99/yr Apple) are paid directly to the stores.`)}
          </p>
        </div>

        {/* Currency Switcher */}
        <div
          className="inline-flex items-center gap-1 p-1 rounded-full bg-white border border-slate-300 shadow-sm self-start lg:self-end shrink-0"
          role="group"
          aria-label={vi ? 'Đơn vị tiền tệ' : 'Currency'}
        >
          {(['VND', 'USD'] as Currency[]).map((cur) => {
            const active = currency === cur;
            return (
              <button
                key={cur}
                type="button"
                aria-pressed={active}
                onClick={() => setCurrencyOverride(cur)}
                className={`relative px-4 py-2 min-h-[40px] rounded-full text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                  active ? 'text-white' : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={`pricing-currency-${uid}`}
                    transition={motionTokens.spring.tactile}
                    className="absolute inset-0 rounded-full bg-navy-900"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10 font-mono">{cur === 'VND' ? '🇻🇳 VND' : '🌐 USD'}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Filter Tabs when multi-group */}
      {groups.length > 1 && (
        <div
          role="tablist"
          aria-label={vi ? 'Nhóm dịch vụ' : 'Pricing categories'}
          className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
            className={`relative shrink-0 px-4 py-2.5 min-h-[44px] rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:shadow-focus ${
              selectedCategory === 'all'
                ? 'text-white border-navy-900'
                : 'bg-white border-slate-200 text-slate-700 hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            {selectedCategory === 'all' && (
              <motion.span
                layoutId={`pricing-cat-${uid}`}
                transition={motionTokens.spring.tactile}
                className="absolute inset-0 rounded-xl bg-navy-900 shadow-sm"
                aria-hidden="true"
              />
            )}
            <span className="relative z-10">{vi ? 'Tất cả dịch vụ (Testing · Store · Marketing)' : 'All Plans (Testing · Publishing · Marketing)'}</span>
          </button>
          {groups.map((grp) => {
            const active = selectedCategory === grp;
            return (
              <button
                key={grp}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(grp)}
                className={`relative shrink-0 px-4 py-2.5 min-h-[44px] rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:shadow-focus ${
                  active
                    ? 'text-white border-brand-600'
                    : 'bg-white border-slate-200 text-slate-700 hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={`pricing-cat-${uid}`}
                    transition={motionTokens.spring.tactile}
                    className="absolute inset-0 rounded-xl bg-brand-600 shadow-sm"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{groupMeta[grp].short}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Package Groups */}
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedCategory}
          initial={reduce ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: motionTokens.duration.fast, ease: motionTokens.easing.smooth }}
          className="space-y-12"
        >
          {visibleGroups.map((groupKey) => {
            const tiers = PACKAGE_GROUPS[groupKey];
            const meta = groupMeta[groupKey];
            const gridCols = tiers.length === 3 ? 'grid-cols-1 md:grid-cols-3' : 'grid-cols-1 md:grid-cols-2';
            return (
              <div key={groupKey} className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-200 pb-3">
                  <div>
                    <h3 className="text-xl sm:text-2xl font-bold font-display text-slate-900">
                      {meta.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                      {meta.subtitle}
                    </p>
                  </div>
                </div>

                <RevealGrid className={`grid ${gridCols} gap-6 items-stretch pt-2`}>
                  {tiers.map((tierId) => {
                    const pkg = PACKAGES[tierId];
                    const amount = pkg.price[currency];
                    const singlePay = pkg.depositShare === 1;
                    const featured = Boolean(pkg.featured);

                    return (
                      <RevealItem key={tierId} className="flex">
                        <article
                          className={`relative w-full bg-white rounded-2xl p-6 sm:p-7 flex flex-col justify-between space-y-6 transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-1 ${
                            featured
                              ? 'border-2 border-brand-600 shadow-md'
                              : 'border border-slate-200 shadow-sm hover:border-slate-300 hover:shadow-md'
                          }`}
                        >
                          {featured && (
                            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10">
                              <span className="inline-block px-3.5 py-1 rounded-full bg-brand-600 text-white text-xs font-semibold tracking-wide whitespace-nowrap">
                                {vi ? 'Đề xuất · Phổ biến nhất' : 'Most Popular'}
                              </span>
                            </div>
                          )}

                          <div className="space-y-4 pt-1">
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <p className={`text-xs font-bold uppercase tracking-wider ${featured ? 'text-brand-700' : 'text-slate-700'}`}>
                                  {pick(pkg.name, lang)}
                                </p>
                                {pkg.testers ? (
                                  <span className="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 font-mono text-xs font-semibold text-slate-800">
                                    {pkg.testers} testers
                                  </span>
                                ) : null}
                              </div>

                              <div className="flex items-baseline gap-2 flex-wrap">
                                <span className="text-4xl sm:text-5xl font-extrabold font-display tabular-nums text-slate-900">
                                  {formatMoney(amount, currency)}
                                </span>
                                <span className="text-xs text-slate-600 font-semibold">
                                  / {pkg.service === 'Marketing'
                                    ? (vi ? 'chiến dịch' : 'campaign')
                                    : pkg.platform === 'Both'
                                      ? (vi ? '2 store' : '2 stores')
                                      : 'app'}
                                </span>
                              </div>

                              <p className="text-xs text-slate-600 font-medium">
                                {pick(pkg.tagline, lang)}
                              </p>

                              <div className="pt-1">
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-brand-50 border border-brand-200 text-brand-700 text-xs font-semibold">
                                  <CreditCard className="w-3.5 h-3.5 shrink-0" aria-hidden />
                                  {singlePay
                                    ? (vi ? 'Thanh toán 100% trước' : '100% upfront')
                                    : (vi
                                        ? `2 đợt: ${formatMoney(amount / 2, currency)} + ${formatMoney(amount / 2, currency)}`
                                        : `2 steps: ${formatMoney(amount / 2, currency)} + ${formatMoney(amount / 2, currency)}`)}
                                </span>
                              </div>
                            </div>

                            <div className="border-t border-slate-200" />

                            <ul className="space-y-2.5 text-xs text-slate-800 font-medium">
                              {pkg.features.map((feat, idx) => (
                                <li key={idx} className="flex items-start gap-2.5">
                                  <CheckCircle className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" aria-hidden />
                                  <span>{pick(feat, lang)}</span>
                                </li>
                              ))}
                            </ul>

                            <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-2 text-xs text-emerald-800 font-semibold">
                              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden />
                              <span>
                                {tierId === 'combo'
                                  ? vi
                                    ? `Tiết kiệm ${isVnd ? '290.000đ' : '$15'} so với mua lẻ`
                                    : `Save ${isVnd ? '290.000đ' : '$15'} vs. buying separately`
                                  : tierId === 'combo_pro'
                                    ? vi
                                      ? `Tiết kiệm ${isVnd ? '390.000đ' : '$13'} so với mua lẻ`
                                      : `Save ${isVnd ? '390.000đ' : '$13'} vs. buying separately`
                                    : pick(pkg.guarantee, lang)}
                              </span>
                            </div>
                          </div>

                          <Button
                            variant={featured ? 'primary' : 'secondary'}
                            size="md"
                            cta={featured}
                            onClick={() => onSelectTier(tierId, currency)}
                            className="w-full"
                          >
                            {vi ? `Chọn gói ${pick(pkg.name, lang)}` : `Choose ${pick(pkg.name, lang)}`}
                          </Button>
                        </article>
                      </RevealItem>
                    );
                  })}
                </RevealGrid>
              </div>
            );
          })}
        </motion.div>
      </AnimatePresence>

      {/* Studio Plans + Add-ons + Enterprise */}
      {showAddonsAndStudio && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
          {/* Add-ons */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <Plus className="w-5 h-5 text-brand-600 shrink-0" aria-hidden />
              <h3 className="text-lg font-bold text-slate-900 font-display">
                {vi ? 'Dịch vụ bổ sung (Add-ons)' : 'Optional Add-ons'}
              </h3>
            </div>
            <p className="text-xs text-slate-600 font-medium">
              {vi
                ? 'Chọn thêm trực tiếp trong form đặt đơn, hoặc nhắn kỹ sư khi app cần hỗ trợ riêng.'
                : 'Select fixed add-ons right inside the order form, or message our team for custom scope.'}
            </p>
            <ul className="divide-y divide-slate-200 text-xs">
              {ADDONS.map((addon) => (
                <li key={addon.id} className="py-2.5 flex items-center justify-between gap-3">
                  <span className="font-medium text-slate-800">{pick(addon.name, lang)}</span>
                  <span className="shrink-0 font-mono font-bold text-slate-900 tabular-nums">
                    {addon.from ? (vi ? 'Từ ' : 'From ') : ''}
                    {formatMoney(addon.price[currency], currency)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Studio + Enterprise */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-brand-600 shrink-0" aria-hidden />
                <h3 className="text-lg font-bold text-slate-900 font-display">
                  {vi ? 'Gói Studio / Agency (theo tháng)' : 'Studio & Agency Monthly Plans'}
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {STUDIO_PLANS.map((sp) => (
                  <div key={sp.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-bold text-slate-900">{pick(sp.name, lang)}</span>
                      <span className="font-mono text-base font-bold text-brand-700 tabular-nums">
                        {formatMoney(sp.price[currency], currency)}
                        <span className="text-xs font-sans font-medium text-slate-600">{vi ? '/tháng' : '/mo'}</span>
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">{pick(sp.perks, lang)}</p>
                  </div>
                ))}
              </div>
              <p className="text-xs text-slate-600">
                {vi
                  ? 'Lượt chưa dùng được cộng dồn tối đa 1 tháng. Hỗ trợ hoá đơn tổng cho agency.'
                  : 'Unused runs roll over up to 1 month. Consolidated invoicing included.'}
              </p>
            </div>

            {showEnterprise && (
              <div className="bg-navy-950 bg-navy-grid text-white rounded-2xl p-6 shadow-md border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-300 uppercase tracking-wider">
                    <PhoneCall className="w-3.5 h-3.5" aria-hidden />
                    <span>{t('home_price_ent_label')}</span>
                  </div>
                  <h3 className="text-lg font-bold font-display">
                    {vi ? 'Đặt nhiều app, Studio hoặc sửa lỗi chuyên sâu?' : 'Multi-app, Studio or custom engineering?'}
                  </h3>
                  <p className="text-xs text-slate-300">
                    {vi
                      ? 'Hỗ trợ NDA, SLA, test theo quốc gia chỉ định và báo giá riêng trong 24 giờ.'
                      : 'NDA, SLA, geo-targeted testers and custom quotes within 24 hours.'}
                  </p>
                </div>
                {onContactQuote && (
                  <button
                    type="button"
                    onClick={() => onContactQuote('AppDevelopment')}
                    className="shrink-0 h-11 px-5 rounded-xl bg-white text-slate-900 hover:bg-brand-50 font-semibold text-xs whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-navy-950"
                  >
                    {t('home_price_ent_btn')}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
