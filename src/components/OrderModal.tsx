'use client';

import React, { useState, useEffect, useId } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/lib/i18n/language-context';
import { api, ApiError } from '@/lib/api-client';
import type { Currency, Order, PackageTier, Platform, ServiceType } from '@/lib/types';
import {
  ADDONS,
  DEFAULT_TIER,
  PACKAGES,
  PACKAGE_GROUPS,
  currencyForLang,
  depositShareOf,
  formatMoney,
  isAddonCompatible,
  needsClosedTesting,
  pick,
  priceOf,
} from '@/lib/pricing';
import { PaymentPanel } from './PaymentPanel';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { inputClassName } from './ui/Input';
import {
  CheckCircle2,
  Send,
  Rocket,
  TestTube,
  BadgeDollarSign,
  AlertCircle,
  Users,
  Copy,
  Check,
  CreditCard,
  Link2,
  Globe,
  Code2,
  MessageSquare,
  TrendingUp,
  Search,
  MonitorCheck,
  Megaphone,
} from 'lucide-react';

interface OrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialService?: ServiceType;
  initialPlatform?: Platform;
  initialTier?: PackageTier;
  initialCurrency?: Currency;
}

const QUOTE_ONLY_LIST: ServiceType[] = [
  'WebTesting',
  'WebDesign',
  'AppDevelopment',
  'AppSEO',
  'WebSEO',
  'PageManagement',
];

function inferTierFromProps(service: ServiceType, platform: Platform, explicit?: PackageTier): PackageTier {
  if (explicit && explicit in PACKAGES) return explicit;
  if (service === 'Marketing') return DEFAULT_TIER.Marketing;
  if (service === 'Publishing') return platform === 'Both' ? 'combo' : DEFAULT_TIER.Publishing;
  if (service === 'Testing') return DEFAULT_TIER.Testing;
  if (platform === 'Android') return 'gp_basic';
  if (platform === 'iOS') return 'ios_full';
  return 'combo';
}

export const OrderModal: React.FC<OrderModalProps> = ({
  isOpen,
  onClose,
  initialService = 'Testing',
  initialPlatform = 'Both',
  initialTier,
  initialCurrency,
}) => {
  const { lang, t } = useLanguage();
  const vi = lang === 'vi';
  const uid = useId();
  const router = useRouter();

  const normalizedInitialService: ServiceType =
    initialService === 'Promotion_5Star' ? 'AppSEO' : initialService;

  const [serviceType, setServiceType] = useState<ServiceType>(normalizedInitialService);
  const [packageTier, setPackageTier] = useState<PackageTier>(
    inferTierFromProps(normalizedInitialService, initialPlatform, initialTier),
  );
  const [currency, setCurrency] = useState<Currency>(initialCurrency ?? currencyForLang(lang));
  const [addonIds, setAddonIds] = useState<string[]>([]);

  const [appName, setAppName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [targetCountries, setTargetCountries] = useState('Vietnam, USA, Japan');
  const [testingUrl, setTestingUrl] = useState('');
  const [details, setDetails] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedOrder, setSubmittedOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');
  const [copiedGroup, setCopiedGroup] = useState(false);

  const googleGroupEmail = 'te2sr@googlegroups.com';
  const isQuoteOnly = QUOTE_ONLY_LIST.includes(serviceType);
  const activePkg = PACKAGES[packageTier];
  const isMarketing = activePkg.service === 'Marketing';
  const showsClosedTesting = needsClosedTesting(activePkg.service, activePkg.platform, activePkg.tier);
  const availableAddons = ADDONS.filter(
    (a) => !a.from && isAddonCompatible(a.id, activePkg.service, activePkg.platform, activePkg.tier),
  );

  useEffect(() => {
    if (!isOpen) return;
    const svc = initialService === 'Promotion_5Star' ? 'AppSEO' : initialService;
    setServiceType(svc);
    setPackageTier(inferTierFromProps(svc, initialPlatform, initialTier));
    setCurrency(initialCurrency ?? currencyForLang(lang));
    setAddonIds([]);
    setError('');
  }, [isOpen, initialService, initialPlatform, initialTier, initialCurrency, lang]);

  const toggleAddon = (id: string) => {
    setAddonIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const basePrice = priceOf(packageTier, currency);
  const addonsTotal = availableAddons
    .filter((a) => addonIds.includes(a.id))
    .reduce((sum, a) => sum + a.price[currency], 0);
  const totalPrice = basePrice + addonsTotal;
  const dueUpfront = activePkg.depositShare === 1 ? totalPrice : totalPrice / 2;

  const handleCopyGroup = () => {
    navigator.clipboard?.writeText(googleGroupEmail).catch(() => {});
    setCopiedGroup(true);
    setTimeout(() => setCopiedGroup(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      const order = await api.createOrder({
        appName,
        clientEmail,
        platform: isQuoteOnly ? (serviceType === initialService ? initialPlatform : 'Both') : activePkg.platform,
        serviceType: isQuoteOnly ? serviceType : activePkg.service,
        packageTier: isQuoteOnly ? undefined : packageTier,
        currency,
        addonIds: isQuoteOnly ? [] : addonIds,
        targetCountries: targetCountries.split(',').map((s) => s.trim()).filter(Boolean),
        testingUrl: testingUrl.trim() || undefined,
        details: details.trim() || undefined,
      });
      setSubmittedOrder(order);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t('order_error_submit_failed'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmittedOrder(null);
    setError('');
    setAppName('');
    setClientEmail('');
    setTestingUrl('');
    setDetails('');
    setAddonIds([]);
    onClose();
  };

  const submittedShare = submittedOrder ? depositShareOf(submittedOrder.packageTier) : 0.5;
  const submittedIsMarketing = submittedOrder?.serviceType === 'Marketing';
  const submittedNeedsClosedTesting =
    !!submittedOrder &&
    needsClosedTesting(submittedOrder.serviceType, submittedOrder.platform, submittedOrder.packageTier);
  const submittedPkg =
    submittedOrder?.packageTier && submittedOrder.packageTier in PACKAGES
      ? PACKAGES[submittedOrder.packageTier]
      : null;
  const submittedDue =
    submittedOrder && submittedOrder.packagePrice !== null
      ? submittedShare === 1
        ? submittedOrder.packagePrice
        : submittedOrder.packagePrice / 2
      : null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={resetForm}
      labelledBy={`${uid}-title`}
      closeLabel={vi ? 'Đóng cửa sổ đặt hàng' : 'Close order modal'}
      maxWidthClass="max-w-xl"
    >
      {submittedOrder ? (
        <div className="text-center py-4 space-y-4">
          <div className="w-14 h-14 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full flex items-center justify-center mx-auto shadow-sm">
            <CheckCircle2 className="w-8 h-8" aria-hidden />
          </div>
          <div>
            <h2 id={`${uid}-title`} className="text-xl font-bold text-slate-900 font-display">
              {t('order_success_title')}
            </h2>
            <p className="text-xs text-slate-700 font-semibold mt-1">
              {t('order_your_order_id')}{' '}
              <span className="font-mono font-bold text-brand-700">{submittedOrder.id}</span>
            </p>
          </div>

          {submittedOrder.packagePrice === null ? (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-left space-y-2 shadow-sm">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                <MessageSquare className="w-4 h-4 text-slate-600 shrink-0" aria-hidden />
                <span>{t('order_quote_req_label')}</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed font-medium">
                {t('order_quote_no_payment')}
              </p>
            </div>
          ) : (
            <>
              <div className="p-4 bg-brand-50 border border-brand-200 rounded-2xl text-left space-y-2 shadow-sm">
                <div className="flex items-center gap-2 text-brand-700 font-bold text-xs">
                  <CreditCard className="w-4 h-4 text-brand-700 shrink-0" aria-hidden />
                  <span>
                    {submittedShare === 1
                      ? (vi ? 'Thanh toán 100% một lần để kích hoạt' : 'Single 100% upfront payment')
                      : t('order_payment_2step_title')}
                  </span>
                </div>
                {submittedShare === 1 ? (
                  <p className="text-xs text-slate-900 font-medium">
                    {submittedNeedsClosedTesting
                      ? (vi
                          ? 'Gói có giá trị gọn nên thanh toán đủ 100% trước khi bắt đầu; tiết kiệm thời gian đối soát và kích hoạt tester ngay.'
                          : 'Paid 100% upfront to begin immediately without waiting on split reconciliation.')
                      : (vi
                          ? 'Gói có giá trị gọn nên thanh toán đủ 100% trước khi bắt đầu triển khai ngay.'
                          : 'Paid 100% upfront to begin implementation immediately.')}
                  </p>
                ) : (
                  <ul className="space-y-1.5 text-xs text-slate-900 font-medium">
                    <li className="flex items-start gap-2">
                      <span className="px-2 py-0.5 rounded bg-brand-100 text-brand-800 font-semibold text-xs shrink-0">
                        {t('order_phase1_badge')}
                      </span>
                      <span>
                        {submittedIsMarketing
                          ? (vi
                              ? 'Thanh toán 50% để khởi động chiến dịch ASO, nội dung & kế hoạch ra mắt.'
                              : 'Pay 50% upfront to start your ASO, creatives & launch campaign.')
                          : t('order_phase1_desc')}
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold text-xs shrink-0">
                        {t('order_phase2_badge')}
                      </span>
                      <span>
                        {submittedIsMarketing
                          ? (vi
                              ? 'Thanh toán 50% còn lại sau khi bàn giao đủ hạng mục & báo cáo triển khai.'
                              : 'Pay the remaining 50% once all deliverables & launch reports are handed over.')
                          : t('order_phase2_desc')}
                      </span>
                    </li>
                  </ul>
                )}
              </div>

              {submittedNeedsClosedTesting && (
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-left space-y-2 shadow-sm">
                  <div className="flex items-center gap-2 text-amber-800 font-bold text-xs">
                    <Users className="w-4 h-4 text-amber-700 shrink-0" aria-hidden />
                    <span>{t('order_tester_guide_title')}</span>
                  </div>
                  <p className="text-xs text-slate-800 leading-relaxed font-medium">
                    {t('order_tester_step1')}
                  </p>
                  <div className="flex items-center justify-between p-2.5 bg-white border border-amber-200 rounded-xl">
                    <span className="font-mono text-xs font-bold text-brand-700 select-all">
                      {googleGroupEmail}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyGroup}
                      className="px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 font-semibold text-xs flex items-center gap-1 transition-colors"
                    >
                      {copiedGroup ? (
                        <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden />
                      ) : (
                        <Copy className="w-3.5 h-3.5" aria-hidden />
                      )}
                      <span>{copiedGroup ? t('order_copied') : t('order_copy_email')}</span>
                    </button>
                  </div>
                  <p className="text-xs text-slate-800 leading-relaxed font-medium pt-1">
                    {t('order_tester_step2')}
                  </p>
                </div>
              )}

              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-semibold flex items-center justify-center gap-2">
                <BadgeDollarSign className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden />
                <span>
                  {submittedPkg
                    ? pick(submittedPkg.guarantee, lang)
                    : t('order_moneyback_badge')}
                </span>
              </div>

              <PaymentPanel
                orderId={submittedOrder.id}
                amountUsd={submittedDue}
                totalUsd={submittedOrder.packagePrice}
                currency={submittedOrder.currency}
                depositShare={submittedShare}
                isMarketing={submittedIsMarketing}
              />
            </>
          )}

          <Button
            variant="primary"
            size="md"
            cta
            onClick={() => {
              resetForm();
              router.push('/orders');
            }}
            className="w-full"
          >
            {t('order_finish_view_progress')}
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1 pr-10">
            <h2 id={`${uid}-title`} className="text-xl font-bold text-slate-900 font-display flex items-center gap-2">
              <Rocket className="w-5 h-5 text-brand-600 shrink-0" aria-hidden />
              <span>{t('order_register_service')}</span>
            </h2>
            <p className="text-xs text-slate-600 font-medium">
              {isQuoteOnly
                ? t('order_quote_req_hint')
                : (vi
                    ? 'Chọn gói phù hợp bên dưới (từ 300.000đ). Hệ thống tự chốt giá minh bạch.'
                    : 'Pick your package below (from $15). Transparent pricing calculated automatically.')}
            </p>
          </div>

          <fieldset className="space-y-1.5">
            <legend className="text-xs font-semibold text-slate-900">
              {t('order_select_service_label')}
            </legend>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
              {([
                { id: 'Testing', icon: TestTube, label: t('order_service_testing') },
                { id: 'Publishing', icon: Rocket, label: t('order_service_publishing') },
                { id: 'Marketing', icon: Megaphone, label: t('order_service_marketing') },
                { id: 'AppSEO', icon: TrendingUp, label: t('order_service_aseo') },
                { id: 'WebTesting', icon: MonitorCheck, label: t('order_service_webtest') },
                { id: 'WebDesign', icon: Globe, label: t('order_service_web') },
                { id: 'AppDevelopment', icon: Code2, label: t('order_service_appdev') },
                { id: 'WebSEO', icon: Search, label: t('order_service_wseo') },
                { id: 'PageManagement', icon: MessageSquare, label: t('order_service_page') },
              ] as { id: ServiceType; icon: typeof Rocket; label: string }[]).map((svc) => {
                const Icon = svc.icon;
                const active = serviceType === svc.id;
                return (
                  <button
                    key={svc.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setServiceType(svc.id);
                      setAddonIds([]);
                      if (svc.id === 'Testing' && activePkg.service !== 'Testing') {
                        setPackageTier(DEFAULT_TIER.Testing);
                      } else if (svc.id === 'Publishing' && activePkg.service !== 'Publishing') {
                        setPackageTier(DEFAULT_TIER.Publishing);
                      } else if (svc.id === 'Marketing' && activePkg.service !== 'Marketing') {
                        setPackageTier(DEFAULT_TIER.Marketing);
                      }
                    }}
                    className={`h-10 px-2.5 rounded-xl border text-left text-xs font-semibold flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                      active
                        ? 'bg-brand-600 text-white border-brand-600'
                        : 'bg-slate-50 border-slate-300 text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden />
                    <span className="truncate">{svc.label}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor={`${uid}-app`} className="text-xs font-semibold text-slate-900 block mb-1">
                {t('order_app_name_label')}
              </label>
              <input
                id={`${uid}-app`}
                type="text"
                required
                maxLength={150}
                placeholder={t('order_app_name_placeholder')}
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                className={inputClassName(false, 'h-11 px-3.5 text-xs font-medium')}
              />
            </div>

            <div>
              <label htmlFor={`${uid}-email`} className="text-xs font-semibold text-slate-900 block mb-1">
                {t('order_email_label')}
              </label>
              <input
                id={`${uid}-email`}
                type="email"
                required
                autoComplete="email"
                maxLength={254}
                placeholder="developer@company.com"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                className={inputClassName(false, 'h-11 px-3.5 text-xs font-medium')}
              />
            </div>
          </div>

          {!isQuoteOnly && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label htmlFor={`${uid}-tier`} className="text-xs font-semibold text-slate-900 block mb-1">
                    {isMarketing
                      ? (vi ? 'Chọn Gói Marketing' : 'Select Marketing Package')
                      : activePkg.service === 'Testing'
                        ? (vi ? 'Chọn Gói Kiểm Thử' : 'Select Testing Package')
                        : t('order_select_package_label')}
                  </label>
                  <select
                    id={`${uid}-tier`}
                    value={packageTier}
                    onChange={(e) => {
                      const nextTier = e.target.value as PackageTier;
                      setPackageTier(nextTier);
                      const nextSvc = PACKAGES[nextTier].service;
                      if (nextSvc !== serviceType) {
                        setServiceType(nextSvc);
                        setAddonIds([]);
                      }
                    }}
                    className={inputClassName(false, 'h-11 px-3.5 text-xs font-semibold')}
                  >
                    <optgroup label="Google Play Closed Testing">
                      {PACKAGE_GROUPS.googlePlay.map((tid) => (
                        <option key={tid} value={tid}>
                          {pick(PACKAGES[tid].name, lang)} — {formatMoney(PACKAGES[tid].price[currency], currency)}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="App Store (iOS)">
                      {PACKAGE_GROUPS.appStore.map((tid) => (
                        <option key={tid} value={tid}>
                          {pick(PACKAGES[tid].name, lang)} — {formatMoney(PACKAGES[tid].price[currency], currency)}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label={vi ? 'Combo 2 Store' : 'Dual-Store Combo'}>
                      {PACKAGE_GROUPS.combo.map((tid) => (
                        <option key={tid} value={tid}>
                          {pick(PACKAGES[tid].name, lang)} — {formatMoney(PACKAGES[tid].price[currency], currency)}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label={vi ? 'Marketing & Tăng Trưởng App' : 'App Marketing & Growth'}>
                      {PACKAGE_GROUPS.marketing.map((tid) => (
                        <option key={tid} value={tid}>
                          {pick(PACKAGES[tid].name, lang)} — {formatMoney(PACKAGES[tid].price[currency], currency)}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>

                <div>
                  <span className="text-xs font-semibold text-slate-900 block mb-1">
                    {vi ? 'Tiền tệ' : 'Currency'}
                  </span>
                  <div className="grid grid-cols-2 gap-1 p-1 h-11 rounded-xl bg-slate-100 border border-slate-300">
                    {(['VND', 'USD'] as Currency[]).map((cur) => (
                      <button
                        key={cur}
                        type="button"
                        onClick={() => setCurrency(cur)}
                        className={`rounded-lg text-xs font-semibold transition-colors ${
                          currency === cur
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {cur}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor={`${uid}-url`} className="text-xs font-semibold text-slate-900 flex items-center gap-1.5 mb-1">
                    <Link2 className="w-3.5 h-3.5 text-brand-600" aria-hidden />
                    <span>
                      {isMarketing
                        ? (vi ? 'Link Store hoặc Landing Page app (nếu có)' : 'App Store / Play Store or Landing URL')
                        : t('order_testing_url_label')}
                    </span>
                  </label>
                  <input
                    id={`${uid}-url`}
                    type="url"
                    maxLength={500}
                    placeholder={
                      isMarketing
                        ? 'https://play.google.com/store/apps/details?id=...'
                        : 'https://play.google.com/apps/testing/...'
                    }
                    value={testingUrl}
                    onChange={(e) => setTestingUrl(e.target.value)}
                    className={inputClassName(false, 'h-11 px-3.5 text-xs font-medium')}
                  />
                </div>

                <div>
                  <label htmlFor={`${uid}-countries`} className="text-xs font-semibold text-slate-900 block mb-1">
                    {t('order_target_countries_label')}
                  </label>
                  <input
                    id={`${uid}-countries`}
                    type="text"
                    placeholder={t('order_target_countries_placeholder')}
                    value={targetCountries}
                    onChange={(e) => setTargetCountries(e.target.value)}
                    className={inputClassName(false, 'h-11 px-3.5 text-xs font-medium')}
                  />
                </div>
              </div>

              <fieldset className="space-y-2 p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <legend className="text-xs font-semibold text-slate-900 px-1">
                  {vi ? 'Dịch vụ bổ sung (tuỳ chọn)' : 'Optional add-ons'}
                </legend>
                <div className="space-y-1.5">
                  {availableAddons.map((addon) => {
                    const checked = addonIds.includes(addon.id);
                    return (
                      <label
                        key={addon.id}
                        className="flex items-center justify-between gap-2 text-xs font-medium text-slate-800 cursor-pointer py-1"
                      >
                        <span className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleAddon(addon.id)}
                            className="w-4 h-4 rounded border-inputBorder text-brand-600 focus:ring-brand-600"
                          />
                          <span>{pick(addon.name, lang)}</span>
                        </span>
                        <span className="shrink-0 font-semibold text-slate-900">
                          +{formatMoney(addon.price[currency], currency)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div className="p-3.5 bg-brand-50 border border-brand-200 rounded-xl space-y-1 text-left">
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-900">
                  <span className="flex items-center gap-1.5 text-brand-700">
                    <CreditCard className="w-4 h-4 shrink-0" aria-hidden />
                    {vi ? 'Tổng chi phí gói đã chọn:' : 'Selected total:'}
                  </span>
                  <span className="text-base font-bold text-slate-900">
                    {formatMoney(totalPrice, currency)}
                  </span>
                </div>
                <p className="text-xs text-slate-700 font-medium">
                  {activePkg.depositShare === 1
                    ? (vi
                        ? `Thanh toán 100% trước (${formatMoney(dueUpfront, currency)}) để bắt đầu ngay.`
                        : `100% upfront (${formatMoney(dueUpfront, currency)}) to start immediately.`)
                    : isMarketing
                      ? (vi
                          ? `Chia 2 đợt 50/50: ${formatMoney(dueUpfront, currency)} khi bắt đầu + ${formatMoney(dueUpfront, currency)} khi bàn giao chiến dịch.`
                          : `Split 50/50: ${formatMoney(dueUpfront, currency)} upfront + ${formatMoney(dueUpfront, currency)} on delivery.`)
                      : (vi
                          ? `Chia 2 đợt 50/50: ${formatMoney(dueUpfront, currency)} khi bắt đầu + ${formatMoney(dueUpfront, currency)} khi app live.`
                          : `Split 50/50: ${formatMoney(dueUpfront, currency)} upfront + ${formatMoney(dueUpfront, currency)} when live.`)}
                </p>
              </div>

              {showsClosedTesting && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl space-y-1 text-left">
                  <div className="flex items-center gap-1.5 text-amber-800 font-semibold text-xs">
                    <Users className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden />
                    <span>{t('order_closed_testing_group_title')}</span>
                  </div>
                  <p className="text-xs text-slate-800 font-medium">
                    {t('order_closed_testing_group_desc')}
                  </p>
                </div>
              )}
            </>
          )}

          {isQuoteOnly && (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1 text-left">
              <div className="flex items-center gap-1.5 text-slate-800 font-semibold text-xs">
                <MessageSquare className="w-3.5 h-3.5 text-slate-600 shrink-0" aria-hidden />
                <span>{t('order_quote_req_label')}</span>
              </div>
              <p className="text-xs text-slate-700 font-medium">{t('order_quote_req_hint')}</p>
            </div>
          )}

          <div>
            <label htmlFor={`${uid}-details`} className="text-xs font-semibold text-slate-900 block mb-1">
              {t('order_details_label')}
            </label>
            <textarea
              id={`${uid}-details`}
              rows={2}
              maxLength={4000}
              placeholder={t('order_details_placeholder')}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              className={inputClassName(false, 'p-3.5 text-xs font-medium')}
            />
          </div>

          {error && (
            <div role="alert" className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden />
              <span>{error}</span>
            </div>
          )}

          <Button type="submit" variant="primary" size="lg" cta loading={isSubmitting} className="w-full">
            {!isSubmitting && <Send className="w-4 h-4 shrink-0" aria-hidden />}
            <span>{isSubmitting ? t('order_submitting') : t('order_submit')}</span>
          </Button>
        </form>
      )}
    </Modal>
  );
};
