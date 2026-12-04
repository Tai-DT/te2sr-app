'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/Button';
import { inputClassName } from '@/components/ui/Input';
import { useLanguage } from '@/lib/i18n/language-context';
import { useAuth } from '@/lib/auth';
import { api, ApiError } from '@/lib/api-client';
import { ChangePasswordCard } from '@/components/ChangePasswordCard';
import { SOCIAL_LINKS } from '@/lib/social';
import { PACKAGES, depositShareOf, formatMoney, isPackageTier, needsClosedTesting, pick } from '@/lib/pricing';
import type { Currency, Order, OrderMessage } from '@/lib/types';
import { motion } from 'framer-motion';
import { motionTokens } from '@/lib/motionTokens';
import { ApertureLoadingBlock, ScrollProgressBar } from '@/components/motion/MotionPrimitives';
import { AnimatedAperture } from '@/components/brand/AnimatedAperture';
import {
  LayoutDashboard,
  MessageSquare,
  Send,
  ShieldAlert,
  RefreshCw,
  CheckCircle2,
  Clock,
  TestTube,
  Rocket,
  ChevronRight,
  Package,
  Activity,
  Search,
  BarChart2,
  Globe,
  ArrowUpRight,
  Lock,
  Users,
  Copy,
  Check,
  Sparkles,
  DollarSign,
  Loader2,
  Code2,
  MonitorCheck,
  Megaphone,
} from 'lucide-react';

const SERVICE_LABELS: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  Testing: { label: 'QA Testing', color: 'text-brand-700 bg-brand-50 border-brand-200 font-semibold', icon: <TestTube className="w-3.5 h-3.5 text-brand-600" aria-hidden /> },
  Publishing: { label: 'App Store', color: 'text-slate-900 bg-slate-100 border-slate-300 font-semibold', icon: <Rocket className="w-3.5 h-3.5 text-slate-900" aria-hidden /> },
  Marketing: { label: 'App Marketing', color: 'text-amber-700 bg-amber-50 border-amber-200 font-semibold', icon: <Megaphone className="w-3.5 h-3.5 text-amber-700" aria-hidden /> },
  Promotion_5Star: { label: 'ASO (cũ)', color: 'text-amber-700 bg-amber-50 border-amber-200 font-semibold', icon: <ArrowUpRight className="w-3.5 h-3.5 text-amber-700" aria-hidden /> },
  DesignAnalyzer: { label: 'AI Design', color: 'text-slate-800 bg-slate-100 border-slate-200 font-semibold', icon: <Sparkles className="w-3.5 h-3.5 text-brand-600" aria-hidden /> },
  WebTesting: { label: 'Web QA', color: 'text-amber-700 bg-amber-50 border-amber-200 font-semibold', icon: <MonitorCheck className="w-3.5 h-3.5 text-amber-700" aria-hidden /> },
  WebDesign: { label: 'Web Design', color: 'text-emerald-700 bg-emerald-50 border-emerald-200 font-semibold', icon: <Globe className="w-3.5 h-3.5 text-emerald-700" aria-hidden /> },
  AppDevelopment: { label: 'App Dev', color: 'text-brand-700 bg-brand-50 border-brand-200 font-semibold', icon: <Code2 className="w-3.5 h-3.5 text-brand-700" aria-hidden /> },
  AppSEO: { label: 'ASO', color: 'text-amber-700 bg-amber-50 border-amber-200 font-semibold', icon: <ArrowUpRight className="w-3.5 h-3.5 text-amber-700" aria-hidden /> },
  WebSEO: { label: 'Web SEO', color: 'text-brand-700 bg-brand-50 border-brand-200 font-semibold', icon: <Search className="w-3.5 h-3.5 text-brand-700" aria-hidden /> },
  PageManagement: { label: 'Page Mgmt', color: 'text-slate-800 bg-slate-100 border-slate-200 font-semibold', icon: <MessageSquare className="w-3.5 h-3.5 text-slate-700" aria-hidden /> },
};

const STATUS_CONFIG: Record<string, { label: string; color: string; dot: string }> = {
  Pending: { label: 'Pending', color: 'text-amber-700 bg-amber-50 border-amber-200 font-semibold', dot: 'bg-amber-600' },
  'In Progress': { label: 'In Progress', color: 'text-brand-700 bg-brand-50 border-brand-200 font-semibold', dot: 'bg-brand-600' },
  Completed: { label: 'Completed', color: 'text-emerald-700 bg-emerald-50 border-emerald-200 font-semibold', dot: 'bg-emerald-700' },
  Rejected: { label: 'Rejected', color: 'text-red-700 bg-red-50 border-red-200 font-semibold', dot: 'bg-red-700' },
};

const ALL_STATUSES: Order['status'][] = ['Pending', 'In Progress', 'Completed', 'Rejected'];

const TESTING_DAYS = 14;
function testingCountdown(startedAt: string | null) {
  if (!startedAt) return null;
  const start = new Date(startedAt).getTime();
  if (Number.isNaN(start)) return null;
  const elapsedDays = Math.max(0, Math.floor((Date.now() - start) / 86400000));
  const daysLeft = Math.max(0, TESTING_DAYS - elapsedDays);
  const pct = Math.min(100, Math.round((Math.min(elapsedDays, TESTING_DAYS) / TESTING_DAYS) * 100));
  return { elapsedDays, daysLeft, pct, done: daysLeft === 0, dayNo: Math.min(elapsedDays + 1, TESTING_DAYS) };
}
function toLocalInput(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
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

export default function AdminPortalPageClient() {
  const { lang, t } = useLanguage();
  const { user, loading: authLoading, openAuthModal } = useAuth();
  const isAdmin = user?.role === 'admin';

  // Translate module-scope SERVICE_LABELS / STATUS_CONFIG labels at the render site.
  const svcLabel = (type: string) => {
    const map: Record<string, string> = {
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
    return map[type] ? t(map[type]) : type;
  };
  const stsLabel = (status: string) => {
    const map: Record<string, string> = {
      Pending: 'adm_status_pending',
      'In Progress': 'adm_status_in_progress',
      Completed: 'adm_status_completed',
      Rejected: 'adm_status_rejected',
    };
    return map[status] ? t(map[status]) : status;
  };

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'orders' | 'chat' | 'analytics'>('overview');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedGroup, setCopiedGroup] = useState(false);

  const [messages, setMessages] = useState<OrderMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [inputMessage, setInputMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [testingInput, setTestingInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [priceInput, setPriceInput] = useState('');
  const [priceCurrency, setPriceCurrency] = useState<Currency>('VND');
  const [savingPrice, setSavingPrice] = useState(false);

  // Sync the countdown start-date input and quote currency when the selected order changes.
  useEffect(() => {
    if (!selectedOrder) return;
    setTestingInput(toLocalInput(selectedOrder.testingStartedAt || new Date().toISOString()));
    setPriceCurrency(selectedOrder.currency);
  }, [selectedOrder?.id, selectedOrder?.currency]); // eslint-disable-line react-hooks/exhaustive-deps

  const googleGroupEmail = 'te2sr@googlegroups.com';

  const fetchOrders = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await api.listOrders();
      setOrders(data);
      setSelectedOrder((prev) => prev ?? data[0] ?? null);
    } catch {
      /* handled by auth gate / empty state */
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  // Load persisted chat for the selected order.
  const selectedOrderId = selectedOrder?.id ?? null;
  useEffect(() => {
    if (!selectedOrderId || !user) { setMessages([]); return; }
    let cancelled = false;
    setLoadingMessages(true);
    api.listMessages(selectedOrderId)
      .then((msgs) => { if (!cancelled) setMessages(msgs); })
      .catch(() => { if (!cancelled) setMessages([]); })
      .finally(() => { if (!cancelled) setLoadingMessages(false); });
    return () => { cancelled = true; };
  }, [selectedOrderId, user]);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  // Near-realtime: poll for new messages every 4s while the chat tab is visible.
  useEffect(() => {
    if (activeTab !== 'chat' || !selectedOrderId || !user) return;
    let cancelled = false;
    const poll = async () => {
      if (typeof document !== 'undefined' && document.hidden) return;
      try {
        const msgs = await api.listMessages(selectedOrderId);
        if (!cancelled) setMessages((prev) => (msgs.length !== prev.length ? msgs : prev));
      } catch { /* ignore transient errors */ }
    };
    const id = setInterval(() => { void poll(); }, 4000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [activeTab, selectedOrderId, user]);

  const handleCopyGroup = () => {
    navigator.clipboard?.writeText(googleGroupEmail).catch(() => {});
    setCopiedGroup(true);
    setTimeout(() => setCopiedGroup(false), 2000);
  };

  const handleUpdateStatus = async (orderId: string, status: Order['status']) => {
    try {
      const updated = await api.updateOrderStatus(orderId, status);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      setSelectedOrder((prev) => (prev?.id === orderId ? updated : prev));
    } catch (err) {
      alert(err instanceof ApiError ? err.message : t('adm_update_failed'));
    }
  };

  const handleSetTesting = async (orderId: string, action: 'start' | 'reset') => {
    try {
      const startedAt = action === 'start' && testingInput ? new Date(testingInput).toISOString() : undefined;
      const updated = await api.setTesting(orderId, action, startedAt);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      setSelectedOrder((prev) => (prev?.id === orderId ? updated : prev));
    } catch (err) {
      alert(err instanceof ApiError ? err.message : t('adm_update_failed'));
    }
  };

  const handleTogglePayment = async (orderId: string, field: 'paid_deposit' | 'paid_final', value: boolean) => {
    try {
      const updated = await api.updateOrderPayment(orderId, field, value);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      setSelectedOrder((prev) => (prev?.id === orderId ? updated : prev));
    } catch (err) {
      alert(err instanceof ApiError ? err.message : t('adm_payment_update_failed'));
    }
  };

  const handleSetPrice = async (orderId: string, raw: string) => {
    const trimmed = raw.trim();
    setSavingPrice(true);
    try {
      // Ô trống = xoá giá, đưa đơn về trạng thái chờ báo giá.
      const updated = await api.updateOrderPrice(orderId, trimmed === '' ? null : Number(trimmed), priceCurrency);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      setSelectedOrder((prev) => (prev?.id === orderId ? updated : prev));
      setPriceInput('');
      // Thống kê tính tại chỗ từ `orders` nên setOrders ở trên đã làm nó tự cập nhật.
    } catch (err) {
      alert(err instanceof ApiError ? err.message : t('adm_price_update_failed'));
    } finally {
      setSavingPrice(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || !selectedOrder || sending) return;
    setSending(true);
    try {
      const msg = await api.sendMessage(selectedOrder.id, inputMessage.trim());
      setMessages((prev) => [...prev, msg]);
      setInputMessage('');
    } catch (err) {
      alert(err instanceof ApiError ? err.message : t('adm_send_failed'));
    } finally {
      setSending(false);
    }
  };

  const filteredOrders = orders.filter((o) => {
    const matchStatus = filterStatus === 'all' || o.status === filterStatus;
    const matchSearch =
      o.appName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatus && matchSearch;
  });

  const totalOrders = orders.length;
  const inProgress = orders.filter((o) => o.status === 'In Progress').length;
  const completed = orders.filter((o) => o.status === 'Completed').length;
  const pending = orders.filter((o) => o.status === 'Pending').length;
  const revenueByCurrency = orders.reduce<Record<Currency, number>>(
    (acc, o) => {
      const price = o.packagePrice ?? 0;
      const share = depositShareOf(o.packageTier);
      let collected = 0;
      if (share === 1) {
        if (o.paidDeposit || o.paidFinal) collected = price;
      } else {
        if (o.paidDeposit) collected += price / 2;
        if (o.paidFinal) collected += price / 2;
      }
      acc[o.currency] += collected;
      return acc;
    },
    { VND: 0, USD: 0 },
  );

  const TABS = [
    { id: 'overview', label: t('adm_tab_overview'), icon: LayoutDashboard },
    { id: 'orders', label: t('adm_tab_orders'), icon: Package },
    { id: 'chat', label: t('adm_tab_chat'), icon: MessageSquare },
    { id: 'analytics', label: t('adm_tab_analytics'), icon: BarChart2 },
  ] as const;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      <ScrollProgressBar />
      <Navbar />

      <main id="main-content" className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* ─── PAGE HEADER ─── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <AnimatedAperture size={26} mode="intro" className="shrink-0" />
              <h1 className="text-xl sm:text-2xl font-extrabold font-display text-slate-900 tracking-tight leading-[1.2]">
                {isAdmin ? t('adm_header_admin') : t('adm_header_client')}
              </h1>
            </div>
            <p className="text-xs text-slate-600 pl-9 font-semibold">
              {user ? `${t('adm_greeting')}, ${user.name} · ${isAdmin ? t('adm_role_admin') : t('adm_role_client')}` : t('adm_subtitle_guest')}
            </p>
          </div>

          {user && (
            <button
              type="button"
              onClick={fetchOrders}
              className="flex items-center gap-2 h-10 px-3.5 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-slate-900 hover:border-brand-600 hover:text-brand-700 shadow-sm transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-brand-600' : ''}`} aria-hidden />
              <span>{t('adm_refresh')}</span>
            </button>
          )}
        </div>

        {/* ─── AUTH GATE ─── */}
        {authLoading ? (
          <div className="bg-white rounded-3xl p-16 text-center border border-slate-200 shadow-md">
            <ApertureLoadingBlock size={48} label={t('adm_loading_session')} />
          </div>
        ) : !user ? (
          <div className="bg-white rounded-3xl p-12 text-center space-y-6 border border-slate-200 shadow-md">
            <div className="relative mx-auto w-20 h-20">
              <div className="w-20 h-20 rounded-2xl bg-brand-50 border border-brand-200 flex items-center justify-center mx-auto shadow-sm">
                <Lock className="w-9 h-9 text-brand-600" aria-hidden />
              </div>
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-amber-700 rounded-full flex items-center justify-center">
                <ShieldAlert className="w-3 h-3 text-white" aria-hidden />
              </div>
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-slate-900">{t('adm_auth_title')}</h2>
              <p className="text-sm text-slate-600 max-w-sm mx-auto leading-relaxed">
                {t('adm_auth_desc')}
              </p>
            </div>
            <Button variant="primary" size="md" cta onClick={openAuthModal}>
              {t('adm_auth_button')}
            </Button>
          </div>
        ) : (
          <>
            {/* ─── NAV TABS ─── */}
            <div className="flex gap-1 p-1.5 bg-slate-200/80 rounded-2xl border border-slate-300 w-fit" role="tablist">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                      active ? 'text-brand-700' : 'text-slate-700 hover:text-slate-900 hover:bg-white/60'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="admin-nav-pill"
                        transition={motionTokens.spring.tactile}
                        className="absolute inset-0 rounded-xl bg-white shadow-sm"
                        aria-hidden="true"
                      />
                    )}
                    <Icon className="relative z-10 w-3.5 h-3.5" aria-hidden />
                    <span className="relative z-10 hidden sm:inline">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* ══════════ TAB: OVERVIEW ══════════ */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {(isAdmin || orders.some((o) => needsClosedTesting(o.serviceType, o.platform, o.packageTier))) && (
                  <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-amber-100 border border-amber-200 flex items-center justify-center shrink-0">
                        <Users className="w-5 h-5 text-amber-700" aria-hidden />
                      </div>
                      <div>
                        <h3 className="text-xs font-bold text-slate-900">{t('adm_tester_group_title')}</h3>
                        <p className="text-xs text-slate-700 font-medium">
                          {t('adm_tester_group_desc')} <span className="font-mono font-bold text-brand-700 select-all">{googleGroupEmail}</span>
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyGroup}
                      className="h-9 px-3 rounded-xl bg-white border border-amber-300 text-amber-800 font-semibold text-xs flex items-center gap-1.5 shrink-0 hover:bg-amber-100 transition-colors"
                    >
                      {copiedGroup ? <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden /> : <Copy className="w-3.5 h-3.5" aria-hidden />}
                      <span>{copiedGroup ? t('adm_copied') : t('adm_copy_email')}</span>
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: t('adm_stat_total_orders'), display: totalOrders.toLocaleString('en-US'), icon: Package, color: 'text-brand-600', change: `${totalOrders} ${t('adm_unit_orders')}` },
                    { label: t('adm_stat_in_progress'), display: inProgress.toLocaleString('en-US'), icon: Activity, color: 'text-brand-700', change: `${inProgress} ${t('adm_active')}` },
                    { label: t('adm_stat_completed'), display: completed.toLocaleString('en-US'), icon: CheckCircle2, color: 'text-emerald-700', change: `${Math.round((completed / Math.max(totalOrders, 1)) * 100)}%` },
                    {
                      label: isAdmin ? t('adm_stat_revenue') : t('adm_stat_pending'),
                      display: isAdmin
                        ? (revenueByCurrency.VND > 0
                            ? formatMoney(revenueByCurrency.VND, 'VND')
                            : formatMoney(revenueByCurrency.USD, 'USD'))
                        : pending.toLocaleString('en-US'),
                      icon: isAdmin ? DollarSign : Clock,
                      color: 'text-amber-700',
                      change: isAdmin
                        ? (revenueByCurrency.VND > 0 && revenueByCurrency.USD > 0
                            ? `+ ${formatMoney(revenueByCurrency.USD, 'USD')}`
                            : t('adm_collected'))
                        : t('adm_needs_action'),
                    },
                  ].map((stat, i) => {
                    const Icon = stat.icon;
                    return (
                      <div key={i} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-slate-600 font-semibold uppercase tracking-wider">{stat.label}</span>
                          <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center">
                            <Icon className={`w-4 h-4 ${stat.color}`} aria-hidden />
                          </div>
                        </div>
                        <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display truncate">{stat.display}</div>
                        <div className="flex items-center gap-1 text-xs text-emerald-700 font-semibold">
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden />
                          <span>{stat.change}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-slate-50">
                    <h2 className="text-sm font-bold text-slate-900">{t('adm_recent_orders')}</h2>
                    <button type="button" onClick={() => setActiveTab('orders')} className="text-xs font-semibold text-brand-700 hover:underline flex items-center gap-1">
                      {t('adm_view_all')} <ChevronRight className="w-3.5 h-3.5" aria-hidden />
                    </button>
                  </div>
                  <div className="divide-y divide-slate-200">
                    {orders.length === 0 && !loading && (
                      <div className="px-5 py-10 text-center text-slate-600 text-sm font-medium">{t('adm_no_orders')}</div>
                    )}
                    {orders.slice(0, 4).map((order) => {
                      const svc = SERVICE_LABELS[order.serviceType];
                      const sts = STATUS_CONFIG[order.status];
                      return (
                        <div
                          key={order.id}
                          onClick={() => { setSelectedOrder(order); setActiveTab('orders'); }}
                          className="flex items-center justify-between px-5 py-4 hover:bg-slate-50 cursor-pointer transition-colors group"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-900 font-bold">
                              {svc?.icon || <Package className="w-4 h-4" aria-hidden />}
                            </div>
                            <div>
                              <p className="text-sm font-bold text-slate-900 group-hover:text-brand-700 transition-colors">{order.appName}</p>
                              <p className="text-xs text-slate-600 font-medium">{order.id} · {order.platform}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className={`hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-full text-xs border ${svc?.color}`}>{svcLabel(order.serviceType)}</span>
                            <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs border ${sts?.color}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${sts?.dot}`} aria-hidden />{stsLabel(order.status)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Account security */}
                <ChangePasswordCard />
              </div>
            )}

            {/* ══════════ TAB: ORDERS ══════════ */}
            {activeTab === 'orders' && (
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-3 space-y-4">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" aria-hidden />
                      <input
                        type="text"
                        placeholder={t('adm_search_placeholder')}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className={inputClassName(false, 'h-11 pl-10 pr-4 text-xs font-medium shadow-sm')}
                      />
                    </div>
                    <select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className={inputClassName(false, 'w-auto h-11 px-3.5 text-xs font-semibold shadow-sm')}
                    >
                      <option value="all">{t('adm_filter_all')}</option>
                      {ALL_STATUSES.map((s) => <option key={s} value={s}>{stsLabel(s)}</option>)}
                    </select>
                  </div>

                  <div className="space-y-3">
                    {filteredOrders.map((order) => {
                      const svc = SERVICE_LABELS[order.serviceType];
                      const sts = STATUS_CONFIG[order.status];
                      const isSelected = selectedOrder?.id === order.id;
                      return (
                        <div
                          key={order.id}
                          onClick={() => setSelectedOrder(order)}
                          className={`bg-white rounded-2xl p-5 border cursor-pointer transition-colors shadow-sm hover:border-brand-600 ${isSelected ? 'border-brand-600 bg-brand-50/30' : 'border-slate-200'}`}
                        >
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-900 font-bold shrink-0">
                              {svc?.icon || <Package className="w-4 h-4" aria-hidden />}
                            </div>
                            <div className="flex-1 min-w-0 space-y-2">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <p className="text-sm font-bold text-slate-900 leading-tight truncate">{order.appName}</p>
                                  <p className="text-xs text-slate-600 font-medium mt-0.5">{order.id} · {order.clientEmail}</p>
                                </div>
                                <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs border shrink-0 ${sts?.color}`}>
                                  <span className={`w-1.5 h-1.5 rounded-full ${sts?.dot}`} aria-hidden />{stsLabel(order.status)}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className={`flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs border ${svc?.color}`}>
                                  {svc?.icon}<span>{svcLabel(order.serviceType)}</span>
                                </span>
                                <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-xs text-slate-900 font-semibold">{order.platform}</span>
                                {order.packageTier && isPackageTier(order.packageTier) && (
                                  <span className="px-2.5 py-0.5 rounded-md bg-brand-50 border border-brand-200 text-xs text-brand-700 font-semibold">
                                    {pick(PACKAGES[order.packageTier].name, lang)}
                                  </span>
                                )}
                                {order.packagePrice != null && (
                                  <span className="px-2.5 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-xs text-emerald-700 font-semibold">
                                    {formatMoney(order.packagePrice, order.currency)}
                                  </span>
                                )}
                                <span className="text-xs text-slate-600 font-medium">{order.createdAt.slice(0, 10)}</span>
                              </div>

                              {isAdmin && (
                                <div className="flex gap-1.5 pt-1 flex-wrap">
                                  {ALL_STATUSES.map((s) => (
                                    <button
                                      key={s}
                                      type="button"
                                      onClick={(e) => { e.stopPropagation(); handleUpdateStatus(order.id, s); }}
                                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${order.status === s ? STATUS_CONFIG[s]?.color : 'bg-slate-100 border-slate-300 text-slate-800 hover:bg-slate-200'}`}
                                    >
                                      {stsLabel(s)}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {filteredOrders.length === 0 && (
                      <div className="text-center py-12 text-slate-600 bg-white rounded-2xl border border-slate-200 font-medium">
                        <Package className="w-8 h-8 mx-auto mb-2 text-slate-400" aria-hidden />
                        <p className="text-sm">{t('adm_no_orders_found')}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Order Detail Panel */}
                <div className="lg:col-span-2">
                  {selectedOrder ? (
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden sticky top-20">
                      <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-brand-700 uppercase tracking-wider">{t('adm_order_detail')}</span>
                          <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs border ${STATUS_CONFIG[selectedOrder.status]?.color}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${STATUS_CONFIG[selectedOrder.status]?.dot}`} aria-hidden />{stsLabel(selectedOrder.status)}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-slate-900">{selectedOrder.appName}</h3>
                      </div>

                      <div className="px-5 py-4 space-y-3 text-xs border-b border-slate-200">
                        {[
                          { label: t('adm_row_order_id'), value: selectedOrder.id },
                          { label: t('adm_row_client_email'), value: selectedOrder.clientEmail },
                          { label: t('adm_row_platform'), value: selectedOrder.platform },
                          { label: t('adm_row_service'), value: selectedOrder.packageTier && isPackageTier(selectedOrder.packageTier) ? `${svcLabel(selectedOrder.serviceType)} (${pick(PACKAGES[selectedOrder.packageTier].name, lang)})` : svcLabel(selectedOrder.serviceType) },
                          { label: t('adm_row_price'), value: selectedOrder.packagePrice != null ? formatMoney(selectedOrder.packagePrice, selectedOrder.currency) : t('adm_contact_price') },
                          { label: t('adm_row_created'), value: selectedOrder.createdAt.slice(0, 10) },
                          { label: t('adm_row_countries'), value: selectedOrder.targetCountries.join(', ') },
                        ].map((row, i) => (
                          <div key={i} className="flex justify-between items-start gap-2">
                            <span className="text-slate-600 shrink-0 font-semibold">{row.label}</span>
                            <span className="text-slate-900 font-bold text-right">{row.value}</span>
                          </div>
                        ))}

                        {isAdmin && (
                          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl space-y-2">
                            <div className="flex items-center gap-1.5 text-amber-800 font-bold text-xs">
                              <DollarSign className="w-3.5 h-3.5" aria-hidden />
                              <span>{t('adm_price_title')}</span>
                            </div>
                            <p className="text-xs text-amber-900 leading-relaxed">
                              {selectedOrder.packagePrice === null
                                ? t('adm_price_unset_hint')
                                : t('adm_price_set_hint')}
                            </p>
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                handleSetPrice(selectedOrder.id, priceInput);
                              }}
                              className="flex gap-1.5"
                            >
                              <select
                                aria-label="Currency"
                                value={priceCurrency}
                                onChange={(e) => setPriceCurrency(e.target.value as Currency)}
                                className="h-9 px-2 rounded-lg border border-inputBorder bg-white text-xs font-semibold text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600/25 focus-visible:border-brand-600"
                              >
                                <option value="VND">VND</option>
                                <option value="USD">USD</option>
                              </select>
                              <input
                                type="number"
                                min="0"
                                step={priceCurrency === 'VND' ? '1000' : '1'}
                                value={priceInput}
                                onChange={(e) => setPriceInput(e.target.value)}
                                placeholder={selectedOrder.packagePrice !== null ? String(selectedOrder.packagePrice) : '0'}
                                className="flex-1 min-w-0 h-9 px-2.5 rounded-lg border border-inputBorder bg-white text-xs font-semibold text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600/25 focus-visible:border-brand-600"
                              />
                              <button
                                type="submit"
                                disabled={savingPrice}
                                className="shrink-0 h-9 px-3 rounded-lg bg-amber-700 hover:bg-amber-800 disabled:opacity-50 text-white text-xs font-semibold transition-colors"
                              >
                                {savingPrice ? '…' : t('adm_price_save')}
                              </button>
                            </form>
                          </div>
                        )}

                        {depositShareOf(selectedOrder.packageTier) === 1 ? (
                          <div className="pt-1">
                            <button
                              type="button"
                              disabled={!isAdmin}
                              onClick={() => isAdmin && handleTogglePayment(selectedOrder.id, 'paid_deposit', !(selectedOrder.paidDeposit || selectedOrder.paidFinal))}
                              className={`w-full h-10 px-3 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition-colors ${
                                (selectedOrder.paidDeposit || selectedOrder.paidFinal)
                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                  : 'bg-slate-50 border-slate-300 text-slate-600'
                              } ${isAdmin ? 'hover:border-slate-400 cursor-pointer' : 'cursor-default'}`}
                            >
                              {(selectedOrder.paidDeposit || selectedOrder.paidFinal) ? <CheckCircle2 className="w-3.5 h-3.5" aria-hidden /> : <Clock className="w-3.5 h-3.5" aria-hidden />}
                              <span>{lang === 'vi' ? 'Đã thanh toán 100%' : '100% paid'}</span>
                            </button>
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 gap-2 pt-1">
                            {([
                              { field: 'paid_deposit' as const, label: t('adm_payment_deposit'), paid: selectedOrder.paidDeposit },
                              { field: 'paid_final' as const, label: t('adm_payment_final'), paid: selectedOrder.paidFinal },
                            ]).map((p) => (
                              <button
                                key={p.field}
                                type="button"
                                disabled={!isAdmin}
                                onClick={() => isAdmin && handleTogglePayment(selectedOrder.id, p.field, !p.paid)}
                                className={`h-10 px-2.5 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition-colors ${
                                  p.paid ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-slate-50 border-slate-300 text-slate-600'
                                } ${isAdmin ? 'hover:border-slate-400 cursor-pointer' : 'cursor-default'}`}
                              >
                                {p.paid ? <CheckCircle2 className="w-3.5 h-3.5" aria-hidden /> : <Clock className="w-3.5 h-3.5" aria-hidden />}
                                <span>{p.label}</span>
                              </button>
                            ))}
                          </div>
                        )}

                        {needsClosedTesting(selectedOrder.serviceType, selectedOrder.platform, selectedOrder.packageTier) && (
                          <>
                            <div className="p-3 bg-brand-50 border border-brand-200 rounded-xl space-y-2">
                              <div className="flex items-center gap-1.5 text-brand-700 font-bold text-xs">
                                <Clock className="w-3.5 h-3.5" aria-hidden />
                                <span>{t('adm_countdown_title')}</span>
                              </div>
                              {(() => {
                                const cd = testingCountdown(selectedOrder.testingStartedAt);
                                if (!cd) return <p className="text-xs text-slate-600 font-medium">{t('adm_countdown_not_started')}</p>;
                                return (
                                  <div className="space-y-1.5">
                                    <div className="flex items-baseline justify-between gap-2">
                                      <span className="text-xs font-semibold text-slate-700">{t('adm_testing_progress')} {cd.dayNo}/{TESTING_DAYS}</span>
                                      <span className={`font-bold ${cd.done ? 'text-emerald-700 text-xs' : 'text-brand-700'}`}>
                                        {cd.done ? t('adm_countdown_done') : <><span className="text-lg">{cd.daysLeft}</span> <span className="text-xs">{t('adm_days_remaining')}</span></>}
                                      </span>
                                    </div>
                                    <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                                      <div className={`h-full rounded-full transition-[width] duration-300 ${cd.done ? 'bg-emerald-700' : 'bg-brand-600'}`} style={{ width: `${cd.pct}%` }} />
                                    </div>
                                  </div>
                                );
                              })()}
                              {isAdmin && (
                                <div className="space-y-1.5 pt-1">
                                  <label className="text-xs font-semibold text-slate-700 block">{t('adm_start_date_label')}</label>
                                  <div className="flex gap-1.5">
                                    <input
                                      type="datetime-local"
                                      value={testingInput}
                                      onChange={(e) => setTestingInput(e.target.value)}
                                      className="flex-1 min-w-0 h-9 px-2 bg-white border border-inputBorder rounded-lg text-xs font-medium text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600/25 focus-visible:border-brand-600"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => handleSetTesting(selectedOrder.id, 'start')}
                                      className="h-9 px-2.5 rounded-lg bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 shrink-0 transition-colors"
                                    >
                                      {t('adm_start_countdown')}
                                    </button>
                                  </div>
                                  {selectedOrder.testingStartedAt && (
                                    <button type="button" onClick={() => handleSetTesting(selectedOrder.id, 'reset')} className="text-xs font-semibold text-red-700 hover:underline">
                                      {t('adm_reset_countdown')}
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>

                            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl space-y-1">
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-amber-800 text-xs flex items-center gap-1">
                                  <Users className="w-3.5 h-3.5 text-amber-700" aria-hidden /> {t('adm_tester_group_label')}
                                </span>
                                <button type="button" onClick={handleCopyGroup} className="text-xs font-semibold text-amber-800 underline">
                                  {copiedGroup ? t('adm_copied') : t('adm_copy')}
                                </button>
                              </div>
                              <p className="font-mono text-xs font-bold text-brand-700 select-all">{googleGroupEmail}</p>
                            </div>
                          </>
                        )}

                        {selectedOrder.testingUrl && (() => {
                          const safeUrl = safeHttpUrl(selectedOrder.testingUrl);
                          const urlLabel = needsClosedTesting(selectedOrder.serviceType, selectedOrder.platform, selectedOrder.packageTier)
                            ? t('adm_testing_link')
                            : (lang === 'vi' ? 'Link app / dự án:' : 'Project link:');
                          return (
                            <div className="pt-1">
                              <p className="text-slate-600 mb-1 font-semibold">{urlLabel}</p>
                              {safeUrl ? (
                                <a href={safeUrl} target="_blank" rel="noopener noreferrer" className="text-brand-700 font-semibold break-all hover:underline">{safeUrl}</a>
                              ) : (
                                <span className="text-slate-700 font-semibold break-all">{selectedOrder.testingUrl}</span>
                              )}
                            </div>
                          );
                        })()}

                        {selectedOrder.details && (
                          <div className="pt-2 border-t border-slate-200">
                            <p className="text-slate-600 mb-1 font-semibold">{t('adm_notes')}</p>
                            <p className="text-slate-900 leading-relaxed">{selectedOrder.details}</p>
                          </div>
                        )}
                      </div>

                      <div className="px-5 py-4 space-y-3 border-b border-slate-200">
                        <p className="text-xs font-bold text-slate-700 uppercase tracking-wider">{t('adm_progress_title')}</p>
                        <div className="flex items-center gap-1">
                          {['Pending', 'In Progress', 'Completed'].map((s, i) => {
                            const statuses = ['Pending', 'In Progress', 'Completed'];
                            const currentIdx = statuses.indexOf(selectedOrder.status);
                            const isActive = i <= currentIdx;
                            return (
                              <React.Fragment key={s}>
                                <div className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold border transition-colors ${isActive ? 'bg-brand-600 border-brand-600 text-white' : 'bg-slate-100 border-slate-300 text-slate-600'}`}>
                                  {isActive ? <CheckCircle2 className="w-3.5 h-3.5" aria-hidden /> : i + 1}
                                </div>
                                {i < 2 && <div className={`flex-1 h-0.5 ${isActive && i < currentIdx ? 'bg-brand-600' : 'bg-slate-300'}`} />}
                              </React.Fragment>
                            );
                          })}
                        </div>
                        <div className="flex justify-between text-xs text-slate-700 font-semibold">
                          <span>{t('adm_step_received')}</span><span>{t('adm_step_processing')}</span><span>{t('adm_step_done')}</span>
                        </div>
                      </div>

                      <div className="px-5 py-4">
                        <Button variant="secondary" size="md" onClick={() => setActiveTab('chat')} className="w-full">
                          <MessageSquare className="w-4 h-4" aria-hidden /><span>{t('adm_discuss_order')}</span>
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-600 font-medium shadow-sm">
                      <Package className="w-8 h-8 mx-auto mb-2 text-slate-400" aria-hidden />
                      <p className="text-sm">{t('adm_select_order_detail')}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ══════════ TAB: CHAT ══════════ */}
            {activeTab === 'chat' && (
              <div className="max-w-2xl mx-auto">
                {!selectedOrder ? (
                  <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-600 font-medium shadow-sm">
                    <MessageSquare className="w-8 h-8 mx-auto mb-2 text-slate-400" aria-hidden />
                    <p className="text-sm">{t('adm_chat_no_order')}</p>
                  </div>
                ) : (
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-200 bg-slate-50">
                      <div className="w-9 h-9 rounded-full bg-brand-600 flex items-center justify-center shrink-0">
                        <MessageSquare className="w-4 h-4 text-white" aria-hidden />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{isAdmin ? t('adm_chat_title_admin') : t('adm_chat_title_client')}</p>
                        <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-700" aria-hidden /><span>{selectedOrder.appName}</span>
                        </div>
                      </div>
                      <div className="ml-auto px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs text-brand-700 font-mono font-bold">{selectedOrder.id}</div>
                    </div>

                    {/* Quick contact channels */}
                    <div className="flex items-center gap-2 px-5 py-2.5 border-b border-slate-200 bg-white flex-wrap">
                      <span className="text-xs font-semibold text-slate-600">{t('adm_quick_contact')}</span>
                      <a href={SOCIAL_LINKS.zalo} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-brand-50 border border-brand-200 text-brand-700 text-xs font-semibold hover:bg-brand-100 transition-colors">
                        <span className="w-5 h-5 rounded bg-brand-600 text-white flex items-center justify-center text-xs font-bold">Z</span>Zalo
                      </a>
                      <a href={SOCIAL_LINKS.whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold hover:bg-emerald-100 transition-colors">
                        <span className="w-6 h-5 rounded bg-emerald-700 text-white flex items-center justify-center text-xs font-bold">WA</span>WhatsApp
                      </a>
                    </div>

                    <div className="h-96 overflow-y-auto space-y-4 p-5 bg-slate-50">
                      {loadingMessages ? (
                        <div className="flex items-center justify-center h-full text-slate-500"><Loader2 className="w-5 h-5 animate-spin" aria-hidden /></div>
                      ) : messages.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-slate-500 text-xs font-medium gap-2">
                          <MessageSquare className="w-6 h-6 text-slate-400" aria-hidden />
                          <span>{t('adm_no_messages')}</span>
                        </div>
                      ) : (
                        messages.map((msg) => {
                          const mine = msg.senderId === user?.id;
                          return (
                            <div key={msg.id} className={`flex gap-2.5 ${mine ? 'flex-row-reverse' : ''}`}>
                              <div className={`w-7 h-7 rounded-full border flex items-center justify-center text-xs font-bold shrink-0 ${msg.role === 'admin' ? 'bg-brand-600 border-brand-600 text-white' : 'bg-slate-200 border-slate-300 text-slate-900'}`}>
                                {msg.role === 'admin' ? 'TE' : msg.senderName?.[0]?.toUpperCase() || 'U'}
                              </div>
                              <div className={`max-w-[78%] space-y-1 ${mine ? 'items-end flex flex-col' : ''}`}>
                                <p className="text-xs text-slate-600 font-semibold">{msg.senderName} · {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                <div className={`px-4 py-2.5 rounded-2xl text-xs leading-relaxed font-medium ${mine ? 'bg-brand-600 text-white rounded-tr-sm' : 'bg-white border border-slate-200 text-slate-900 rounded-tl-sm shadow-sm'}`}>
                                  {msg.text}
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                      <div ref={chatEndRef} />
                    </div>

                    <form onSubmit={handleSendMessage} className="flex items-center gap-2 p-4 border-t border-slate-200 bg-white">
                      <input
                        type="text"
                        value={inputMessage}
                        onChange={(e) => setInputMessage(e.target.value)}
                        placeholder={isAdmin ? t('adm_input_admin') : t('adm_input_client')}
                        className={inputClassName(false, 'flex-1 h-11 px-4 text-xs font-medium')}
                      />
                      <Button
                        type="submit"
                        variant="primary"
                        size="md"
                        disabled={!inputMessage.trim() || sending}
                        loading={sending}
                        aria-label="Send message"
                        className="px-4"
                      >
                        {!sending && <Send className="w-4 h-4" aria-hidden />}
                      </Button>
                    </form>
                  </div>
                )}
              </div>
            )}

            {/* ══════════ TAB: ANALYTICS ══════════ */}
            {activeTab === 'analytics' && (
              <div className="space-y-6">
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                  <h2 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <BarChart2 className="w-4 h-4 text-brand-600" aria-hidden /><span>{t('adm_analytics_by_service')}</span>
                  </h2>
                  <div className="space-y-3">
                    {Object.entries(SERVICE_LABELS).map(([key, svc]) => {
                      const count = orders.filter((o) => o.serviceType === key).length;
                      const pct = totalOrders > 0 ? Math.round((count / totalOrders) * 100) : 0;
                      return (
                        <div key={key} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs font-semibold">
                            <span className="flex items-center gap-1.5 text-slate-900">{svc.icon}<span>{svcLabel(key)}</span></span>
                            <span className="text-slate-600">{count} {t('adm_unit_orders')} · {pct}%</span>
                          </div>
                          <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                            <div className="h-full bg-brand-600 rounded-full transition-[width] duration-300" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {Object.entries(STATUS_CONFIG).map(([key, sts]) => {
                    const count = orders.filter((o) => o.status === key).length;
                    return (
                      <div key={key} className="bg-white rounded-2xl p-5 border border-slate-200 text-center space-y-2 shadow-sm">
                        <span className="text-xs font-semibold text-slate-700">{stsLabel(key)}</span>
                        <p className="text-3xl font-extrabold font-display text-slate-900">{count}</p>
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs border ${sts.color}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${sts.dot}`} aria-hidden />{count} {t('adm_unit_orders')}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                  <h2 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <Globe className="w-4 h-4 text-brand-600" aria-hidden /><span>{t('adm_target_market')}</span>
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {Array.from(new Set(orders.flatMap((o) => o.targetCountries))).map((country) => (
                      <span key={country} className="px-3.5 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-xs text-slate-900 font-semibold">{country}</span>
                    ))}
                    {orders.length === 0 && <span className="text-sm text-slate-600 font-medium">{t('adm_no_data')}</span>}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
