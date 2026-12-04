'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Card } from '@/components/ui/Card';
import { FaqSection } from '@/components/FaqSection';
import { RevealGrid, RevealItem, ScrollProgressBar } from '@/components/motion/MotionPrimitives';
import { PricingSection } from '@/components/PricingSection';
import { ServiceHeroSplit } from '@/components/redesign/ServiceHeroSplit';
import { useLanguage } from '@/lib/i18n/language-context';
import { ADDONS, PACKAGES, currencyForLang, formatMoney, pick, type Currency, type PackageTier } from '@/lib/pricing';
import type { ServiceType } from '@/lib/types';
import { TrendingUp, Globe, ShieldCheck, Sparkles } from 'lucide-react';

const OrderModal = dynamic(
  () => import('@/components/OrderModal').then((m) => m.OrderModal),
  { ssr: false },
);

export default function PromotionPageClient() {
  const { lang, t } = useLanguage();
  const vi = lang === 'vi';
  const cur = currencyForLang(lang);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<ServiceType>('Marketing');
  const [selectedTier, setSelectedTier] = useState<PackageTier | undefined>('mkt_growth');
  const [selectedCurrency, setSelectedCurrency] = useState<Currency>(currencyForLang(lang));

  const handleSelectTier = (tier: PackageTier, selectedCur: Currency) => {
    setSelectedService(PACKAGES[tier].service);
    setSelectedTier(tier);
    setSelectedCurrency(selectedCur);
    setIsOrderModalOpen(true);
  };

  const handleContactQuote = (svc: ServiceType = 'AppSEO') => {
    setSelectedService(svc);
    setSelectedTier(undefined);
    setSelectedCurrency(currencyForLang(lang));
    setIsOrderModalOpen(true);
  };

  const features = [
    { icon: TrendingUp, title: t('svcr_feature1_title'), desc: t('svcr_feature1_desc') },
    { icon: Sparkles, title: t('svcr_feature2_title'), desc: t('svcr_feature2_desc') },
    { icon: Globe, title: t('svcr_feature3_title'), desc: t('svcr_feature3_desc') },
  ];

  const asoAddons = ADDONS.filter((a) => ['listing', 'privacy', 'org_account', 'ios_rescue'].includes(a.id));

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans">
      <ScrollProgressBar />
      <Navbar />

      <main id="main-content" className="flex-1">
        <ServiceHeroSplit
          breadcrumb={vi ? 'Trang chủ / Dịch vụ / Marketing & Tối ưu ASO' : 'Home / Services / App Marketing & ASO'}
          badgeIcon={<TrendingUp className="w-4 h-4" aria-hidden />}
          badgeText={t('svcr_badge')}
          title={t('svcr_h1')}
          subtitle={t('svcr_intro')}
          primaryCtaLabel={t('svcr_cta')}
          onPrimaryCta={() => handleSelectTier('mkt_growth', currencyForLang(lang))}
          secondaryHref="/services/testing"
          secondaryLabel={vi ? 'Closed testing từ 300.000đ' : 'Closed testing from $15'}
          kpis={[
            { value: '30+', label: vi ? 'Bộ từ khóa ASO phân tích' : 'Researched ASO keywords', accentClass: 'text-brand-600' },
            { value: '6 Screens', label: vi ? 'Bộ ảnh Store tối ưu tỷ lệ cài' : 'Store screenshot frames', accentClass: 'text-navy-900' },
            { value: '0 Bots', label: vi ? 'Không mua bán review ảo' : 'Zero fake reviews', accentClass: 'text-emerald-700' },
          ]}
          imageSrc="/images/service-aso-growth.webp"
          imageAlt={vi ? 'Minh họa tối ưu hóa ASO và tăng trưởng lượt cài ứng dụng trên Store' : 'Isometric analytics bars and app storefront growth illustration'}
          checklistTitle={vi ? 'DANH MỤC TĂNG TRƯỞNG CHUẨN CHÍNH SÁCH' : 'COMPLIANT GROWTH DELIVERABLES'}
          checklistBadge={vi ? 'An toàn tài khoản' : 'Policy Safe'}
          checklist={[
            { label: vi ? 'Nghiên cứu từ khóa ASO & đối thủ' : 'ASO Keyword & Competitor Audit', status: vi ? '30+ từ khóa' : '30+ Keywords' },
            { label: vi ? 'Thiết kế 6 ảnh chụp & video 30–45s' : '6 Store Screenshots & Launch Video', status: vi ? 'Bao gồm' : 'Included' },
            { label: vi ? 'Hướng dẫn In-App Review API chuẩn' : 'Official In-App Review API Setup', status: vi ? 'Hợp lệ' : 'Store-Compliant' },
          ]}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
          {/* Features */}
          <section aria-label={vi ? 'Hạng mục ASO' : 'ASO services'}>
            <RevealGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {features.map((f, i) => {
                const Icon = f.icon;
                return (
                  <RevealItem key={i} className="h-full">
                    <Card interactive className="space-y-4 h-full">
                      <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-700 border border-brand-200 flex items-center justify-center">
                        <Icon className="w-6 h-6" aria-hidden />
                      </div>
                      <h2 className="text-lg font-bold text-slate-900">{f.title}</h2>
                      <p className="text-sm text-slate-600 leading-relaxed">{f.desc}</p>
                    </Card>
                  </RevealItem>
                );
              })}
            </RevealGrid>
          </section>

          {/* App Marketing Packages */}
          <section id="pricing" className="bg-slate-50 border border-slate-200 rounded-3xl p-6 sm:p-10">
            <PricingSection
              groups={['marketing']}
              showAddonsAndStudio={false}
              showEnterprise={true}
              onSelectTier={handleSelectTier}
              onContactQuote={handleContactQuote}
              heading={vi ? 'Bảng Giá Gói Marketing Cho App' : 'App Marketing & Growth Packages'}
              subheading={
                vi
                  ? 'Chọn gói theo giai đoạn ra mắt — từ tối ưu ASO, video promo, seeding cộng đồng đến cài đặt Google & Apple Ads. Chia 2 đợt 50% + 50%.'
                  : 'Pick the tier that fits your launch stage — from ASO kit and community seeding to full Google & Apple Ads setup. Paid 50% + 50%.'
              }
            />
          </section>

          {/* Transparent pricing for ASO & Compliance packages */}
          <section className="bg-slate-50 border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="text-center space-y-1.5">
              <h2 className="text-2xl font-bold font-display text-slate-900">
                {vi ? 'Gói tối ưu ASO & hồ sơ Store tham khảo' : 'ASO & Store Listing Pricing'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                {vi
                  ? 'Chi phí rõ ràng theo từng hạng mục — báo giá chi tiết theo ngành hàng sau 24 giờ.'
                  : 'Clear itemised rates — exact scope confirmed within 24 hours.'}
              </p>
            </div>
            <RevealGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {asoAddons.map((addon) => (
                <RevealItem key={addon.id} className="h-full">
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between space-y-3 h-full hover:-translate-y-1 hover:border-slate-300 hover:shadow-md transition-[transform,box-shadow,border-color] duration-200">
                    <p className="text-xs font-bold text-slate-900 leading-snug">{pick(addon.name, lang)}</p>
                    <p className="font-mono text-2xl font-extrabold text-brand-700 tabular-nums">
                      {addon.from ? (vi ? 'Từ ' : 'From ') : ''}
                      {formatMoney(addon.price[cur], cur)}
                    </p>
                  </div>
                </RevealItem>
              ))}
            </RevealGrid>
          </section>

          {/* Policy compliance note */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-6 text-center space-y-1.5">
            <div className="inline-flex items-center gap-2 text-sm font-bold text-emerald-800">
              <ShieldCheck className="w-4 h-4 text-emerald-700" aria-hidden />
              <span>{t('svcr_bonus_line1')}</span>
            </div>
            <p className="text-xs text-emerald-800 font-medium">{t('svcr_bonus_line2')}</p>
          </div>
        </div>

        <FaqSection />
      </main>

      <Footer />

      {isOrderModalOpen && (
        <OrderModal
          isOpen={isOrderModalOpen}
          onClose={() => setIsOrderModalOpen(false)}
          initialService={selectedService}
          initialPlatform={selectedTier ? PACKAGES[selectedTier].platform : 'Both'}
          initialTier={selectedTier}
          initialCurrency={selectedCurrency}
        />
      )}
    </div>
  );
}
