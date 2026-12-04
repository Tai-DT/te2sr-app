'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Card } from '@/components/ui/Card';
import { RevealGrid, RevealItem, SectionFade, ScrollProgressBar } from '@/components/motion/MotionPrimitives';
import { AppStoreGlyph, GooglePlayGlyph } from '@/components/brand/StoreGlyphs';
import { PricingSection } from '@/components/PricingSection';
import { FaqSection } from '@/components/FaqSection';
import { ServiceHeroSplit } from '@/components/redesign/ServiceHeroSplit';
import { motionTokens } from '@/lib/motionTokens';
import { useLanguage } from '@/lib/i18n/language-context';
import { PACKAGES, currencyForLang, type Currency, type PackageTier } from '@/lib/pricing';
import { TestTube, Smartphone, Cpu, Bug, ShieldCheck, CheckCircle2, FileText } from 'lucide-react';

const OrderModal = dynamic(
  () => import('@/components/OrderModal').then((m) => m.OrderModal),
  { ssr: false },
);

export default function TestingPageClient() {
  const { lang, t } = useLanguage();
  const vi = lang === 'vi';
  const reduce = useReducedMotion();
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [selectedTier, setSelectedTier] = useState<PackageTier>('gp_standard');
  const [selectedCurrency, setSelectedCurrency] = useState<Currency>(currencyForLang(lang));
  const [stageIdx, setStageIdx] = useState(0);

  const handleSelectTier = (tier: PackageTier, cur: Currency) => {
    setSelectedTier(tier);
    setSelectedCurrency(cur);
    setIsOrderModalOpen(true);
  };

  const stages = vi
    ? [
        {
          code: 'GIAI ĐOẠN 01 · NGÀY 1',
          label: 'Opt-in đủ 12 máy Android thật',
          desc: 'Thêm te2sr@googlegroups.com vào Closed Testing và kích hoạt đồng loạt trên 12 điện thoại Android OS 11–15.',
          question: '1. Cách bạn tuyển chọn và quản lý tester?',
          answer:
            'Mô tả rõ hình thức tuyển chọn qua cộng đồng tester kiểm thử kín và Google Group phân quyền, độ đa dạng thiết bị Android.',
        },
        {
          code: 'GIAI ĐOẠN 02 · NGÀY 2–7',
          label: 'Tương tác thực & thu thập feedback',
          desc: 'Tester mở app hằng ngày, thử đầy đủ luồng đăng nhập, thanh toán, chuyển trang và ghi nhận lỗi kèm ảnh chụp.',
          question: '2. Phản hồi trọng tâm tester đã đóng góp?',
          answer:
            'Tổng hợp các góp ý thật từ quá trình chạy thử (tốc độ phản hồi, hiển thị trên màn hình nhỏ, thông báo lỗi hoặc quy trình điều hướng).',
        },
        {
          code: 'GIAI ĐOẠN 03 · NGÀY 8–13',
          label: 'Kiểm chứng bản sửa & duy trì chuỗi',
          desc: 'Theo dõi Play Vitals đảm bảo 0 gián đoạn, xác minh bản cập nhật vá lỗi nếu nhà phát triển vừa đẩy release mới.',
          question: '3. Bạn đã cập nhật gì trước khi nộp Production?',
          answer:
            'Ghi nhận cụ thể versionCode mới, hạng mục đã khắc phục (ANR/layout/validation) và kết quả xác nhận lại từ nhóm tester.',
        },
        {
          code: 'GIAI ĐOẠN 04 · NGÀY 14',
          label: 'Nộp Apply for Production',
          desc: 'Chốt đủ 14 ngày liên tục không rớt mốc 12 tester. Bàn giao bộ Production Questionnaire để nộp xét duyệt.',
          question: 'Cam kết sau ngày 14',
          answer:
            'Bảo hành chạy lại miễn phí 1 lần ở gói Tiêu chuẩn và tới 2 lần ở gói Production Trọn gói nếu Google yêu cầu test thêm.',
        },
      ]
    : [
        {
          code: 'STAGE 01 · DAY 1',
          label: '12 Real Android Devices Opt-In',
          desc: 'Add te2sr@googlegroups.com to Closed Testing and activate 12 physical Android 11–15 handsets.',
          question: '1. How were testers recruited & managed?',
          answer:
            'Summarize structured opt-in through Google Groups, independent hardware coverage, and multi-version Android verification.',
        },
        {
          code: 'STAGE 02 · DAYS 2–7',
          label: 'Daily Active Engagement & QA Feedback',
          desc: 'Testers exercise core onboarding, checkout, and navigation flows daily while capturing reproducible UI feedback.',
          question: '2. What key feedback did testers share?',
          answer:
            'Document concrete UX notes (loading state polish, compact viewport layout adjustments, and network error handling).',
        },
        {
          code: 'STAGE 03 · DAYS 8–13',
          label: 'Build Fix Verification & Retention Streak',
          desc: 'Verify updated AAB hotfixes cleanly on Closed Track while protecting uninterrupted 14-day active tester continuity.',
          question: '3. What changes did you ship during testing?',
          answer:
            'Reference updated build codes, resolved crash/constraint issues, and verification across the closed testing cohort.',
        },
        {
          code: 'STAGE 04 · DAY 14',
          label: 'Production Access Application',
          desc: 'Complete 14 consecutive days above the 12-tester floor and submit your prepared 3-part Google Play Questionnaire.',
          question: 'Post-Day 14 Protection',
          answer:
            'Standard covers 1 free 14-day re-run and Production Done-for-you covers up to 2 free re-runs if extra testing is requested.',
        },
      ];

  const activeStage = stages[stageIdx];

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans">
      <ScrollProgressBar />
      <Navbar />

      <main id="main-content" className="flex-1">
        <ServiceHeroSplit
          breadcrumb={vi ? 'Trang chủ / Dịch vụ / Kiểm thử Closed Testing 12×14' : 'Home / Services / Closed Testing 12×14'}
          badgeIcon={<TestTube className="w-4 h-4" aria-hidden />}
          badgeText={t('svct_badge')}
          title={t('svct_h1')}
          subtitle={t('svct_intro')}
          primaryCtaLabel={t('svct_cta')}
          onPrimaryCta={() => handleSelectTier('gp_basic', currencyForLang(lang))}
          secondaryHref="/services/publishing"
          secondaryLabel={vi ? 'Xem gói iOS & Combo' : 'iOS & Combo plans'}
          kpis={[
            { value: '12', label: vi ? 'Tester thật / đơn (14 ngày)' : 'Real testers / run (14 days)', accentClass: 'text-brand-600' },
            { value: '3 Cấp độ', label: vi ? 'Phân tích lỗi tùy gói' : 'Tier-based bug analysis', accentClass: 'text-navy-900' },
            { value: '100%', label: vi ? 'Không dùng máy ảo' : 'Emulator-free QA', accentClass: 'text-emerald-700' },
          ]}
          imageSrc="/images/service-testing-rig.webp"
          imageAlt={vi ? 'Cụm thiết bị Android kiểm thử thực tế tại TE2SR' : 'TE2SR physical Android smartphone calibration testing dock'}
          checklistTitle={vi ? 'KIỂM TRA TUÂN THỦ & PHÂN TÍCH LỖI' : '14-DAY COMPLIANCE & BUG ANALYSIS'}
          checklistBadge={vi ? '12 Tester × 14 Ngày' : '12 Testers × 14 Days'}
          checklist={[
            { label: vi ? 'Đồng bộ Google Group Closed Track' : 'Google Group Closed Track Sync', status: 'te2sr@googlegroups.com' },
            { label: vi ? 'Duy trì đủ 12 thiết bị Android thật 14 ngày' : '12 Physical Devices Retained 14 Days', status: '12 / 12' },
            { label: vi ? 'Phân tích kiểm tra lỗi theo gói' : 'Tiered Bug & Crash Analysis', status: vi ? 'Cơ bản → Play Vitals' : 'Basic → Play Vitals' },
          ]}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
          {/* Interactive 14-Day Timeline & Production Questionnaire Preview */}
          <section aria-label={vi ? 'Lộ trình 14 ngày & Questionnaire' : '14-day timeline and questionnaire preview'} className="space-y-8">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">
                {vi ? 'LỘ TRÌNH & CÂU HỎI PRODUCTION' : 'RELEASE TIMELINE & QUESTIONNAIRE'}
              </p>
              <h2 className="text-2xl sm:text-4xl font-extrabold font-display text-slate-900 leading-[1.15]">
                {vi ? 'Từ Opt-In đến cấp quyền Production trong 14 ngày' : 'From Opt-In to Production Access in 14 Days'}
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div role="tablist" aria-label={vi ? 'Các giai đoạn 14 ngày' : '14-day stages'} className="lg:col-span-5 space-y-3">
                {stages.map((st, idx) => {
                  const active = idx === stageIdx;
                  return (
                    <button
                      key={st.code}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setStageIdx(idx)}
                      className={`relative w-full text-left rounded-2xl p-4 sm:p-5 border transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                        active
                          ? 'bg-white border-brand-600 shadow-md'
                          : 'bg-slate-50 border-slate-200 hover:bg-white hover:border-slate-300'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="testing-stage-pill"
                          transition={motionTokens.spring.tactile}
                          className="absolute left-0 top-3 bottom-3 w-1 rounded-r-full bg-brand-600"
                          aria-hidden="true"
                        />
                      )}
                      <div className="pl-1.5 space-y-1">
                        <p className="font-mono text-xs font-semibold text-brand-700">{st.code}</p>
                        <div className="text-sm sm:text-base font-bold text-slate-900">{st.label}</div>
                        <p className="text-xs text-slate-600 leading-relaxed">{st.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-7">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeStage.code}
                    initial={reduce ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: motionTokens.duration.fast, ease: motionTokens.easing.smooth }}
                    className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-md space-y-6"
                  >
                    <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-xl bg-brand-50 border border-brand-200 text-brand-700 flex items-center justify-center shrink-0">
                          <FileText className="w-5 h-5" aria-hidden />
                        </div>
                        <div>
                          <p className="font-mono text-xs font-semibold text-brand-700">{activeStage.code}</p>
                          <h3 className="text-lg sm:text-xl font-bold font-display text-slate-900">
                            {vi ? 'Mẫu hồ sơ Play Console Production Questionnaire' : 'Play Console Production Questionnaire Focus'}
                          </h3>
                        </div>
                      </div>
                      <span className="shrink-0 whitespace-nowrap px-3 py-1 rounded-full bg-brand-50 border border-brand-200 text-xs font-semibold text-brand-700">
                        {vi ? '3-Phần chuẩn duyệt' : '3-Part Review Ready'}
                      </span>
                    </div>

                    <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-2.5">
                      <p className="text-xs font-bold uppercase tracking-wider text-brand-700">
                        {activeStage.question}
                      </p>
                      <p className="text-sm text-slate-800 leading-relaxed font-medium">
                        {activeStage.answer}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                        <img
                          src="/blog/07-playconsole-production-approved.jpg"
                          alt="Google Play Console Production approved example"
                          width={1200}
                          height={750}
                          className="w-full h-36 object-cover object-top"
                        />
                      </div>
                      <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex flex-col justify-center space-y-2">
                        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden />
                          <span>{vi ? 'Quy chuẩn Zero-Rejection' : 'Zero-Rejection Standards'}</span>
                        </div>
                        <p className="text-xs text-emerald-800 leading-relaxed">
                          {vi
                            ? 'Thiết bị thật OS 11–15, IP dân cư tách biệt, tương tác hằng ngày và câu trả lời khớp dữ liệu build.'
                            : 'Physical Android handsets, independent residential accounts, daily sessions, and build-backed questionnaire answers.'}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </section>

          {/* Core Features */}
          <section aria-label={vi ? 'Hạng mục kiểm thử' : 'Testing highlights'}>
            <RevealGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { icon: Smartphone, title: t('svct_feature1_title'), desc: t('svct_feature1_desc') },
                { icon: Cpu, title: t('svct_feature2_title'), desc: t('svct_feature2_desc') },
                { icon: Bug, title: t('svct_feature3_title'), desc: t('svct_feature3_desc') },
              ].map((f, i) => {
                const Icon = f.icon;
                return (
                  <RevealItem key={i} className="h-full">
                    <Card interactive className="space-y-4 h-full">
                      <div className="w-10 h-10 rounded-xl bg-brand-50 border border-brand-200 text-brand-700 flex items-center justify-center">
                        <Icon className="w-5 h-5" aria-hidden />
                      </div>
                      <h3 className="text-lg font-bold text-slate-900">{f.title}</h3>
                      <p className="text-sm text-slate-600 leading-relaxed">{f.desc}</p>
                    </Card>
                  </RevealItem>
                );
              })}
            </RevealGrid>
          </section>

          {/* Google Play Pricing */}
          <section id="pricing" className="bg-slate-50 border border-slate-200 rounded-3xl p-6 sm:p-10 space-y-8">
            <PricingSection
              groups={['googlePlay']}
              showAddonsAndStudio={true}
              showEnterprise={false}
              onSelectTier={handleSelectTier}
              heading={vi ? 'Bảng giá Google Play Closed Testing (12 tester × 14 ngày)' : 'Google Play Closed Testing Pricing (12 testers × 14 days)'}
            />

            {/* Tier-dependent bug & error analysis comparison */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-bold font-display text-slate-900">
                  {vi ? 'Phân tích & kiểm tra lỗi chi tiết theo từng gói' : 'Tier-by-Tier Error Checking & Bug Analysis Scope'}
                </h3>
                <span className="text-xs font-semibold text-brand-700 bg-brand-50 border border-brand-200 px-3 py-1 rounded-full">
                  {vi ? 'Cả 3 gói đều chạy đủ 12 tester × 14 ngày' : 'All 3 plans cover 12 testers × 14 days'}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <div className="font-bold text-slate-900">{vi ? 'Gói Cơ bản (300.000đ)' : 'Basic ($15)'}</div>
                  <p className="text-slate-600 leading-relaxed">
                    {vi
                      ? 'Kiểm tra lỗi cơ bản: ghi nhận crash văng app và các lỗi hiển thị nghiêm trọng phát sinh trong lúc cài & chạy hằng ngày.'
                      : 'Basic bug check: logs crashes and severe display blockers encountered during daily launches.'}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-brand-50/70 border border-brand-200 space-y-1.5">
                  <div className="font-bold text-brand-700">{vi ? 'Gói Tiêu chuẩn (590.000đ)' : 'Standard ($25)'}</div>
                  <p className="text-slate-700 leading-relaxed">
                    {vi
                      ? 'Phân tích lỗi chi tiết 2 lần/tuần theo kịch bản: kèm ảnh chụp màn hình, các bước tái hiện, rà lỗi UX và kiểm chứng lại 1–2 bản vá.'
                      : 'Detailed analysis twice weekly by user flow: screenshots, reproduction steps, UX issues, and 1–2 patch re-checks.'}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-1.5">
                  <div className="font-bold text-emerald-800">{vi ? 'Trọn gói Production (990.000đ)' : 'Production Done-for-you ($39)'}</div>
                  <p className="text-emerald-900 leading-relaxed">
                    {vi
                      ? 'Phân tích chuyên sâu Play Vitals (Crash/ANR), log hiệu năng, rà soát chính sách Data safety / API trước test và xác minh lại toàn bộ bản sửa lỗi.'
                      : 'Deep Play Vitals crash/ANR analysis, pre-flight policy & Data safety audit, plus full verification across every fix build.'}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Physical Device Matrix */}
          <SectionFade>
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-md space-y-6">
              <h2 className="text-xl font-bold font-display text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-brand-600" aria-hidden />
                <span>{t('svct_device_matrix_heading')}</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {([
                  { os: 'ios' as const, label: 'iOS · iPadOS', devices: [
                    'iPhone 15 Pro Max (iOS 17)',
                    'iPhone 14 & 13 mini (iOS 16)',
                    'iPad Pro 12.9" (iPadOS 17)',
                    'iPhone SE (iOS 16)',
                  ]},
                  { os: 'android' as const, label: 'Android', devices: [
                    'Samsung Galaxy S24 Ultra',
                    'Google Pixel 9 Pro (Android 15)',
                    'Xiaomi 14 Ultra (HyperOS)',
                    'Oppo Find X7 & foldables',
                  ]},
                ]).map((group) => (
                  <div key={group.os} className="space-y-3">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                      {group.os === 'ios' ? <AppStoreGlyph size={18} /> : <GooglePlayGlyph size={16} />}
                      <span>{group.label}</span>
                    </div>
                    <ul className="space-y-2">
                      {group.devices.map((d) => (
                        <li key={d} className="text-xs text-slate-700 font-semibold bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                          {d}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <p className="text-xs text-slate-600 pt-2">
                <Link href="/blog" className="text-brand-700 font-semibold hover:underline">
                  {vi ? 'Đọc thêm hướng dẫn vượt 12 tester 14 ngày & trả lời Production questionnaire →' : 'Read our guides on passing 12 testers / 14 days & production access →'}
                </Link>
              </p>
            </div>
          </SectionFade>
        </div>

        <FaqSection />
      </main>

      <Footer />

      {isOrderModalOpen && (
        <OrderModal
          isOpen={isOrderModalOpen}
          onClose={() => setIsOrderModalOpen(false)}
          initialService={PACKAGES[selectedTier].service}
          initialPlatform={PACKAGES[selectedTier].platform}
          initialTier={selectedTier}
          initialCurrency={selectedCurrency}
        />
      )}
    </div>
  );
}
