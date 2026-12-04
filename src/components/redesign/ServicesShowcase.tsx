'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle,
  Code2,
  Globe,
  Megaphone,
  MessageSquare,
  MonitorCheck,
  Rocket,
  Search,
  TestTube,
  TrendingUp,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ServiceIllustration, type IllustrationType } from '@/components/ServiceIllustration';
import { RevealGrid, RevealItem } from '@/components/motion/MotionPrimitives';
import { motionTokens } from '@/lib/motionTokens';
import { useLanguage } from '@/lib/i18n/language-context';
import type { Currency, PackageTier, Platform, ServiceType } from '@/lib/types';

interface ServicesShowcaseProps {
  onOpenService: (service: ServiceType, platform?: Platform) => void;
  onOpenTier: (tier: PackageTier, currency: Currency) => void;
  currency: Currency;
}

interface FlagshipService {
  service: ServiceType;
  tier?: PackageTier;
  href: string;
  imageSrc: string;
  imageAlt: string;
  tag: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
  features: string[];
  cta: string;
}

interface SpecializedCapability {
  id: ServiceType;
  illustration: IllustrationType;
  tabLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
  features: string[];
  cta: string;
}

/**
 * Two-tier Bento + Interactive Capabilities Showcase replacing uniform 3x3 card repetition.
 * Top row highlights TE2SR's 3 flagship store services with studio photography.
 * Bottom row groups 6 specialized studio services behind an accessible Framer Motion tab rail.
 */
export const ServicesShowcase: React.FC<ServicesShowcaseProps> = ({
  onOpenService,
  onOpenTier,
  currency,
}) => {
  const { lang, t } = useLanguage();
  const vi = lang === 'vi';
  const reduce = useReducedMotion();

  const flagshipServices: FlagshipService[] = [
    {
      service: 'Testing',
      tier: 'gp_basic',
      href: '/services/testing',
      imageSrc: '/images/service-testing-rig.webp',
      imageAlt: vi
        ? 'Cụm điện thoại Android chạy kiểm thử 14 ngày liên tục'
        : 'Android physical device cluster running 14-day closed testing',
      tag: '12+ × 14',
      icon: TestTube,
      title: t('svc_testing_title'),
      desc: t('svc_testing_desc'),
      features: [
        t('home_svc_testing_feat1'),
        t('home_svc_testing_feat2'),
        t('home_svc_testing_feat3'),
        t('home_svc_testing_feat4'),
      ],
      cta: t('home_svc_testing_cta'),
    },
    {
      service: 'Publishing',
      tier: 'ios_full',
      href: '/services/publishing',
      imageSrc: '/images/service-store-release.webp',
      imageAlt: vi
        ? 'Ứng dụng vượt qua cổng kiểm duyệt App Store và Google Play'
        : 'App passing App Store and Google Play release aperture gate',
      tag: 'iOS · Play',
      icon: Rocket,
      title: t('svc_publishing_title'),
      desc: t('svc_publishing_desc'),
      features: [
        t('home_svc_publishing_feat1'),
        t('home_svc_publishing_feat2'),
        t('home_svc_publishing_feat3'),
        t('home_svc_publishing_feat4'),
      ],
      cta: t('home_svc_publishing_cta'),
    },
    {
      service: 'Marketing',
      tier: 'mkt_growth',
      href: '/services/promotion',
      imageSrc: '/images/service-aso-growth.webp',
      imageAlt: vi
        ? 'Biểu đồ tối ưu ASO và tăng trưởng lượt cài đặt Store'
        : 'ASO keyword ranking and store conversion growth artwork',
      tag: 'ASO & Ads',
      icon: Megaphone,
      title: t('home_svc_promo_title'),
      desc: t('home_svc_promo_desc'),
      features: [
        t('home_svc_promo_feat1'),
        t('home_svc_promo_feat2'),
        t('home_svc_promo_feat3'),
        t('home_svc_promo_feat4'),
      ],
      cta: t('home_svc_promo_cta'),
    },
  ];

  const specialized: SpecializedCapability[] = [
    {
      id: 'WebTesting',
      illustration: 'WebTesting',
      tabLabel: t('order_service_webtest'),
      icon: MonitorCheck,
      title: t('home_svc_webtest_title'),
      desc: t('home_svc_webtest_desc'),
      features: [
        t('home_svc_webtest_feat1'),
        t('home_svc_webtest_feat2'),
        t('home_svc_webtest_feat3'),
        t('home_svc_webtest_feat4'),
      ],
      cta: t('home_svc_webtest_cta'),
    },
    {
      id: 'WebDesign',
      illustration: 'WebDesign',
      tabLabel: t('order_service_web'),
      icon: Globe,
      title: t('home_svc_web_title'),
      desc: t('home_svc_web_desc'),
      features: [
        t('home_svc_web_feat1'),
        t('home_svc_web_feat2'),
        t('home_svc_web_feat3'),
        t('home_svc_web_feat4'),
      ],
      cta: t('home_svc_web_cta'),
    },
    {
      id: 'AppDevelopment',
      illustration: 'AppDevelopment',
      tabLabel: t('order_service_appdev'),
      icon: Code2,
      title: t('home_svc_app_title'),
      desc: t('home_svc_app_desc'),
      features: [
        t('home_svc_app_feat1'),
        t('home_svc_app_feat2'),
        t('home_svc_app_feat3'),
        t('home_svc_app_feat4'),
      ],
      cta: t('home_svc_app_cta'),
    },
    {
      id: 'AppSEO',
      illustration: 'AppSEO',
      tabLabel: t('order_service_aseo'),
      icon: TrendingUp,
      title: t('home_svc_aseo_title'),
      desc: t('home_svc_aseo_desc'),
      features: [
        t('home_svc_aseo_feat1'),
        t('home_svc_aseo_feat2'),
        t('home_svc_aseo_feat3'),
        t('home_svc_aseo_feat4'),
      ],
      cta: t('home_svc_aseo_cta'),
    },
    {
      id: 'WebSEO',
      illustration: 'WebSEO',
      tabLabel: t('order_service_wseo'),
      icon: Search,
      title: t('home_svc_wseo_title'),
      desc: t('home_svc_wseo_desc'),
      features: [
        t('home_svc_wseo_feat1'),
        t('home_svc_wseo_feat2'),
        t('home_svc_wseo_feat3'),
        t('home_svc_wseo_feat4'),
      ],
      cta: t('home_svc_wseo_cta'),
    },
    {
      id: 'PageManagement',
      illustration: 'PageManagement',
      tabLabel: t('order_service_page'),
      icon: MessageSquare,
      title: t('home_svc_page_title'),
      desc: t('home_svc_page_desc'),
      features: [
        t('home_svc_page_feat1'),
        t('home_svc_page_feat2'),
        t('home_svc_page_feat3'),
        t('home_svc_page_feat4'),
      ],
      cta: t('home_svc_page_cta'),
    },
  ];

  const [selectedCapId, setSelectedCapId] = useState<ServiceType>('WebTesting');
  const activeCap = specialized.find((item) => item.id === selectedCapId) ?? specialized[0];
  const ActiveCapIcon = activeCap.icon;

  return (
    <section id="services" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2.5 max-w-2xl">
          <Badge tone="info" className="uppercase tracking-wider">
            {t('home_services_chip')}
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold font-display text-slate-900 tracking-tight leading-[1.15]">
            {t('services_title')}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            {t('home_services_subtitle')}
          </p>
        </div>

        <Link
          href="#pricing"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800 hover:underline shrink-0"
        >
          <span>{t('btn_view_pricing')}</span>
          <ArrowRight className="w-4 h-4" aria-hidden />
        </Link>
      </div>

      {/* Flagship 3 Visual Bento Cards */}
      <RevealGrid className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {flagshipServices.map((svc) => {
          const Icon = svc.icon;
          return (
            <RevealItem key={svc.service} className="flex">
              <article className="group flex flex-col justify-between w-full rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden hover:-translate-y-1 hover:border-brand-600/40 hover:shadow-md transition-[transform,box-shadow,border-color] duration-200">
                <div>
                  <Link
                    href={svc.href}
                    className="relative block aspect-[16/10] bg-slate-50 overflow-hidden border-b border-slate-100"
                  >
                    <img
                      src={svc.imageSrc}
                      alt={svc.imageAlt}
                      width={1200}
                      height={900}
                      className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                    />
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/95 border border-slate-200 font-mono text-xs font-semibold text-navy-900 shadow-sm">
                      {svc.tag}
                    </span>
                  </Link>

                  <div className="p-6 space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-brand-50 border border-brand-200 text-brand-700 flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" aria-hidden />
                      </div>
                      <h3 className="text-lg font-bold font-display text-slate-900 leading-snug">
                        {svc.title}
                      </h3>
                    </div>

                    <p className="text-sm text-slate-600 leading-relaxed">{svc.desc}</p>

                    <ul className="space-y-2 pt-1">
                      {svc.features.map((feat, j) => (
                        <li key={j} className="flex items-start gap-2.5 text-xs text-slate-800 font-semibold">
                          <CheckCircle className="w-4 h-4 shrink-0 text-emerald-700 mt-0.5" aria-hidden />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-2 space-y-2.5">
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={() =>
                      svc.tier
                        ? onOpenTier(svc.tier, currency)
                        : onOpenService(svc.service)
                    }
                    className="w-full"
                  >
                    <span>{svc.cta}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden />
                  </Button>
                  <Link
                    href={svc.href}
                    className="block text-center text-xs font-semibold text-brand-700 hover:underline py-1"
                  >
                    {vi ? 'Xem quy trình & bảng giá →' : 'View workflow & pricing →'}
                  </Link>
                </div>
              </article>
            </RevealItem>
          );
        })}
      </RevealGrid>

      {/* Specialized Studio Capabilities Interactive Switcher */}
      <div className="rounded-3xl border border-slate-200 bg-slate-50/80 p-5 sm:p-7 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-bold font-display text-slate-900">
              {vi ? 'Năng lực Studio & Kỹ thuật mở rộng' : 'Specialized Studio Capabilities'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600">
              {vi
                ? 'Chọn hạng mục để xem phạm vi bàn giao và yêu cầu báo giá 1-1 với kỹ sư.'
                : 'Select a studio track to inspect scope, deliverables, and direct engineering quote.'}
            </p>
          </div>

          {/* Horizontal scrollable pill bar on small viewports */}
          <div
            role="tablist"
            aria-label={vi ? 'Dịch vụ kỹ thuật mở rộng' : 'Specialized engineering capabilities'}
            className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 -mx-1 px-1"
          >
            {specialized.map((cap) => {
              const active = cap.id === selectedCapId;
              return (
                <button
                  key={cap.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCapId(cap.id)}
                  className={`relative shrink-0 px-3.5 py-2.5 min-h-[44px] rounded-xl text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:shadow-focus ${
                    active ? 'text-white' : 'text-slate-700 hover:text-slate-900 hover:bg-white/80'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="home-spec-tab"
                      transition={motionTokens.spring.tactile}
                      className="absolute inset-0 rounded-xl bg-navy-900 shadow-sm"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{cap.tabLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeCap.id}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: motionTokens.duration.fast, ease: motionTokens.easing.smooth }}
            className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
          >
            <div className="lg:col-span-4 rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
              <ServiceIllustration type={activeCap.illustration} />
            </div>

            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-50 border border-brand-200 text-brand-700 flex items-center justify-center shrink-0">
                    <ActiveCapIcon className="w-5 h-5" aria-hidden />
                  </div>
                  <h4 className="text-lg sm:text-xl font-bold font-display text-slate-900">
                    {activeCap.title}
                  </h4>
                </div>
                <Badge tone="neutral">
                  <MessageSquare className="w-3.5 h-3.5 text-slate-600" aria-hidden />
                  <span>{t('svc_quote_on_request')}</span>
                </Badge>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed max-w-[68ch]">
                {activeCap.desc}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {activeCap.features.map((feat) => (
                  <div key={feat} className="flex items-start gap-2 text-xs font-semibold text-slate-800">
                    <CheckCircle className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>

              <div className="pt-1">
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => onOpenService(activeCap.id, 'Both')}
                >
                  <span>{activeCap.cta}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden />
                </Button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};
