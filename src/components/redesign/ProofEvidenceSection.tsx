'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, Smartphone, FileCheck2, ZoomIn, ArrowRight, CheckCircle2 } from 'lucide-react';
import { SectionFade } from '@/components/motion/MotionPrimitives';
import { Modal } from '@/components/ui/Modal';
import { useLanguage } from '@/lib/i18n/language-context';

/**
 * Asymmetric Proof Over Promises strip anchoring real Play Console evidence
 * alongside TE2SR's 3D App Aperture brand sculpture and core verification pledges.
 */
export const ProofEvidenceSection: React.FC = () => {
  const { lang } = useLanguage();
  const vi = lang === 'vi';
  const [previewOpen, setPreviewOpen] = useState(false);

  const pillars = vi
    ? [
        {
          icon: Smartphone,
          title: '100% Thiết bị thật (OS 11–15)',
          desc: 'Không dùng giả lập, không farm thiết bị. Mỗi tester là tài khoản Google thật độc lập cài và chạy app hằng ngày.',
        },
        {
          icon: FileCheck2,
          title: 'Hỗ trợ viết Production Questionnaire',
          desc: 'Soạn thảo chi tiết câu trả lời 3 phần Google Play yêu cầu dựa trên nhật ký kiểm thử và thay đổi bản build thực tế.',
        },
        {
          icon: ShieldCheck,
          title: 'Chia 2 đợt · Cam kết chạy lại',
          desc: 'Từ gói Tiêu chuẩn thanh toán 50% trước và 50% khi được duyệt Production. Bảo hành chạy lại miễn phí 1–2 lần nếu Google yêu cầu thêm.',
        },
      ]
    : [
        {
          icon: Smartphone,
          title: '100% Real Handsets (OS 11–15)',
          desc: 'Zero emulators or click farms. Distinct Google accounts on real Android devices install, opt-in, and stay active daily.',
        },
        {
          icon: FileCheck2,
          title: 'Production Questionnaire Craft',
          desc: 'We prepare tailored 3-part Google Play Production Access responses grounded in your build logs and tester feedback.',
        },
        {
          icon: ShieldCheck,
          title: '50% + 50% Split & Guarantee',
          desc: 'Pay half up front on Standard+ tiers and half after Store approval, backed by a 100% tester guarantee and free re-runs.',
        },
      ];

  return (
    <section
      aria-label={vi ? 'Bằng chứng vận hành thực tế' : 'Operational verification evidence'}
      className="bg-slate-50 border-b border-slate-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <SectionFade className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Real Play Console Screenshot Proof */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden flex flex-col justify-between">
            <div className="p-5 pb-3 flex items-center justify-between gap-2 border-b border-slate-100">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">
                  {vi ? 'Ảnh chụp Google Play Console thật' : 'Verified Play Console Evidence'}
                </p>
                <h2 className="text-base font-bold text-slate-900 mt-0.5">
                  {vi ? 'Cấp quyền Production sau 14 ngày' : 'Production Access Granted'}
                </h2>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700 shrink-0">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden />
                <span>Approved</span>
              </span>
            </div>

            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="group relative block w-full bg-slate-100 overflow-hidden focus-visible:outline-none focus-visible:shadow-focus"
              aria-label={vi ? 'Phóng to ảnh chứng thực Play Console' : 'Enlarge Play Console approval screenshot'}
            >
              <img
                src="/blog/07-playconsole-production-approved.jpg"
                alt={vi ? 'Ảnh chụp màn hình Google Play Console xác nhận cấp quyền Production' : 'Google Play Console screenshot showing Production access granted'}
                width={1200}
                height={750}
                className="w-full h-56 object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.02]"
              />
              <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-navy-950/90 text-white text-xs font-semibold shadow-md">
                <ZoomIn className="w-3.5 h-3.5" aria-hidden />
                <span>{vi ? 'Xem rõ' : 'Inspect'}</span>
              </span>
            </button>

            <div className="px-5 py-3.5 bg-white flex items-center justify-between gap-3 text-xs border-t border-slate-100">
              <span className="text-slate-600 font-medium">
                {vi ? 'Ảnh thực tế từ quá trình vận hành tại TE2SR.' : 'Actual Console approval from TE2SR ops.'}
              </span>
              <Link
                href="/blog"
                className="inline-flex items-center gap-1 font-semibold text-brand-700 hover:underline shrink-0"
              >
                <span>{vi ? 'Case studies' : 'Case studies'}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden />
              </Link>
            </div>
          </div>

          {/* Right: 3D Aperture Sculpture + 3 Operational Pillars */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Brand Aperture Sculpture Tile */}
            <div className="sm:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
              <div className="sm:col-span-5 rounded-xl overflow-hidden border border-slate-200 bg-slate-50 aspect-[16/10]">
                <img
                  src="/images/brand-aperture-emblem.webp"
                  alt="TE2SR App Aperture brand emblem"
                  width={1200}
                  height={675}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="sm:col-span-7 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">
                  Testing → Store Release
                </p>
                <h3 className="text-lg font-bold font-display text-slate-900">
                  {vi
                    ? 'Chuẩn hóa từ khung kiểm thử đến cổng phát hành chính thức'
                    : 'Built specifically for strict Apple & Google review gates'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {vi
                    ? 'Hệ nhận diện App Aperture thể hiện đúng nguyên tắc kỹ thuật của TE2SR: giữ app trong khung test 14 ngày ổn định trước khi mở góc phát hành Production.'
                    : 'Every submission combines disciplined 14-day Android closed testing telemetry with clean iOS App Store compliance review.'}
                </p>
              </div>
            </div>

            {pillars.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col gap-2.5 ${
                    idx === 2 ? 'sm:col-span-2' : ''
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-brand-50 border border-brand-200 text-brand-700 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" aria-hidden />
                    </div>
                    <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </SectionFade>
      </div>

      <Modal
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
        labelledBy="proof-modal-title"
        closeLabel={vi ? 'Đóng ảnh phóng to' : 'Close screenshot preview'}
        maxWidthClass="max-w-3xl"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between pr-8">
            <h3 id="proof-modal-title" className="text-base font-bold text-slate-900 font-display">
              {vi ? 'Chứng thực Google Play Production Access' : 'Google Play Production Access Verification'}
            </h3>
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700">
              Verified Console Screen
            </span>
          </div>
          <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
            <img
              src="/blog/07-playconsole-production-approved.jpg"
              alt="Google Play Console Production Approved full capture"
              width={1200}
              height={750}
              className="w-full h-auto"
            />
          </div>
        </div>
      </Modal>
    </section>
  );
};
