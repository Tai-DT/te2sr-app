'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Copy, Check, QrCode, Info } from 'lucide-react';
import {
  PAYMENT_METHODS,
  isConfigured,
  formatOrderAmount,
  formatVnd,
  CONFIRM_WINDOW,
} from '@/lib/payment';
import type { Currency } from '@/lib/pricing';
import { useLanguage } from '@/lib/i18n/language-context';

function CopyButton({ value, label }: { value: string; label?: string }) {
  const { lang } = useLanguage();
  const [copied, setCopied] = useState(false);
  const vi = lang === 'vi';
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(value).catch(() => {});
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }}
      className="shrink-0 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold inline-flex items-center gap-1 transition-colors"
      aria-label={label ? (vi ? `Sao chép ${label}` : `Copy ${label}`) : (vi ? 'Sao chép' : 'Copy')}
    >
      {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden /> : <Copy className="w-3.5 h-3.5" aria-hidden />}
      <span>{copied ? (vi ? 'Đã chép' : 'Copied') : (vi ? 'Chép' : 'Copy')}</span>
    </button>
  );
}

interface PaymentPanelProps {
  amountUsd: number | null;
  orderId: string;
  totalUsd?: number | null;
  currency?: Currency;
  depositShare?: 1 | 0.5;
  isMarketing?: boolean;
}

export const PaymentPanel: React.FC<PaymentPanelProps> = ({
  amountUsd,
  orderId,
  totalUsd,
  currency = 'USD',
  depositShare = 0.5,
  isMarketing = false,
}) => {
  const { lang } = useLanguage();
  const vi = lang === 'vi';
  const [active, setActive] = useState<'qr' | 'binance'>(currency === 'VND' ? 'qr' : 'binance');
  const [brokenQr, setBrokenQr] = useState<Record<string, boolean>>({});
  const qrRef = useRef<HTMLImageElement | null>(null);
  const method = PAYMENT_METHODS.find((m) => m.id === active) || PAYMENT_METHODS[0];
  const vndApprox = currency === 'USD' && amountUsd !== null ? formatVnd(amountUsd) : null;
  const showQr = Boolean(method.qrImage) && !brokenQr[method.id];

  const markQrBroken = useCallback(() => {
    setBrokenQr((s) => ({ ...s, [method.id]: true }));
  }, [method.id]);

  useEffect(() => {
    setActive(currency === 'VND' ? 'qr' : 'binance');
  }, [currency]);

  useEffect(() => {
    const el = qrRef.current;
    if (el && el.complete && el.naturalWidth === 0) markQrBroken();
  }, [markQrBroken, active]);

  const singlePayment = depositShare === 1;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden text-left">
      <div className="px-4 py-3.5 bg-slate-50 border-b border-slate-200">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
          {singlePayment
            ? (vi ? 'Số tiền cần thanh toán (100%)' : 'Amount due (100% upfront)')
            : (vi ? 'Số tiền cần thanh toán đợt 1 (50%)' : 'First instalment due (50%)')}
        </p>
        {amountUsd !== null ? (
          <div className="flex items-baseline gap-2 mt-1 flex-wrap">
            <span className="text-3xl font-bold tracking-tight text-slate-900">
              {formatOrderAmount(amountUsd, currency)}
            </span>
            {vndApprox && <span className="text-sm text-slate-600">≈ {vndApprox}</span>}
            {!singlePayment && totalUsd ? (
              <span className="text-xs text-slate-600">
                {isMarketing
                  ? (vi
                      ? `(50% của ${formatOrderAmount(totalUsd, currency)} — 50% còn lại khi bàn giao chiến dịch)`
                      : `(50% of ${formatOrderAmount(totalUsd, currency)} — remaining 50% on delivery)`)
                  : (vi
                      ? `(50% của ${formatOrderAmount(totalUsd, currency)} — 50% còn lại khi app live)`
                      : `(50% of ${formatOrderAmount(totalUsd, currency)} — remaining 50% when live)`)}
              </span>
            ) : null}
          </div>
        ) : (
          <p className="text-base font-semibold text-slate-900 mt-1">
            {vi
              ? 'Báo giá riêng — kỹ sư sẽ liên hệ xác nhận số tiền'
              : 'Custom quote — our engineer will confirm the exact price'}
          </p>
        )}
      </div>

      {/* Method tabs */}
      <div className="flex gap-1 p-1.5 bg-white border-b border-slate-200" role="tablist">
        {PAYMENT_METHODS.map((m) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={active === m.id}
            onClick={() => setActive(m.id)}
            className={`flex-1 h-10 px-3 rounded-lg text-xs font-semibold transition-colors ${
              active === m.id
                ? 'bg-brand-600 text-white'
                : 'bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {m.id === 'qr'
              ? (vi ? 'Chuyển khoản QR (VND)' : 'Bank QR (Vietnam)')
              : 'Binance Pay (USD/USDT)'}
          </button>
        ))}
      </div>

      <div className="p-4 space-y-3">
        <p className="text-xs text-slate-600">{method.hint}</p>

        {isConfigured(method) ? (
          <>
            {showQr ? (
              <div className="flex justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  ref={qrRef}
                  src={method.qrImage}
                  width={208}
                  height={208}
                  alt={vi ? `Mã QR thanh toán — ${method.label}` : `Payment QR code — ${method.label}`}
                  onError={markQrBroken}
                  className="w-52 h-52 object-contain rounded-xl border border-slate-200 bg-white p-2"
                />
              </div>
            ) : null}

            <div className="space-y-2">
              {method.fields
                .filter((f) => f.value.trim() !== '')
                .map((f) => (
                  <div
                    key={f.label}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
                  >
                    <span className="text-xs text-slate-600 shrink-0">{f.label}</span>
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className={`text-xs font-semibold text-slate-900 truncate ${f.mono ? 'font-mono' : ''}`}
                      >
                        {f.value}
                      </span>
                      <CopyButton value={f.value} label={f.label} />
                    </span>
                  </div>
                ))}
            </div>
          </>
        ) : (
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200">
            <QrCode className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden />
            <p className="text-xs text-amber-900 leading-relaxed">
              {vi ? 'Thông tin thanh toán đang cập nhật. Nhắn Zalo/WhatsApp để nhận QR cho đơn ' : 'Payment details are updating. Contact chat support for order '}
              <span className="font-mono font-semibold">{orderId}</span>.
            </p>
          </div>
        )}

        {/* Transfer memo */}
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-slate-800">
            {vi ? 'Nội dung chuyển khoản ' : 'Transfer note / memo '}
            <span className="text-red-700">{vi ? '(bắt buộc)' : '(required)'}</span>
          </p>
          <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-brand-50 border border-brand-200">
            <span className="font-mono text-sm font-bold text-brand-800 truncate">{orderId}</span>
            <CopyButton value={orderId} label={vi ? 'nội dung chuyển khoản' : 'order ID'} />
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            {isMarketing
              ? (vi
                  ? 'Ghi đúng mã đơn để đối soát nhanh. Thiếu mã đơn sẽ làm chậm quá trình khởi động chiến dịch.'
                  : 'Include this exact order ID so our team can start your campaign promptly.')
              : (vi
                  ? 'Ghi đúng mã đơn để đối soát nhanh. Thiếu mã đơn sẽ làm chậm quá trình kích hoạt.'
                  : 'Include this exact order ID so our team can activate your test immediately.')}
          </p>
        </div>

        <div className="flex items-start gap-2 pt-1">
          <Info className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" aria-hidden />
          <p className="text-xs text-slate-600 leading-relaxed">
            {vi
              ? `Sau khi chuyển, kỹ sư TE2SR đối soát trong khoảng ${CONFIRM_WINDOW} và kích hoạt ngay. Có thể gửi ảnh biên lai qua khung chat để xác nhận nhanh hơn.`
              : `After transfer, TE2SR verifies within ${CONFIRM_WINDOW} and starts your campaign. Send the receipt in order chat to speed up activation.`}
          </p>
        </div>
      </div>
    </div>
  );
};
