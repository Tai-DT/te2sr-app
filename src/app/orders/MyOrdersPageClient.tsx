'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button, buttonVariants } from '@/components/ui/Button';
import { inputClassName } from '@/components/ui/Input';
import { useLanguage } from '@/lib/i18n/language-context';
import { api, ApiError } from '@/lib/api-client';
import { useAuth } from '@/lib/auth';
import { ApertureLoadingBlock, RevealGrid, RevealItem, ScrollProgressBar } from '@/components/motion/MotionPrimitives';
import { AnimatedAperture } from '@/components/brand/AnimatedAperture';
import type { Order, OrderMessage, OrderStatus } from '@/lib/types';
import { depositShareOf, formatMoney, isPackageTier, needsClosedTesting, PACKAGES, pick } from '@/lib/pricing';
import {
  Package,
  Loader2,
  AlertCircle,
  LogIn,
  MessageSquare,
  Send,
  CheckCircle2,
  Circle,
  RefreshCw,
  Smartphone,
  Apple,
  Globe,
  Clock,
  Users,
  Copy,
  Check,
  FileText,
  ExternalLink,
  ChevronDown,
} from 'lucide-react';

const STATUS_STYLE: Record<OrderStatus, { badge: string; dot: string; key: string }> = {
  Pending: { badge: 'bg-amber-50 border-amber-200 text-amber-700', dot: 'bg-amber-600', key: 'adm_status_pending' },
  'In Progress': { badge: 'bg-brand-50 border-brand-200 text-brand-700', dot: 'bg-brand-600', key: 'adm_status_in_progress' },
  Completed: { badge: 'bg-emerald-50 border-emerald-200 text-emerald-700', dot: 'bg-emerald-700', key: 'adm_status_completed' },
  Rejected: { badge: 'bg-red-50 border-red-200 text-red-700', dot: 'bg-red-700', key: 'adm_status_rejected' },
};

const TESTING_DAYS = 14;
const GOOGLE_GROUP_EMAIL = 'te2sr@googlegroups.com';

function testingCountdown(startedAt: string | null) {
  if (!startedAt) return null;
  const start = new Date(startedAt).getTime();
  if (Number.isNaN(start)) return null;
  const elapsedDays = Math.max(0, Math.floor((Date.now() - start) / 86_400_000));
  const daysLeft = Math.max(0, TESTING_DAYS - elapsedDays);
  const pct = Math.min(100, Math.round((Math.min(elapsedDays, TESTING_DAYS) / TESTING_DAYS) * 100));
  return { elapsedDays, daysLeft, pct, done: daysLeft === 0, dayNo: Math.min(elapsedDays + 1, TESTING_DAYS) };
}

function safeHttpUrl(raw: string | null): string | null {
  if (!raw) return null;
  try {
    const u = new URL(raw);
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.toString() : null;
  } catch {
    return null;
  }
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getUTCDate())}/${p(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`;
}

function PlatformIcon({ platform }: { platform: Order['platform'] }) {
  if (platform === 'Android') return <Smartphone className="w-3.5 h-3.5" aria-hidden />;
  if (platform === 'iOS') return <Apple className="w-3.5 h-3.5" aria-hidden />;
  return <Globe className="w-3.5 h-3.5" aria-hidden />;
}

function PaymentSteps({ order }: { order: Order }) {
  const { lang, t } = useLanguage();
  const share = depositShareOf(order.packageTier);
  if (share === 1) {
    const done = order.paidDeposit || order.paidFinal;
    return (
      <div className="flex">
        <div
          className={`flex-1 flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold ${
            done
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
              : 'bg-slate-50 border-slate-200 text-slate-600'
          }`}
        >
          {done
            ? <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden />
            : <Circle className="w-4 h-4 shrink-0" aria-hidden />}
          <span className="truncate">{lang === 'vi' ? 'Thanh toán 100% trước' : '100% upfront payment'}</span>
          {order.packagePrice !== null && (
            <span className="ml-auto shrink-0">{formatMoney(order.packagePrice, order.currency)}</span>
          )}
        </div>
      </div>
    );
  }
  const half = order.packagePrice !== null ? order.packagePrice / 2 : null;
  const steps = [
    { done: order.paidDeposit, label: t('adm_payment_deposit'), amount: half },
    { done: order.paidFinal, label: t('adm_payment_final'), amount: half },
  ];
  return (
    <div className="flex flex-col sm:flex-row gap-2">
      {steps.map((s) => (
        <div
          key={s.label}
          className={`flex-1 flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold ${
            s.done
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
              : 'bg-slate-50 border-slate-200 text-slate-600'
          }`}
        >
          {s.done
            ? <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden />
            : <Circle className="w-4 h-4 shrink-0" aria-hidden />}
          <span className="truncate">{s.label}</span>
          {s.amount !== null && <span className="ml-auto shrink-0">{formatMoney(s.amount, order.currency)}</span>}
        </div>
      ))}
    </div>
  );
}

/** Tiến độ 14 ngày & hướng dẫn kích hoạt / chuẩn bị nộp Production cho Android. */
function AndroidTestingProgress({ order }: { order: Order }) {
  const { lang, t } = useLanguage();
  const vi = lang === 'vi';
  const [copiedGroup, setCopiedGroup] = useState(false);
  const [copiedTpl, setCopiedTpl] = useState(false);
  const cd = testingCountdown(order.testingStartedAt);
  const testersCount = order.packageTier && isPackageTier(order.packageTier)
    ? PACKAGES[order.packageTier].testers ?? 12
    : 12;

  const templateAnswer = vi
    ? [
        `1. Cách tuyển & phân phối tester: Mời ${testersCount} người dùng Android thật qua Google Group trên đường dẫn closed testing để kiểm thử tính năng cốt lõi trong 14 ngày liên tục.`,
        `2. Phản hồi thu được: Tester kiểm tra luồng đăng nhập, giao diện đa kích thước màn hình, kiểm thử thao tác hàng ngày và ghi nhận các điểm cần chỉnh UX/tốc độ phản hồi.`,
        `3. Thay đổi đã thực hiện: Cập nhật bản build mới trong quá trình thử nghiệm để khắc phục lỗi giao diện, tinh chỉnh câu chữ và kiểm tra lại ổn định Android Vitals trước khi xin Production.`,
      ].join('\n')
    : [
        `1. Tester recruitment & distribution: Invited ${testersCount} real Android testers via Google Group opt-in link on the closed testing track for 14 continuous days.`,
        `2. Engagement & feedback received: Testers exercised onboarding and core flows daily across multiple Android screen sizes and OS versions, reporting UI alignment and UX polish notes.`,
        `3. Updates made: Published an updated build mid-cycle addressing layout feedback and verified crash-free sessions in Android Vitals before applying for production access.`,
      ].join('\n');

  return (
    <div className="mt-3 space-y-2.5">
      <div className="p-3 rounded-xl bg-brand-50/70 border border-brand-200 space-y-2">
        <div className="flex items-center justify-between gap-2 text-xs font-bold text-brand-700">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden />
            {t('adm_countdown_title')}
          </span>
          {cd ? (
            <span className={cd.done ? 'text-emerald-700' : 'text-brand-700'}>
              {cd.done
                ? t('adm_countdown_done')
                : `${t('adm_testing_progress')} ${cd.dayNo}/${TESTING_DAYS} · ${cd.daysLeft} ${t('adm_days_remaining')}`}
            </span>
          ) : (
            <span className="text-slate-600 font-semibold">{t('adm_countdown_not_started')}</span>
          )}
        </div>

        {cd ? (
          <div className="space-y-2">
            {/* Stitch-aligned 14-day discrete tick strip */}
            <div className="grid grid-cols-7 sm:grid-cols-[repeat(14,minmax(0,1fr))] gap-1" aria-hidden="true">
              {Array.from({ length: TESTING_DAYS }, (_, idx) => {
                const day = idx + 1;
                const isDone = cd.done || day < cd.dayNo;
                const isCurrent = !cd.done && day === cd.dayNo;
                return (
                  <div key={day} className="space-y-1 text-center">
                    <div
                      className={`h-2 rounded-full transition-colors duration-300 ${
                        isDone
                          ? 'bg-emerald-600'
                          : isCurrent
                            ? 'bg-brand-600'
                            : 'bg-slate-200'
                      }`}
                    />
                    <span className={`block font-mono text-xs tabular-nums ${isCurrent ? 'font-bold text-brand-700' : 'text-slate-600'}`}>
                      D{day}
                    </span>
                  </div>
                );
              })}
            </div>
            <div
              role="progressbar"
              aria-label={t('adm_countdown_title')}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={cd.pct}
              className="h-2 bg-slate-200 rounded-full overflow-hidden"
            >
              <div
                className={`h-full rounded-full transition-[width] duration-500 ${cd.done ? 'bg-emerald-600' : 'bg-brand-600'}`}
                style={{ width: `${cd.pct}%` }}
              />
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
            <span className="inline-flex items-center gap-1.5 text-slate-700 font-medium">
              <Users className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden />
              {vi ? 'Thêm Google Group vào Closed Testing:' : 'Add Google Group to Closed Testing:'}{' '}
              <code className="font-mono font-bold text-brand-700 select-all">{GOOGLE_GROUP_EMAIL}</code>
            </span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(GOOGLE_GROUP_EMAIL).catch(() => {});
                setCopiedGroup(true);
                setTimeout(() => setCopiedGroup(false), 1800);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-brand-200 text-brand-700 font-bold hover:bg-brand-50 transition-colors"
            >
              {copiedGroup ? <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden /> : <Copy className="w-3.5 h-3.5" aria-hidden />}
              <span>{copiedGroup ? t('order_copied') : t('order_copy_email')}</span>
            </button>
          </div>
        )}
      </div>

      <details className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs group">
        <summary className="flex items-center justify-between gap-2 cursor-pointer list-none font-bold text-slate-800">
          <span className="inline-flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-brand-600 shrink-0" aria-hidden />
            {vi ? 'Checklist nộp Production & mẫu Production Questionnaire' : 'Production Readiness Checklist & Questionnaire Template'}
          </span>
          <ChevronDown className="w-3.5 h-3.5 text-slate-500 transition-transform group-open:rotate-180" aria-hidden />
        </summary>
        <div className="mt-2.5 pt-2.5 border-t border-slate-200 space-y-2.5 text-slate-700">
          <ul className="space-y-1 list-disc pl-4 font-medium">
            <li>{vi ? 'Giữ tối thiểu 12 tester opt-in liên tục suốt 14 ngày (không gỡ app giữa chừng).' : 'Keep 12+ opted-in testers active across all 14 continuous days.'}</li>
            <li>{vi ? 'Đẩy ít nhất 1–2 bản cập nhật (AAB) trong 14 ngày để thể hiện vòng lặp tiếp thu feedback.' : 'Push 1–2 bundle updates during the 14 days to show iteration on feedback.'}</li>
            <li>{vi ? 'Hoàn thiện Data Safety, Privacy Policy URL và kiểm tra Android Vitals không crash.' : 'Verify Data Safety, Privacy Policy URL, and crash-free Android Vitals.'}</li>
          </ul>
          <div className="bg-white border border-slate-200 rounded-lg p-2.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-slate-900">
                {vi ? 'Gợi ý trả lời 3 câu hỏi Production:' : 'Sample answers for Production questions:'}
              </span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(templateAnswer).catch(() => {});
                  setCopiedTpl(true);
                  setTimeout(() => setCopiedTpl(false), 1800);
                }}
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold"
              >
                {copiedTpl ? <Check className="w-3 h-3 text-emerald-700" aria-hidden /> : <Copy className="w-3 h-3" aria-hidden />}
                <span>{copiedTpl ? (vi ? 'Đã chép' : 'Copied') : (vi ? 'Chép mẫu' : 'Copy template')}</span>
              </button>
            </div>
            <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-700">
              {templateAnswer}
            </pre>
          </div>
        </div>
      </details>
    </div>
  );
}

function OrderChat({ orderId }: { orderId: string }) {
  const { t } = useLanguage();
  const tRef = useRef(t);
  tRef.current = t;
  const [messages, setMessages] = useState<OrderMessage[] | null>(null);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  const load = useCallback(async () => {
    try {
      setMessages(await api.listMessages(orderId));
      setError(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : tRef.current('myorders_chat_error'));
    }
  }, [orderId]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => { endRef.current?.scrollIntoView({ block: 'nearest' }); }, [messages]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const body = text.trim();
    if (!body || sending) return;
    setSending(true);
    setError(null);
    try {
      const msg = await api.sendMessage(orderId, body);
      setMessages((prev) => [...(prev ?? []), msg]);
      setText('');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : tRef.current('myorders_chat_error'));
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="mt-3 pt-3 border-t border-slate-200 space-y-3">
      <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
        {messages === null ? (
          <p className="text-xs text-slate-600 flex items-center gap-2">
            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden />
            {t('myorders_chat_loading')}
          </p>
        ) : messages.length === 0 ? (
          <p className="text-xs text-slate-600">{t('myorders_chat_empty')}</p>
        ) : (
          messages.map((m) => (
            <div key={m.id} className={`flex ${m.role === 'admin' ? 'justify-start' : 'justify-end'}`}>
              <div
                className={`max-w-[85%] px-3 py-2 rounded-2xl text-xs leading-relaxed ${
                  m.role === 'admin'
                    ? 'bg-slate-100 text-slate-800 rounded-tl-sm'
                    : 'bg-brand-600 text-white rounded-tr-sm'
                }`}
              >
                <p className={`text-xs font-semibold mb-0.5 ${m.role === 'admin' ? 'text-slate-600' : 'text-brand-100'}`}>
                  {m.senderName} · {formatDate(m.createdAt)}
                </p>
                <p className="whitespace-pre-wrap break-words">{m.text}</p>
              </div>
            </div>
          ))
        )}
        <div ref={endRef} />
      </div>

      {error && (
        <p role="alert" className="text-xs text-red-700 flex items-center gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden />
          {error}
        </p>
      )}

      <form onSubmit={send} className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t('myorders_chat_placeholder')}
          className={inputClassName(false, 'flex-1 min-w-0 h-11 px-3 text-xs')}
        />
        <Button
          type="submit"
          variant="primary"
          size="md"
          disabled={sending || !text.trim()}
          loading={sending}
          aria-label={t('myorders_chat_send')}
          className="shrink-0 px-4"
        >
          {!sending && <Send className="w-4 h-4" aria-hidden />}
        </Button>
      </form>
    </div>
  );
}

function OrderCard({ order }: { order: Order }) {
  const { lang, t } = useLanguage();
  const [chatOpen, setChatOpen] = useState(false);
  const style = STATUS_STYLE[order.status] ?? STATUS_STYLE.Pending;
  const tierName = order.packageTier && isPackageTier(order.packageTier)
    ? pick(PACKAGES[order.packageTier].name, lang)
    : null;
  const SERVICE_KEY_MAP: Record<string, string> = {
    Testing: 'adm_svc_testing',
    Publishing: 'adm_svc_publishing',
    Marketing: 'adm_svc_marketing',
    Promotion_5Star: 'adm_svc_promotion',
    DesignAnalyzer: 'adm_svc_design',
    WebTesting: 'adm_svc_webtest',
    WebDesign: 'adm_svc_web',
    AppDevelopment: 'adm_svc_appdev',
    AppSEO: 'adm_svc_aseo',
    WebSEO: 'adm_svc_wseo',
    PageManagement: 'adm_svc_page',
  };
  const serviceLabel = SERVICE_KEY_MAP[order.serviceType]
    ? t(SERVICE_KEY_MAP[order.serviceType])
    : order.serviceType;
  const safeUrl = safeHttpUrl(order.testingUrl);
  const showAndroidProgress = needsClosedTesting(order.serviceType, order.platform, order.packageTier);

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-slate-300 hover:shadow-md transition-[box-shadow,border-color] duration-200">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="min-w-0">
          <h2 className="font-bold text-slate-900 truncate">{order.appName}</h2>
          <p className="text-xs text-slate-600 mt-0.5">
            <span className="font-mono font-semibold text-brand-700">{order.id}</span>
            {' · '}{formatDate(order.createdAt)}
          </p>
        </div>
        <span className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold ${style.badge}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} aria-hidden />
          {t(style.key)}
        </span>
      </div>

      <div className="flex items-center gap-3 mt-3 text-xs text-slate-600 font-semibold flex-wrap">
        <span className="inline-flex items-center gap-1.5">
          <PlatformIcon platform={order.platform} />
          {order.platform}
        </span>
        <span className="text-slate-300" aria-hidden>|</span>
        <span>{tierName ? `${serviceLabel} · ${tierName}` : serviceLabel}</span>
        <span className="text-slate-300" aria-hidden>|</span>
        <span className="font-bold text-slate-900">
          {order.packagePrice !== null ? formatMoney(order.packagePrice, order.currency) : t('myorders_quote_price')}
        </span>
        {safeUrl && (
          <>
            <span className="text-slate-300" aria-hidden>|</span>
            <a
              href={safeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-brand-700 hover:underline"
            >
              <span>{showAndroidProgress ? 'Opt-in link' : (lang === 'vi' ? 'Link dự án' : 'Project link')}</span>
              <ExternalLink className="w-3 h-3" aria-hidden />
            </a>
          </>
        )}
      </div>

      {order.packagePrice !== null && (
        <div className="mt-3">
          <PaymentSteps order={order} />
        </div>
      )}

      {showAndroidProgress && <AndroidTestingProgress order={order} />}

      <button
        type="button"
        onClick={() => setChatOpen((v) => !v)}
        className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 hover:text-brand-800 py-1 transition-colors"
        aria-expanded={chatOpen}
      >
        <MessageSquare className="w-3.5 h-3.5" aria-hidden />
        {chatOpen ? t('myorders_chat_hide') : t('myorders_chat_show')}
      </button>

      {chatOpen && <OrderChat orderId={order.id} />}
    </article>
  );
}

export default function MyOrdersPageClient() {
  const { t } = useLanguage();
  const tRef = useRef(t);
  tRef.current = t;
  const { user, loading: authLoading, openAuthModal } = useAuth();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    setRefreshing(true);
    try {
      setOrders(await api.listOrders());
      setError(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : tRef.current('myorders_load_error'));
    } finally {
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => { void load(); }, [load]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <ScrollProgressBar />
      <Navbar />
      <main id="main-content" className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <AnimatedAperture size={22} mode="intro" className="shrink-0" />
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-brand-700">
                CONSOLE · CLIENT ORDERS
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 font-display flex items-center gap-2.5 leading-[1.15]">
              {t('myorders_title')}
            </h1>
            <p className="text-sm text-slate-600">{t('myorders_subtitle')}</p>
          </div>
          {user && orders && (
            <Link
              href="/services/testing"
              className={buttonVariants({ variant: 'primary', size: 'sm', cta: true, className: 'self-start sm:self-end' })}
            >
              <span>+ {t('btn_start')}</span>
            </Link>
          )}
        </header>

        {user && orders && orders.length > 0 && (
          <section aria-label="Order summary" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-600">
                {t('admin_total_orders')}
              </div>
              <div className="mt-2 font-mono text-3xl font-extrabold text-slate-900 tabular-nums">
                {orders.length}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="text-xs font-bold uppercase tracking-wider text-brand-700">
                {t('adm_stat_in_progress')}
              </div>
              <div className="mt-2 font-mono text-3xl font-extrabold text-brand-600 tabular-nums">
                {orders.filter((o) => o.status === 'In Progress').length}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                {t('adm_stat_completed')}
              </div>
              <div className="mt-2 font-mono text-3xl font-extrabold text-emerald-700 tabular-nums">
                {orders.filter((o) => o.status === 'Completed').length}
              </div>
            </div>
          </section>
        )}

        {authLoading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 shadow-sm">
            <ApertureLoadingBlock size={42} label={t('myorders_loading')} />
          </div>
        ) : !user ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
            <div className="w-12 h-12 rounded-full bg-brand-50 border border-brand-200 text-brand-600 flex items-center justify-center mx-auto">
              <LogIn className="w-6 h-6" aria-hidden />
            </div>
            <h2 className="mt-3 font-bold text-slate-900">{t('myorders_signin_title')}</h2>
            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed max-w-md mx-auto">
              {t('myorders_signin_desc')}
            </p>
            <Button variant="primary" size="md" cta onClick={openAuthModal} className="mt-4">
              {t('myorders_signin_cta')}
            </Button>
          </div>
        ) : error ? (
          <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" aria-hidden />
            <div className="min-w-0">
              <p className="text-xs text-red-700 font-semibold">{error}</p>
              <button type="button" onClick={() => void load()} className="mt-2 text-xs font-bold text-red-700 underline">
                {t('myorders_retry')}
              </button>
            </div>
          </div>
        ) : orders === null ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 shadow-sm">
            <ApertureLoadingBlock size={42} label={t('myorders_loading')} />
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
            <div className="w-12 h-12 rounded-full bg-slate-100 border border-slate-200 text-slate-500 flex items-center justify-center mx-auto">
              <Package className="w-6 h-6" aria-hidden />
            </div>
            <h2 className="mt-3 font-bold text-slate-900">{t('myorders_empty_title')}</h2>
            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed max-w-md mx-auto">
              {t('myorders_empty_desc')}
            </p>
            <Link
              href="/"
              className={buttonVariants({ variant: 'primary', size: 'md', cta: true, className: 'mt-4' })}
            >
              {t('myorders_empty_cta')}
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-600">
              <span>{orders.length} {t('myorders_count_suffix')}</span>
              <button
                type="button"
                onClick={() => void load()}
                disabled={refreshing}
                className="inline-flex items-center gap-1.5 font-semibold text-slate-700 hover:text-brand-700 disabled:opacity-50 py-1 transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} aria-hidden />
                {t('myorders_refresh')}
              </button>
            </div>
            <RevealGrid className="space-y-4">
              {orders.map((o) => (
                <RevealItem key={o.id}>
                  <OrderCard order={o} />
                </RevealItem>
              ))}
            </RevealGrid>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
