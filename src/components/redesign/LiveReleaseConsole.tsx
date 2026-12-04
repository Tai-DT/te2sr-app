'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Smartphone, ShieldCheck, Activity, Sparkles, Megaphone } from 'lucide-react';
import { motionTokens } from '@/lib/motionTokens';
import { useLanguage } from '@/lib/i18n/language-context';

interface ConsolePhase {
  id: string;
  dayLabel: string;
  progress: number;
  testersText: string;
  metricLabel: string;
  metricValue: string;
  badgeText: string;
  title: string;
  summary: string;
  checkpoints: string[];
}

/**
 * Interactive 14-day release telemetry simulation anchored in the Hero visual stage.
 * Grounds numbers in TE2SR's actual service specifications (12 real testers, 14 days, tiered bug analysis, App Marketing).
 */
export const LiveReleaseConsole: React.FC = () => {
  const { lang } = useLanguage();
  const vi = lang === 'vi';
  const reduce = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(3);

  const phases: ConsolePhase[] = vi
    ? [
        {
          id: 'd1',
          dayLabel: 'Ngày 1',
          progress: 14,
          testersText: '12 máy thật',
          metricLabel: 'Đồng bộ Opt-in',
          metricValue: '< 24h',
          badgeText: 'Google Group đã kết nối',
          title: 'Kích hoạt nhóm 12 tester Closed Track',
          summary: 'Kỹ sư đối chiếu AAB/APK và đồng bộ Google Group te2sr@googlegroups.com trên 12 thiết bị Android OS 11–15.',
          checkpoints: ['Nhận Opt-in URL & kiểm tra build', 'Phân phối đủ 12 thiết bị thật'],
        },
        {
          id: 'd5',
          dayLabel: 'Ngày 5',
          progress: 42,
          testersText: '12 máy duy trì',
          metricLabel: 'Kiểm tra lỗi',
          metricValue: 'Tùy theo gói',
          badgeText: 'Phân tích lỗi chủ động',
          title: 'Chạy hằng ngày & phân tích lỗi theo gói',
          summary: 'Ghi nhận crash ở gói Cơ bản; phân tích lỗi kèm ảnh & bước tái hiện (2 lần/tuần) ở Tiêu chuẩn; soát Play Vitals ANR ở Trọn gói.',
          checkpoints: ['Phân tích Crash/ANR & lỗi UX theo gói', 'Bàn giao kèm ảnh & bước tái hiện'],
        },
        {
          id: 'd10',
          dayLabel: 'Ngày 10',
          progress: 76,
          testersText: 'Đủ chuẩn 12 người',
          metricLabel: 'Soạn Questionnaire',
          metricValue: '3 phần',
          badgeText: 'Sẵn sàng Production',
          title: 'Xác minh bản vá & chốt bộ trả lời',
          summary: 'Kiểm chứng bản sửa lỗi mới trên nhóm 12 tester và biên soạn Production Questionnaire bám sát dữ liệu kiểm thử.',
          checkpoints: ['Kiểm chứng bản vá & log hiệu năng', 'Chốt 3 phần trả lời Google Play'],
        },
        {
          id: 'd14',
          dayLabel: 'Ngày 14',
          progress: 100,
          testersText: '12 tester × 14 ngày',
          metricLabel: 'Quy trình Production',
          metricValue: 'Hoàn tất',
          badgeText: 'Sẵn sàng ra mắt & ASO',
          title: 'Nộp hồ sơ Production Access & Marketing',
          summary: 'Hoàn tất 14 ngày liên tục, hỗ trợ nộp Production Access và kết nối gói tối ưu ASO, video promo, seeding/Ads đưa app ra thị trường.',
          checkpoints: ['Đạt chuẩn 12 tester × 14 ngày', 'Hỗ trợ Store Listing & Marketing app'],
        },
      ]
    : [
        {
          id: 'd1',
          dayLabel: 'Day 1',
          progress: 14,
          testersText: '12 real devices',
          metricLabel: 'Cohort Opt-in',
          metricValue: '< 24h',
          badgeText: 'Google Group Synced',
          title: 'Closed Track Cohort Activation (12 Testers)',
          summary: 'Engineers validate AAB/APK readiness and onboard 12 real Android 11–15 handsets via te2sr@googlegroups.com.',
          checkpoints: ['Verify Opt-in link & closed track build', 'Enroll 12 distinct real Android devices'],
        },
        {
          id: 'd5',
          dayLabel: 'Day 5',
          progress: 42,
          testersText: '12 active',
          metricLabel: 'Bug Analysis',
          metricValue: 'Tier-based',
          badgeText: 'Active Bug Triage',
          title: 'Daily Runs & Tier-Based Bug Analysis',
          summary: 'Basic logs blocker crashes; Standard adds twice-weekly UX/bug reports with screenshots; Done-for-you covers deep Play Vitals ANR audits.',
          checkpoints: ['Tier-matched Crash/ANR & UI analysis', 'Screenshots + clear repro steps'],
        },
        {
          id: 'd10',
          dayLabel: 'Day 10',
          progress: 76,
          testersText: '12-tester streak',
          metricLabel: 'Questionnaire',
          metricValue: '3-part draft',
          badgeText: 'Review Prep Ready',
          title: 'Patch Verification & Questionnaire Prep',
          summary: 'Re-verify hotfix builds across the 12-tester cohort and draft all 3 Google Play Production Access responses.',
          checkpoints: ['Verify hotfix build across testers', 'Draft policy-aligned Production answers'],
        },
        {
          id: 'd14',
          dayLabel: 'Day 14',
          progress: 100,
          testersText: '12 testers × 14 days',
          metricLabel: 'Store & Growth',
          metricValue: 'Ready',
          badgeText: 'Release & Growth Ready',
          title: 'Apply for Production & App Marketing',
          summary: 'Complete 14 consecutive days, apply for Production, and accelerate downloads with ASO copy, promo videos, and Google/Apple Ads setup.',
          checkpoints: ['12 testers × 14 days cleared', 'Ready for Store Release & ASO Growth'],
        },
      ];

  const current = phases[activeIndex];
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (current.progress / 100) * circumference;

  return (
    <div className="relative space-y-4">
      {/* Studio Photography Stage with Aperture Floating Card */}
      <div className="relative rounded-2xl border border-slate-200 bg-white shadow-lg overflow-hidden">
        <div className="relative aspect-[16/10] bg-slate-50 overflow-hidden">
          <img
            src="/images/hero-app-testing.webp"
            alt={vi ? 'Thiết bị kiểm thử thực tế Android và iOS cùng biểu tượng TE2SR App Aperture' : 'Real Android and iOS testing devices with TE2SR App Aperture emblem'}
            width={1200}
            height={900}
            className="w-full h-full object-cover object-center"
          />
          {/* Subtle top-left live workflow tag */}
          <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 border border-slate-200 shadow-sm text-xs font-semibold text-navy-900">
            <span className="w-2 h-2 rounded-full bg-brand-600" aria-hidden />
            <span>{vi ? 'Mô phỏng quy trình 14 ngày' : '14-Day Release Simulation'}</span>
          </div>
          <div className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50/95 border border-emerald-200 shadow-sm text-xs font-semibold text-emerald-700">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden />
            <span>{current.badgeText}</span>
          </div>
        </div>

        {/* Interactive Console Panel */}
        <div className="p-5 sm:p-6 bg-white space-y-4 border-t border-slate-200">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              {/* SVG Circular Release Gauge */}
              <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
                  <circle
                    cx="32"
                    cy="32"
                    r={radius}
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="5"
                  />
                  <motion.circle
                    cx="32"
                    cy="32"
                    r={radius}
                    fill="none"
                    stroke={current.progress === 100 ? '#047857' : '#1E6BEB'}
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    animate={{ strokeDashoffset: strokeOffset }}
                    transition={reduce ? { duration: 0 } : motionTokens.spring.release}
                  />
                </svg>
                <span className="absolute font-mono text-xs font-semibold text-slate-900 tabular-nums">
                  {current.progress}%
                </span>
              </div>

              <div className="min-w-0">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-brand-700">
                  {current.dayLabel} · 14-Day Track
                </p>
                <h2 className="text-base sm:text-lg font-bold font-display text-slate-900 leading-snug">
                  {current.title}
                </h2>
                <p className="text-xs text-slate-600 font-medium">{current.testersText}</p>
              </div>
            </div>

            <div className="hidden sm:flex items-center gap-3 shrink-0 text-right">
              <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-xs text-slate-600 font-medium">{current.metricLabel}</div>
                <div className="font-mono text-sm font-semibold text-navy-900 tabular-nums">
                  {current.metricValue}
                </div>
              </div>
            </div>
          </div>

          {/* Clickable Milestone Timeline Tabs */}
          <div
            role="tablist"
            aria-label={vi ? 'Các mốc kiểm thử 14 ngày' : '14-day closed testing milestones'}
            className="grid grid-cols-4 gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200"
          >
            {phases.map((phase, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={phase.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveIndex(idx)}
                  className={`relative py-2 px-2 rounded-lg font-mono text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                    active ? 'text-white' : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="hero-console-tab"
                      transition={motionTokens.spring.tactile}
                      className="absolute inset-0 rounded-lg bg-brand-600 shadow-sm"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{phase.dayLabel}</span>
                </button>
              );
            })}
          </div>

          {/* Active Milestone Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: motionTokens.duration.fast, ease: motionTokens.easing.smooth }}
              className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2.5"
            >
              <p className="text-xs text-slate-700 leading-relaxed">{current.summary}</p>
              <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                {current.checkpoints.map((cp) => (
                  <span key={cp} className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden />
                    <span>{cp}</span>
                  </span>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Full Lifecycle Footer: Testing · Publishing · App Marketing */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
            <div className="flex items-center gap-2 px-2.5 py-2 rounded-xl border border-slate-200 bg-white">
              <Smartphone className="w-4 h-4 text-brand-600 shrink-0" aria-hidden />
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900">Google Play 12×14</div>
                <div className="text-xs text-slate-600 truncate">{vi ? 'Phân tích lỗi tùy gói' : 'Tier-based bug triage'}</div>
              </div>
            </div>
            <div className="flex items-center gap-2 px-2.5 py-2 rounded-xl border border-slate-200 bg-white">
              <Activity className="w-4 h-4 text-navy-900 shrink-0" aria-hidden />
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900">App Store &amp; Play</div>
                <div className="text-xs text-slate-600 truncate">{vi ? 'Đăng tải trọn gói' : 'Store Release Review'}</div>
              </div>
            </div>
            <div className="flex items-center gap-2 px-2.5 py-2 rounded-xl border border-slate-200 bg-white">
              <Megaphone className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden />
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900">{vi ? 'Marketing Cho App' : 'App Marketing'}</div>
                <div className="text-xs text-slate-600 truncate">ASO · Video · Ads</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle architectural accent note */}
      <div className="flex items-center justify-end gap-1.5 text-xs text-slate-600 font-medium px-1">
        <Sparkles className="w-3.5 h-3.5 text-brand-600 shrink-0" aria-hidden />
        <span>
          {vi
            ? 'Theo dõi ngày X/14 thực tế tại cổng Đơn của tôi'
            : 'Live day X/14 tracking inside your client Orders console'}
        </span>
      </div>
    </div>
  );
};
