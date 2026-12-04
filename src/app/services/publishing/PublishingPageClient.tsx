'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { PricingSection } from '@/components/PricingSection';
import { FaqSection } from '@/components/FaqSection';
import { ScrollProgressBar } from '@/components/motion/MotionPrimitives';
import { ServiceHeroSplit } from '@/components/redesign/ServiceHeroSplit';
import { motionTokens } from '@/lib/motionTokens';
import { useLanguage } from '@/lib/i18n/language-context';
import { PACKAGES, currencyForLang, type Currency, type PackageTier } from '@/lib/pricing';
import type { ServiceType } from '@/lib/types';
import { Rocket, CheckCircle2, ShieldCheck } from 'lucide-react';

const OrderModal = dynamic(
  () => import('@/components/OrderModal').then((m) => m.OrderModal),
  { ssr: false },
);

export default function PublishingPageClient() {
  const { lang, t } = useLanguage();
  const vi = lang === 'vi';
  const reduce = useReducedMotion();
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<ServiceType>('Publishing');
  const [selectedTier, setSelectedTier] = useState<PackageTier | undefined>('ios_full');
  const [selectedCurrency, setSelectedCurrency] = useState<Currency>(currencyForLang(lang));
  const [activeStep, setActiveStep] = useState(0);

  const handleSelectTier = (tier: PackageTier, cur: Currency) => {
    setSelectedService(PACKAGES[tier].service);
    setSelectedTier(tier);
    setSelectedCurrency(cur);
    setIsOrderModalOpen(true);
  };

  const handleContactQuote = (svc: ServiceType = 'AppDevelopment') => {
    setSelectedService(svc);
    setSelectedTier(undefined);
    setSelectedCurrency(currencyForLang(lang));
    setIsOrderModalOpen(true);
  };

  const steps = [
    {
      n: '01',
      title: t('svcp_step1_title'),
      desc: t('svcp_step1_desc'),
      sla: vi ? 'Rà soát bản build' : 'Pre-Flight Build Audit',
      items: vi
        ? ['Kiểm tra PrivacyInfo.xcprivacy & Provisioning', 'Kiểm tra targetSDK & ký ứng dụng AAB/IPA']
        : ['Verify PrivacyInfo.xcprivacy & provisioning profiles', 'Validate AAB/IPA signing & targetSDK levels'],
    },
    {
      n: '02',
      title: t('svcp_step2_title'),
      desc: t('svcp_step2_desc'),
      sla: vi ? 'Chuẩn bị Store Listing' : 'Store Metadata & Screens',
      items: vi
        ? ['Chuẩn hóa mô tả, ảnh chụp 6.7" / Android', 'Khai báo Data Safety & Age Rating đầy đủ']
        : ['Prepare App Store Connect & Play Store copy & screens', 'Complete Data Safety & Age Rating declarations'],
    },
    {
      n: '03',
      title: t('svcp_step3_title'),
      desc: t('svcp_step3_desc'),
      sla: vi ? 'Hồ sơ Review Guideline' : 'App Review Compliance',
      items: vi
        ? ['Chuẩn bị tài khoản demo & Review Notes rõ ràng', 'Phòng tránh lỗi Guideline 4.2 / 2.1 / Metadata']
        : ['Attach reviewer demo notes & Guideline 4.2/2.1 pack', 'Eliminate avoidable metadata rejections'],
    },
    {
      n: '04',
      title: t('svcp_step4_title'),
      desc: t('svcp_step4_desc'),
      sla: vi ? 'Phát hành & Giải trình' : 'Go Live & Rejection Defense',
      items: vi
        ? ['Theo dõi tiến độ duyệt trên hai hệ sinh thái', 'Hỗ trợ giải trình / kháng nghị nếu bị hỏi thêm']
        : ['Track App Review & Play review status end-to-end', 'Handle reviewer inquiries & appeal notes promptly'],
    },
  ];

  const currentStep = steps[activeStep];

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans">
      <ScrollProgressBar />
      <Navbar />

      <main id="main-content" className="flex-1">
        <ServiceHeroSplit
          breadcrumb={vi ? 'Trang chủ / Dịch vụ / Đăng tải App Store & Google Play' : 'Home / Services / App Publishing'}
          badgeIcon={<Rocket className="w-4 h-4" aria-hidden />}
          badgeText={t('svcp_badge')}
          title={t('svcp_h1')}
          subtitle={t('svcp_intro')}
          primaryCtaLabel={t('svcp_cta')}
          onPrimaryCta={() => handleSelectTier('ios_full', currencyForLang(lang))}
          secondaryHref="/services/testing"
          secondaryLabel={vi ? 'Closed testing từ 300.000đ' : 'Closed testing from $15'}
          kpis={[
            { value: '24–48h', label: vi ? 'Chuẩn bị hồ sơ nộp' : 'Submission prep', accentClass: 'text-brand-600' },
            { value: '50% + 50%', label: vi ? 'Chia 2 đợt thanh toán' : 'Split payment terms', accentClass: 'text-navy-900' },
            { value: 'iOS + Play', label: vi ? 'Hỗ trợ cả 2 Store' : 'Dual-store publishing', accentClass: 'text-emerald-700' },
          ]}
          imageSrc="/images/service-store-release.webp"
          imageAlt={vi ? 'Hình minh họa ứng dụng qua cổng phát hành App Store và Google Play' : 'Mobile app stepping through App Store and Google Play release gate'}
          checklistTitle={vi ? 'RÀ SOÁT TRƯỚC KHI NỘP DUYỆT' : 'PRE-SUBMISSION COMPLIANCE AUDIT'}
          checklistBadge={vi ? 'Chuẩn Guideline' : 'Review Ready'}
          checklist={[
            { label: vi ? 'Privacy Manifest & Quyền truy cập' : 'Privacy Manifest & Permissions', status: vi ? 'Kiểm tra' : 'Audited' },
            { label: vi ? 'Kiểm tra Apple Guideline 4.2 / Metadata' : 'Apple Guideline 4.2 & Metadata Check', status: vi ? 'Đạt chuẩn' : 'Compliant' },
            { label: vi ? 'Data Safety & Độ tuổi Play Console' : 'Play Data Safety & Age Rating', status: vi ? 'Đồng bộ' : 'Aligned' },
            { label: vi ? 'Ký build IPA / AAB & Tài khoản Demo' : 'IPA / AAB Signing & Demo Access', status: vi ? 'Sẵn sàng' : 'Verified' },
          ]}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
          {/* Interactive 4-Step Publishing Pipeline */}
          <section aria-label={vi ? 'Quy trình triển khai' : 'Publishing workflow'} className="space-y-8">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">
                {vi ? 'QUY TRÌNH ĐĂNG TẢI 4 BƯỚC' : '4-STEP PUBLISHING PIPELINE'}
              </p>
              <h2 className="text-2xl sm:text-4xl font-extrabold font-display text-slate-900 leading-[1.15]">
                {vi ? 'Quy trình đưa app lên Store minh bạch & an toàn' : 'Deterministic Publishing Workflow Without Blind Rejections'}
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div role="tablist" aria-label={vi ? '4 bước đăng tải' : '4 publishing steps'} className="lg:col-span-5 space-y-3">
                {steps.map((step, idx) => {
                  const selected = idx === activeStep;
                  return (
                    <button
                      key={step.n}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveStep(idx)}
                      className={`relative w-full text-left rounded-2xl p-4 sm:p-5 border transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                        selected
                          ? 'bg-white border-brand-600 shadow-md'
                          : 'bg-slate-50 border-slate-200 hover:bg-white hover:border-slate-300'
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="publishing-step-rail"
                          transition={motionTokens.spring.tactile}
                          className="absolute left-0 top-3 bottom-3 w-1 rounded-r-full bg-brand-600"
                          aria-hidden="true"
                        />
                      )}
                      <div className="flex items-start gap-3.5 pl-1.5">
                        <span
                          className={`font-mono text-sm font-semibold px-2.5 py-1 rounded-lg shrink-0 ${
                            selected ? 'bg-brand-600 text-white' : 'bg-white border border-slate-200 text-slate-700'
                          }`}
                        >
                          {step.n}
                        </span>
                        <div className="space-y-1">
                          <div className="font-bold text-slate-900 text-sm sm:text-base">{step.title}</div>
                          <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">{step.desc}</p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-7">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentStep.n}
                    initial={reduce ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: motionTokens.duration.fast, ease: motionTokens.easing.smooth }}
                    className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-md space-y-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                      <div className="space-y-1">
                        <span className="font-mono text-xs font-semibold text-brand-700">
                          {vi ? `BƯỚC ${currentStep.n}` : `STEP ${currentStep.n}`} · {currentStep.sla}
                        </span>
                        <h3 className="text-xl sm:text-2xl font-extrabold font-display text-slate-900">
                          {currentStep.title}
                        </h3>
                      </div>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700">
                        <ShieldCheck className="w-3.5 h-3.5" aria-hidden />
                        <span>{vi ? 'Bảo mật tài khoản Dev' : 'Direct Dev Access Only'}</span>
                      </span>
                    </div>

                    <p className="text-sm sm:text-base text-slate-700 leading-relaxed max-w-[65ch]">
                      {currentStep.desc}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {currentStep.items.map((item) => (
                        <div
                          key={item}
                          className="flex items-start gap-2.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </section>

          {/* Pricing */}
          <section id="pricing" className="bg-slate-50 border border-slate-200 rounded-3xl p-6 sm:p-10">
            <PricingSection
              groups={['appStore', 'combo']}
              showAddonsAndStudio={true}
              showEnterprise={true}
              onSelectTier={handleSelectTier}
              onContactQuote={handleContactQuote}
              heading={vi ? 'Bảng giá đăng tải App Store & Combo 2 Store' : 'App Store & Dual-Store Combo Pricing'}
            />
          </section>
        </div>

        <FaqSection />
      </main>

      <Footer />

      {isOrderModalOpen && (
        <OrderModal
          isOpen={isOrderModalOpen}
          onClose={() => setIsOrderModalOpen(false)}
          initialService={selectedService}
          initialPlatform={selectedTier ? PACKAGES[selectedTier].platform : 'iOS'}
          initialTier={selectedTier}
          initialCurrency={selectedCurrency}
        />
      )}
    </div>
  );
}
