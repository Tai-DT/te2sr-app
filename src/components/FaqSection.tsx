'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { HelpCircle, ChevronDown } from 'lucide-react';
import { useLanguage } from '@/lib/i18n/language-context';
import { formatMoney, MIN_PRICE, currencyForLang } from '@/lib/pricing';
import { motionTokens } from '@/lib/motionTokens';
import { Badge } from './ui/Badge';

export const FaqSection: React.FC = () => {
  const { lang } = useLanguage();
  const vi = lang === 'vi';
  const cur = currencyForLang(lang);
  const reduce = useReducedMotion();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const items = vi
    ? [
        {
          q: 'Google Play closed testing yêu cầu những gì?',
          a: 'Với tài khoản nhà phát triển cá nhân tạo sau tháng 11/2023, Google Play yêu cầu ít nhất 12 tester opt-in và duy trì cài đặt liên tục trong 14 ngày trước khi nộp xét duyệt Production. Tester phải là tài khoản Google thật trên thiết bị Android thực tế.',
        },
        {
          q: 'Chạy đủ 12 tester ở TE2SR mất bao lâu?',
          a: 'Tối thiểu 14 ngày liên tục theo quy định Google Play. Bạn theo dõi tiến độ từng ngày (ngày X/14) trong cổng đơn hàng của mình.',
        },
        {
          q: 'Chi phí tại TE2SR là bao nhiêu?',
          a: `Gói Google Play Closed Testing bắt đầu từ ${formatMoney(MIN_PRICE[cur], cur)} (Cơ bản 12 tester · log crash cơ bản), Tiêu chuẩn 590.000đ (12 tester · phân tích kiểm tra lỗi 2 lần/tuần + viết sẵn questionnaire + bảo hành chạy lại), Trọn gói Production 990.000đ (12 tester · phân tích lỗi Play Vitals & chính sách chuyên sâu). Gói iOS từ 790.000đ, Combo 2 store từ 2.290.000đ và Marketing cho app từ 990.000đ. Phí tài khoản Google ($25) và Apple ($99/năm) khách tự trả trực tiếp cho store.`,
        },
        {
          q: 'Thanh toán như thế nào?',
          a: 'Gói Cơ bản (300.000đ) và iOS Hướng dẫn (790.000đ) thanh toán 100% trước để kích hoạt ngay. Các gói Tiêu chuẩn trở lên (590.000đ+) chia 2 đợt 50% + 50%: đợt 1 khi bắt đầu, đợt 2 khi app được cấp quyền / live / nghiệm thu.',
        },
        {
          q: 'Chính sách bảo hành và hoàn tiền ra sao?',
          a: 'Hoàn tiền 100% ở gói Cơ bản nếu TE2SR để số tester tụt dưới 12 trong 14 ngày. Gói Tiêu chuẩn được chạy lại miễn phí 1 lần và Trọn gói Production chạy lại tới 2 lần nếu bị Google báo "More testing required".',
        },
        {
          q: 'TE2SR có tặng đánh giá 5 sao không?',
          a: 'Không. Google Play và App Store cấm tuyệt đối đánh giá có thưởng hoặc mua bán review (có thể bị khoá vĩnh viễn tài khoản developer). TE2SR chỉ hỗ trợ tối ưu ASO và hướng dẫn tích hợp In-App Review API đúng chính sách.',
        },
      ]
    : [
        {
          q: 'What does Google Play closed testing require?',
          a: 'Personal Google Play developer accounts created after November 2023 require at least 12 opted-in testers running your app continuously for 14 days on real Android devices before applying for production access.',
        },
        {
          q: 'How long does testing take at TE2SR?',
          a: 'A minimum of 14 consecutive days as mandated by Google Play. You can track day X/14 directly in your order portal.',
        },
        {
          q: 'How much does it cost?',
          a: 'Google Play Closed Testing starts at $15 (Basic, 12 testers + basic crash logging), Standard $25 (12 testers + twice-weekly bug/UX analysis + custom questionnaire + 1 free re-run), and Production Done-for-you $39 (12 testers + deep Play Vitals crash/ANR analysis). App Store packages start at $35, dual-store combos at $99, and App Marketing at $45. Store registration fees ($25 Google / $99/yr Apple) are paid directly to the stores.',
        },
        {
          q: 'How does payment work?',
          a: 'Basic ($15) and iOS Guided ($35) are paid 100% upfront. All Standard+ and Marketing packages split 50% to start and 50% upon production approval, launch, or delivery. We accept Vietnam bank QR and Binance Pay.',
        },
        {
          q: 'What is the refund and re-run guarantee?',
          a: 'Basic includes a 100% refund if TE2SR lets active testers drop below 12. Standard includes 1 free 14-day re-run and Production Done-for-you covers up to 2 re-runs if Google requests more testing.',
        },
        {
          q: 'Do you sell or gift 5-star reviews?',
          a: 'No. Incentivized or purchased reviews violate Google Play and Apple App Store policies and risk permanent developer account termination. Instead, we help you set up the official In-App Review API and compliant ASO.',
        },
      ];

  return (
    <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20 space-y-8">
      <div className="text-center space-y-2.5">
        <Badge tone="neutral">
          <HelpCircle className="w-3.5 h-3.5 text-brand-600" aria-hidden />
          <span>FAQ</span>
        </Badge>
        <h2 className="text-2xl sm:text-4xl font-extrabold font-display text-slate-900 leading-[1.15]">
          {vi ? 'Câu hỏi thường gặp' : 'Frequently Asked Questions'}
        </h2>
      </div>

      <div className="space-y-3">
        {items.map((item, idx) => {
          const isOpen = openIndex === idx;
          const panelId = `faq-panel-${idx}`;
          const btnId = `faq-btn-${idx}`;
          return (
            <div
              key={item.q}
              className={`rounded-2xl border bg-white transition-colors ${
                isOpen ? 'border-brand-600/40 shadow-md' : 'border-slate-200 shadow-sm hover:border-slate-300'
              }`}
            >
              <button
                id={btnId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full flex items-center justify-between gap-4 p-5 text-left font-bold text-sm sm:text-base text-slate-900 rounded-2xl focus-visible:outline-none focus-visible:shadow-focus"
              >
                <span>{item.q}</span>
                <motion.span
                  animate={{ rotate: isOpen ? 180 : 0 }}
                  transition={reduce ? { duration: 0 } : motionTokens.spring.tactile}
                  className="shrink-0 text-slate-600"
                >
                  <ChevronDown className="w-4 h-4" aria-hidden />
                </motion.span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={panelId}
                    role="region"
                    aria-labelledby={btnId}
                    initial={reduce ? false : { opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={reduce ? undefined : { opacity: 0, height: 0 }}
                    transition={{ duration: motionTokens.duration.fast, ease: motionTokens.easing.smooth }}
                    className="overflow-hidden"
                  >
                    <p className="px-5 pb-5 text-sm text-slate-600 leading-relaxed max-w-[68ch]">
                      {item.a}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
};
