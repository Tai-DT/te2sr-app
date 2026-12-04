'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { motionTokens } from '@/lib/motionTokens';
import { ScrollProgressBar } from '@/components/motion/MotionPrimitives';
import { AnimatedAperture } from '@/components/brand/AnimatedAperture';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { PricingSection } from '@/components/PricingSection';
import { FaqSection } from '@/components/FaqSection';
import { LiveReleaseConsole } from '@/components/redesign/LiveReleaseConsole';
import { ProofEvidenceSection } from '@/components/redesign/ProofEvidenceSection';
import { ServicesShowcase } from '@/components/redesign/ServicesShowcase';
import { ReleaseBlueprintSection } from '@/components/redesign/ReleaseBlueprintSection';
import { useLanguage } from '@/lib/i18n/language-context';
import { PACKAGES, currencyForLang } from '@/lib/pricing';
import type { Currency, PackageTier, Platform, ServiceType } from '@/lib/types';
import {
  Rocket,
  ShieldCheck,
  TestTube,
  Zap,
  TrendingUp,
  CreditCard,
} from 'lucide-react';

const OrderModal = dynamic(
  () => import('@/components/OrderModal').then((m) => m.OrderModal),
  { ssr: false },
);

function StatCounter({
  value,
  label,
  suffix = '',
  color = 'text-brand-600',
}: {
  value: number;
  label: string;
  suffix?: string;
  color?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.4 });
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!isInView || reduce) {
      setDisplay(value);
      return;
    }
    let rafId = 0;
    const start = performance.now();
    const durationMs = motionTokens.duration.counter * 1000;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };
    setDisplay(0);
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isInView, reduce, value]);

  return (
    <div ref={ref} className="py-3">
      <div className={`text-2xl sm:text-3xl font-extrabold font-mono tabular-nums ${color}`}>
        {display.toLocaleString('en-US')}{suffix}
      </div>
      <div className="text-xs text-slate-600 font-semibold mt-0.5 leading-snug">{label}</div>
    </div>
  );
}

export default function HomePageClient() {
  const { lang, t } = useLanguage();
  const reduce = useReducedMotion();
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [initialService, setInitialService] = useState<ServiceType>('Testing');
  const [initialPlatform, setInitialPlatform] = useState<Platform>('Android');
  const [initialTier, setInitialTier] = useState<PackageTier | undefined>('gp_standard');
  const [initialCurrency, setInitialCurrency] = useState<Currency>(currencyForLang(lang));

  const openServiceModal = (service: ServiceType, platform: Platform = 'Both') => {
    setInitialService(service);
    setInitialPlatform(platform);
    setInitialTier(undefined);
    setInitialCurrency(currencyForLang(lang));
    setIsOrderModalOpen(true);
  };

  const openTierModal = (tier: PackageTier, currency: Currency) => {
    const pkg = PACKAGES[tier];
    setInitialService(pkg.service);
    setInitialPlatform(pkg.platform);
    setInitialTier(tier);
    setInitialCurrency(currency);
    setIsOrderModalOpen(true);
  };

  const currency = currencyForLang(lang);

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900 font-sans selection:bg-brand-600 selection:text-white">
      <ScrollProgressBar />
      <Navbar />

      <main id="main-content" className="flex-1">
        {/* ════════════════════════════
            ASYMMETRIC EDITORIAL HERO
        ════════════════════════════ */}
        <section className="relative bg-aperture-grid border-b border-slate-200 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Left Column: Value Proposition, Guarantees, CTAs & KPI Strip */}
              <div className="lg:col-span-6 space-y-6">
                <div className="flex items-center gap-2.5">
                  <AnimatedAperture size={24} mode="intro" className="shrink-0" />
                  <Badge tone="info" dot className="text-left leading-snug whitespace-normal">
                    <span>{t('hero_pay_badge')}</span>
                  </Badge>
                </div>

                <div className="space-y-4">
                  <h1 className="text-4xl sm:text-5xl xl:text-6xl font-extrabold font-display tracking-tight text-slate-900 leading-[1.15]">
                    {t('hero_line1')}{' '}
                    <span className="text-brand-600 block sm:inline">{t('hero_line2')}</span>
                  </h1>

                  <p className="text-base sm:text-lg text-slate-600 max-w-[60ch] leading-relaxed">
                    {t('hero_sub2')}
                  </p>
                </div>

                {/* Inline Key Guarantees */}
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-slate-700">
                  <span className="inline-flex items-center gap-1.5">
                    <CreditCard className="w-4 h-4 text-brand-600 shrink-0" aria-hidden />
                    <span>{t('home_pay_split_badge')}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-emerald-700">
                    <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden />
                    <span>{t('home_refund_commitment')}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-amber-700">
                    <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden />
                    <span>{t('home_no_scam_apps')}</span>
                  </span>
                </div>

                {/* Call to Actions */}
                <motion.div
                  initial={reduce ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: motionTokens.duration.normal, delay: 0.05, ease: motionTokens.easing.smooth }}
                  className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1"
                >
                  <Button
                    variant="primary"
                    size="lg"
                    cta
                    onClick={() => openTierModal('ios_full', currency)}
                    className="w-full sm:w-auto"
                  >
                    <Rocket className="w-4 h-4 shrink-0" aria-hidden />
                    <span>{t('cta_publish_now')}</span>
                  </Button>

                  <Button
                    variant="secondary"
                    size="lg"
                    onClick={() => openTierModal('gp_basic', currency)}
                    className="w-full sm:w-auto"
                  >
                    <TestTube className="w-4 h-4 text-brand-600 shrink-0" aria-hidden />
                    <span>{t('cta_test_now')}</span>
                  </Button>
                </motion.div>

                {/* Trust Markers */}
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600 font-medium">
                  {[
                    { icon: ShieldCheck, text: t('home_trust_secure_dev') },
                    { icon: Zap, text: lang === 'vi' ? 'Phân tích lỗi tùy gói · 24h xử lý' : 'Tier-based bug analysis · 24h setup' },
                    { icon: TrendingUp, text: lang === 'vi' ? 'Có Marketing cho App (ASO, Video, Ads)' : 'App Marketing (ASO, Video & Ads)' },
                  ].map((item, i) => (
                    <div key={i} className="inline-flex items-center gap-1.5">
                      <item.icon className="w-3.5 h-3.5 text-brand-600 shrink-0" aria-hidden />
                      <span>{item.text}</span>
                    </div>
                  ))}
                </div>

                {/* Compact Borderless KPI Bar */}
                <div className="pt-3 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <StatCounter value={200} suffix="+" label={t('home_stat_apps_approved')} color="text-brand-600" />
                  <StatCounter value={50} suffix="+" label={t('home_stat_real_devices')} color="text-navy-900" />
                  <StatCounter value={90} suffix="%" label={t('home_stat_approval_rate')} color="text-emerald-700" />
                  <StatCounter value={8} suffix="+" label={t('home_stat_languages')} color="text-amber-700" />
                </div>
              </div>

              {/* Right Column: Hero Product & Live Release Stage */}
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: motionTokens.duration.normal, delay: 0.1, ease: motionTokens.easing.smooth }}
                className="lg:col-span-6"
              >
                <LiveReleaseConsole />
              </motion.div>
            </div>
          </div>
        </section>

        {/* ════════════════════════════
            PROOF OVER PROMISES STRIP
        ════════════════════════════ */}
        <ProofEvidenceSection />

        {/* ════════════════════════════
            BENTO SERVICES SHOWCASE
        ════════════════════════════ */}
        <ServicesShowcase
          onOpenService={openServiceModal}
          onOpenTier={openTierModal}
          currency={currency}
        />

        {/* ════════════════════════════
            INTERACTIVE RELEASE BLUEPRINT
        ════════════════════════════ */}
        <div className="border-t border-slate-200 bg-white">
          <ReleaseBlueprintSection />
        </div>

        {/* ════════════════════════════
            PRICING SECTION
        ════════════════════════════ */}
        <section id="pricing" className="w-full bg-slate-50 border-y border-slate-200 py-16 md:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <PricingSection
              onSelectTier={openTierModal}
              onContactQuote={(svc) => openServiceModal(svc ?? 'AppDevelopment')}
            />
          </div>
        </section>

        <FaqSection />

        {/* Quick bottom guide strip linking to Play Console guides */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">
                {lang === 'vi' ? 'Cẩm nang từ ca triển khai thật' : 'Operational Store Guides'}
              </p>
              <p className="text-sm sm:text-base font-bold text-slate-900">
                {lang === 'vi'
                  ? 'Xem hướng dẫn vượt 12 tester 14 ngày & khắc phục lỗi bị Apple/Google từ chối'
                  : 'Read our screenshots-backed guides on passing 12×14 closed testing & store review'}
              </p>
            </div>
            <Link
              href="/blog"
              className="shrink-0 inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 hover:border-brand-600 hover:text-brand-700 text-xs font-semibold transition-colors"
            >
              {lang === 'vi' ? 'Mở chuyên mục Bài viết →' : 'Browse Store Guides →'}
            </Link>
          </div>
        </section>
      </main>

      <Footer />

      {isOrderModalOpen && (
        <OrderModal
          isOpen={isOrderModalOpen}
          onClose={() => setIsOrderModalOpen(false)}
          initialService={initialService}
          initialPlatform={initialPlatform}
          initialTier={initialTier}
          initialCurrency={initialCurrency}
        />
      )}
    </div>
  );
}
