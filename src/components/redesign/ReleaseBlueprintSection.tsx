'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Clock, ArrowRight, FileText, Users, ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { motionTokens } from '@/lib/motionTokens';
import { useLanguage } from '@/lib/i18n/language-context';

interface BlueprintStep {
  num: string;
  tag: string;
  title: string;
  subtitle: string;
  detail: string;
  sla: string;
  artifacts: string[];
  linkHref: string;
  linkLabel: string;
}

/**
 * Stitch-inspired interactive 4-step Release Blueprint separating selection list from inspection stage.
 */
export const ReleaseBlueprintSection: React.FC = () => {
  const { lang } = useLanguage();
  const vi = lang === 'vi';
  const reduce = useReducedMotion();
  const [stepIdx, setStepIdx] = useState(0);

  const steps: BlueprintStep[] = vi
    ? [
        {
          num: '01',
          tag: 'BƯỚC 01 · KHỞI TẠO',
          title: 'Gửi Link Closed Testing hoặc file IPA/AAB',
          subtitle: 'Thêm te2sr@googlegroups.com hoặc App Store Connect.',
          detail:
            'Kỹ sư kiểm tra sẵn tính hợp lệ của link opt-in, cấu hình targetSDK, quyền riêng tư (Privacy Manifest / Data Safety) trong vòng 24 giờ.',
          sla: 'Xử lý < 24h',
          artifacts: ['Kiểm tra Pre-flight AAB/IPA', 'Đồng bộ te2sr@googlegroups.com'],
          linkHref: '/services/testing',
          linkLabel: 'Chi tiết Closed Testing',
        },
        {
          num: '02',
          tag: 'BƯỚC 02 · OPT-IN ĐỦ MỐC',
          title: '12 thiết bị thật cài & tham gia test',
          subtitle: 'Không dùng máy ảo hay click farm.',
          detail:
            'Đội 12 tester thiết bị Android (OS 11–15) cài đặt ứng dụng từ Google Play và chạy duy trì xuyên suốt 14 ngày liên tục (thay mới nếu hụt trong 12–24h).',
          sla: '12 máy thật',
          artifacts: ['Địa chỉ IP & thiết bị tách biệt', 'Không đứt quãng suốt 14 ngày'],
          linkHref: '/services/testing',
          linkLabel: 'Xem danh sách thiết bị',
        },
        {
          num: '03',
          tag: 'BƯỚC 03 · NHẬT KÝ & PHÂN TÍCH LỖI',
          title: 'Vận hành 14 ngày & phân tích lỗi tùy gói',
          subtitle: 'Từ ghi nhận crash cơ bản đến Play Vitals ANR & kiểm chứng bản vá.',
          detail:
            'Mỗi gói cung cấp mức kiểm tra lỗi tương ứng: Cơ bản ghi crash blocker; Tiêu chuẩn phân tích lỗi UX kèm ảnh & bước tái hiện 2 lần/tuần; Trọn gói kiểm chứng Play Vitals & chính sách.',
          sla: 'Phân tích tùy gói',
          artifacts: ['Theo dõi đếm ngược X/14 trực tiếp', 'Báo cáo lỗi & bước tái hiện tùy gói'],
          linkHref: '/blog',
          linkLabel: 'Đọc hướng dẫn khắc phục lỗi',
        },
        {
          num: '04',
          tag: 'BƯỚC 04 · DUYỆT PRODUCTION',
          title: 'Soạn Questionnaire & hoàn tất phát hành',
          subtitle: 'Hỗ trợ trả lời 3 phần Google Play & xử lý kháng nghị.',
          detail:
            'Hoàn thiện câu trả lời Production Access thuyết phục dựa trên phiên test thực tế. Thanh toán đợt 2 chỉ hoàn tất khi Store duyệt.',
          sla: 'Bảo hành chạy lại',
          artifacts: ['Bản nháp 3 phần Production Questionnaire', 'Hỗ trợ kháng nghị nếu cần'],
          linkHref: '/services/publishing',
          linkLabel: 'Dịch vụ đăng tải Store',
        },
      ]
    : [
        {
          num: '01',
          tag: 'STEP 01 · ONBOARDING',
          title: 'Submit Closed Track Link or App Build',
          subtitle: 'Add te2sr@googlegroups.com or invite to App Store Connect.',
          detail:
            'Release engineers verify opt-in links, targetSDK levels, Privacy Manifests, and Data Safety readiness within 24 hours.',
          sla: '< 24h Intake',
          artifacts: ['Pre-flight AAB/IPA readiness audit', 'Google Group synced cleanly'],
          linkHref: '/services/testing',
          linkLabel: 'Closed Testing specs',
        },
        {
          num: '02',
          tag: 'STEP 02 · COHORT OPT-IN',
          title: '12 Real Devices Opt-In',
          subtitle: 'Physical Android 11–15 & iOS handsets, zero emulators.',
          detail:
            '12 verified human testers install directly through Play Store Closed Track or TestFlight, maintained uninterrupted across all 14 days (replaced within 12–24h if needed).',
          sla: '12 Handsets',
          artifacts: ['Distinct residential accounts', 'Uninterrupted 14-day retention'],
          linkHref: '/services/testing',
          linkLabel: 'Inspect device matrix',
        },
        {
          num: '03',
          tag: 'STEP 03 · TELEMETRY & BUG ANALYSIS',
          title: '14-Day Runs & Tier-Based Bug Analysis',
          subtitle: 'Scaled error checking & Play Vitals analysis by package.',
          detail:
            'Basic logs visible blockers; Standard analyzes UI & crash issues twice weekly with screenshots/repro steps; Done-for-you audits Play Vitals ANR & policy readiness.',
          sla: 'Tier-Based QA',
          artifacts: ['Live Day X/14 portal telemetry', 'Tiered bug & UX analysis reports'],
          linkHref: '/blog',
          linkLabel: 'Read QA playbooks',
        },
        {
          num: '04',
          tag: 'STEP 04 · PRODUCTION APPROVAL',
          title: 'Production Questionnaire & Store Release',
          subtitle: '3-part Google Play answers & final balance upon approval.',
          detail:
            'Receive policy-aligned Production Access answers backed by your actual cohort testing notes, plus free re-runs if extra testing is ever requested.',
          sla: 'Re-run Covered',
          artifacts: ['Tailored 3-part Questionnaire', 'Step 2 due after approval'],
          linkHref: '/services/publishing',
          linkLabel: 'Explore Store Publishing',
        },
      ];

  const active = steps[stepIdx];

  return (
    <section
      id="workflow"
      aria-label={vi ? 'Quy trình đưa app lên Production' : '4-step release workflow'}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 space-y-10"
    >
      <div className="space-y-2.5 max-w-2xl">
        <Badge tone="info" className="uppercase tracking-wider">
          {vi ? 'Quy trình triển khai' : 'Release Blueprint'}
        </Badge>
        <h2 className="text-3xl sm:text-4xl font-extrabold font-display text-slate-900 tracking-tight leading-[1.15]">
          {vi ? 'Từ bản APK/IPA đến Production qua 4 bước rõ ràng' : 'From APK/IPA to Production in 4 Determinate Steps'}
        </h2>
        <p className="text-sm sm:text-base text-slate-600">
          {vi
            ? 'Mỗi bước có đầu mối kiểm tra kỹ thuật riêng, tránh rớt vòng xét duyệt vì thiếu log hay trả lời sai form.'
            : 'Every handoff is tracked with explicit verification checkpoints to prevent avoidable Store rejections.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Step Selector */}
        <div
          role="tablist"
          aria-label={vi ? '4 bước phát hành' : '4 release steps'}
          className="lg:col-span-5 space-y-3"
        >
          {steps.map((s, idx) => {
            const selected = idx === stepIdx;
            return (
              <button
                key={s.num}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setStepIdx(idx)}
                className={`relative w-full text-left rounded-2xl p-4 sm:p-5 border transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                  selected
                    ? 'bg-white border-brand-600 shadow-md'
                    : 'bg-slate-50 border-slate-200 hover:bg-white hover:border-slate-300'
                }`}
              >
                {selected && (
                  <motion.span
                    layoutId="blueprint-active-step"
                    transition={motionTokens.spring.tactile}
                    className="absolute left-0 top-3 bottom-3 w-1 rounded-r-full bg-brand-600"
                    aria-hidden="true"
                  />
                )}
                <div className="flex items-start gap-3.5 pl-1.5">
                  <span
                    className={`font-mono text-sm font-semibold px-2.5 py-1 rounded-lg shrink-0 ${
                      selected
                        ? 'bg-brand-600 text-white'
                        : 'bg-white border border-slate-200 text-slate-700'
                    }`}
                  >
                    {s.num}
                  </span>
                  <div className="min-w-0 space-y-1">
                    <div className="text-sm sm:text-base font-bold text-slate-900">{s.title}</div>
                    <div className="text-xs text-slate-600 leading-relaxed">{s.subtitle}</div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Detail Blueprint Panel */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.num}
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: motionTokens.duration.fast, ease: motionTokens.easing.smooth }}
              className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-md space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="space-y-1">
                  <p className="font-mono text-xs font-semibold text-brand-700 tracking-wider">
                    {active.tag}
                  </p>
                  <h3 className="text-xl sm:text-2xl font-extrabold font-display text-slate-900">
                    {active.title}
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 font-mono text-xs font-semibold text-navy-900">
                  <Clock className="w-3.5 h-3.5 text-brand-600" aria-hidden />
                  <span>{active.sla}</span>
                </span>
              </div>

              <p className="text-sm sm:text-base text-slate-700 leading-relaxed max-w-[65ch]">
                {active.detail}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {active.artifacts.map((art) => (
                  <div
                    key={art}
                    className="flex items-center gap-2.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden />
                    <span>{art}</span>
                  </div>
                ))}
              </div>

              {/* Quick operational anchors */}
              <div className="rounded-2xl bg-navy-950 bg-navy-grid text-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3 text-xs">
                  <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                    {stepIdx <= 1 ? (
                      <Users className="w-4 h-4 text-brand-400" aria-hidden />
                    ) : stepIdx === 2 ? (
                      <FileText className="w-4 h-4 text-brand-400" aria-hidden />
                    ) : (
                      <ShieldCheck className="w-4 h-4 text-emerald-400" aria-hidden />
                    )}
                  </div>
                  <div>
                    <div className="font-semibold text-white">
                      {vi ? 'Google Group chuẩn hệ thống' : 'Standard TE2SR Tester Group'}
                    </div>
                    <div className="font-mono text-brand-200">te2sr@googlegroups.com</div>
                  </div>
                </div>

                <Link
                  href={active.linkHref}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-brand-50 text-xs font-semibold shrink-0 transition-colors"
                >
                  <span>{active.linkLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden />
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};
