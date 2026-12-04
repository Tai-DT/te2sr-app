'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Smartphone, ShieldCheck, Activity, Sparkles } from 'lucide-react';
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
 * Grounds numbers in TE2SR's actual service specifications (15-20 testers, 14 days).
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
          testersText: '15–20 máy thật',
          metricLabel: 'Đồng bộ Opt-in',
          metricValue: '< 24h',
          badgeText: 'Google Group đã kết nối',
          title: 'Kích hoạt nhóm tester Closed Track',
          summary: 'Kỹ sư đối chiếu AAB/APK và đồng bộ Google Group te2sr@googlegroups.com cho thiết bị Android 11–15.',
          checkpoints: ['Nhận Opt-in URL & kiểm tra build', 'Phân phối 15–20 thiết bị thật'],
        },
        {
          id: 'd5',
          dayLabel: 'Ngày 5',
          progress: 42,
          testersText: '15–20 máy duy trì',
          metricLabel: 'Mở app hằng ngày',
          metricValue: 'Ngày 5/14',
          badgeText: 'Nhật ký ổn định',
          title: 'Theo dõi phiên chạy & ghi nhận UX',
          summary: 'Tester tương tác tự nhiên các màn hình chính hằng ngày, tổng hợp góp ý giao diện và log lỗi nếu có.',
          checkpoints: ['Kiểm tra ANR / Crash trên Play Vitals', 'Cập nhật nhật ký feedback vào đơn'],
        },
        {
          id: 'd10',
          dayLabel: 'Ngày 10',
          progress: 76,
          testersText: 'Không tụt mốc 12',
          metricLabel: 'Soạn Questionnaire',
          metricValue: '3 phần',
          badgeText: 'Sẵn sàng Production',
          title: 'Rà soát bản sửa & chuẩn bị câu trả lời',
          summary: 'Soát lại bản build vá lỗi (nếu có) và biên soạn câu trả lời Production Questionnaire sát thực tế app.',
          checkpoints: ['Xác minh bản cập nhật trên Closed Track', 'Chốt 3 phần trả lời Google Play'],
        },
        {
          id: 'd14',
          dayLabel: 'Ngày 14',
          progress: 100,
          testersText: 'Đủ 14 ngày liên tục',
          metricLabel: 'Quy trình Production',
          metricValue: 'Hoàn tất',
          badgeText: 'Sẵn sàng nộp Production',
          title: 'Nộp hồ sơ Production Access',
          summary: 'Hoàn tất 14 ngày liên tục không đứt quãng. Nộp xét duyệt Production và chỉ thanh toán đợt 2 khi đạt chuẩn.',
          checkpoints: ['Đủ điều kiện 12+ tester × 14 ngày', 'Bảo hành chạy lại theo gói đã chọn'],
        },
      ]
    : [
        {
          id: 'd1',
          dayLabel: 'Day 1',
          progress: 14,
          testersText: '15–20 real devices',
          metricLabel: 'Cohort Opt-in',
          metricValue: '< 24h',
          badgeText: 'Google Group Synced',
          title: 'Closed Track Cohort Activation',
          summary: 'Engineers validate AAB/APK readiness and onboard 15–20 real Android 11–15 handsets via te2sr@googlegroups.com.',
          checkpoints: ['Verify Opt-in link & closed track release', 'Enroll 15–20 distinct real devices'],
        },
        {
          id: 'd5',
          dayLabel: 'Day 5',
          progress: 42,
          testersText: '15–20 active',
          metricLabel: 'Daily Sessions',
          metricValue: 'Day 5/14',
          badgeText: 'Continuous Retention',
          title: 'Daily Engagement & UX Telemetry',
          summary: 'Real testers open core flows each day across diverse OS versions while capturing reproducible UI feedback.',
          checkpoints: ['Monitor Play Vitals & crash traces', 'Post verified tester notes to client order'],
        },
        {
          id: 'd10',
          dayLabel: 'Day 10',
          progress: 76,
          testersText: 'Above 12 floor',
          metricLabel: 'Questionnaire',
          metricValue: '3-part draft',
          badgeText: 'Review Prep Ready',
          title: 'Patch Verification & Questionnaire Prep',
          summary: 'Validate updated builds with testers and tailor all 3 Google Play Production Access questionnaire responses.',
          checkpoints: ['Verify hotfix build across cohort', 'Draft policy-aligned Production answers'],
        },
        {
          id: 'd14',
          dayLabel: 'Day 14',
          progress: 100,
          testersText: '14 full days',
          metricLabel: 'Production Gate',
          metricValue: 'Ready',
          badgeText: 'Production Submission Ready',
          title: 'Apply for Google Play Production',
          summary: 'Complete 14 uninterrupted days and apply for Production access — protected by our re-run and refund guarantee.',
          checkpoints: ['12+ testers × 14 days threshold cleared', 'Step 2 balance settled upon store approval'],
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

          {/* Dual-Store Track Footer */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl border border-slate-200 bg-white">
              <Smartphone className="w-4 h-4 text-brand-600 shrink-0" aria-hidden />
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900">Google Play Console</div>
                <div className="text-xs text-slate-600 truncate">12+ testers × 14 {vi ? 'ngày liên tục' : 'days'}</div>
              </div>
            </div>
            <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl border border-slate-200 bg-white">
              <Activity className="w-4 h-4 text-navy-900 shrink-0" aria-hidden />
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900">App Store Connect</div>
                <div className="text-xs text-slate-600 truncate">{vi ? 'Rà soát Guideline & TestFlight' : 'Guideline Review & TestFlight'}</div>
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
