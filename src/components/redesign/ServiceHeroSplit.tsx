'use client';

import React from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { AnimatedAperture } from '@/components/brand/AnimatedAperture';
import { Badge } from '@/components/ui/Badge';
import { Button, buttonVariants } from '@/components/ui/Button';
import { motionTokens } from '@/lib/motionTokens';

export interface SplitHeroChecklistItem {
  label: string;
  status: string;
}

export interface SplitHeroProps {
  breadcrumb: string;
  badgeIcon: React.ReactNode;
  badgeText: string;
  title: string;
  subtitle: string;
  primaryCtaLabel: string;
  onPrimaryCta: () => void;
  secondaryHref: string;
  secondaryLabel: string;
  kpis: ReadonlyArray<{ value: string; label: string; accentClass?: string }>;
  imageSrc: string;
  imageAlt: string;
  checklistTitle: string;
  checklistBadge: string;
  checklist: ReadonlyArray<SplitHeroChecklistItem>;
}

/**
 * Shared Stitch-aligned Asymmetric 2-Column Hero for flagship /services/* pages.
 */
export const ServiceHeroSplit: React.FC<SplitHeroProps> = ({
  breadcrumb,
  badgeIcon,
  badgeText,
  title,
  subtitle,
  primaryCtaLabel,
  onPrimaryCta,
  secondaryHref,
  secondaryLabel,
  kpis,
  imageSrc,
  imageAlt,
  checklistTitle,
  checklistBadge,
  checklist,
}) => {
  const reduce = useReducedMotion();

  return (
    <section className="relative bg-aperture-grid border-b border-slate-200 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Copy & Metrics Column */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold text-slate-600">{breadcrumb}</p>
              <div className="flex items-center gap-2.5 flex-wrap">
                <AnimatedAperture size={22} mode="intro" className="shrink-0" />
                <Badge tone="info">
                  {badgeIcon}
                  <span>{badgeText}</span>
                </Badge>
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold font-display tracking-tight text-slate-900 leading-[1.15]">
                {title}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-[62ch]">
                {subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary" size="md" cta onClick={onPrimaryCta}>
                <span>{primaryCtaLabel}</span>
                <ArrowRight className="w-4 h-4" aria-hidden />
              </Button>
              <Link
                href={secondaryHref}
                className={buttonVariants({ variant: 'secondary', size: 'md' })}
              >
                <span>{secondaryLabel}</span>
                <ArrowRight className="w-4 h-4" aria-hidden />
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-200/80">
              {kpis.map((kpi) => (
                <div key={kpi.label} className="space-y-0.5">
                  <div className={`font-mono text-lg sm:text-xl font-bold tabular-nums ${kpi.accentClass ?? 'text-slate-900'}`}>
                    {kpi.value}
                  </div>
                  <div className="text-xs text-slate-600 font-medium leading-snug">
                    {kpi.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Visual Studio Frame + Docked Compliance Checklist */}
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: motionTokens.duration.normal, ease: motionTokens.easing.smooth }}
            className="lg:col-span-6"
          >
            <div className="rounded-3xl border border-slate-200 bg-white shadow-lg overflow-hidden">
              <div className="aspect-[16/10] bg-slate-50 overflow-hidden border-b border-slate-100">
                <img
                  src={imageSrc}
                  alt={imageAlt}
                  width={1200}
                  height={900}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-5 sm:p-6 space-y-3 bg-white">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-900">
                    {checklistTitle}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 font-mono text-xs font-semibold text-emerald-700">
                    {checklistBadge}
                  </span>
                </div>

                <ul className="space-y-2.5">
                  {checklist.map((item) => (
                    <li key={item.label} className="flex items-center justify-between gap-3 text-xs">
                      <span className="inline-flex items-center gap-2 font-semibold text-slate-800">
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden />
                        <span>{item.label}</span>
                      </span>
                      <span className="font-mono font-semibold text-brand-700 shrink-0">
                        {item.status}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
