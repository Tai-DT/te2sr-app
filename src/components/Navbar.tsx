'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { motionTokens } from '@/lib/motionTokens';
import { LanguageSelector } from './LanguageSelector';
import { useLanguage } from '@/lib/i18n/language-context';
import {
  Layers,
  TestTube,
  Rocket,
  TrendingUp,
  LayoutDashboard,
  Menu,
  X,
  PlusCircle,
  User as UserIcon,
  LogOut,
  ShieldCheck,
  Package,
  BookOpen,
} from 'lucide-react';
import { Logo } from './brand/Logo';
import { Button } from './ui/Button';
import { useAuth } from '@/lib/auth';

const OrderModal = dynamic(
  () => import('./OrderModal').then((m) => m.OrderModal),
  { ssr: false },
);

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const { user, logout, openAuthModal } = useAuth();
  const { t } = useLanguage();

  const navLinks = [
    { href: '/', label: t('nav_home'), icon: Layers },
    { href: '/services/testing', label: t('nav_testing'), icon: TestTube },
    { href: '/services/publishing', label: t('nav_publishing'), icon: Rocket },
    { href: '/services/promotion', label: t('nav_promotion'), icon: TrendingUp },
    { href: '/blog', label: t('nav_blog'), icon: BookOpen },
  ];

  // Khách đã đăng nhập mới thấy mục theo dõi đơn — khách vãng lai bấm vào chỉ
  // gặp màn hình yêu cầu đăng nhập, không có gì để xem.
  if (user) {
    navLinks.push({ href: '/orders', label: t('nav_orders'), icon: Package });
  }

  if (user?.role === 'admin') {
    navLinks.push({ href: '/admin', label: t('nb_admin_link'), icon: LayoutDashboard });
  }

  return (
    <>
      <header className="sticky top-0 z-nav w-full backdrop-blur-xl bg-white/90 border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center shrink-0 rounded-lg focus-visible:outline-none focus-visible:shadow-focus"
            aria-label="TE2SR — Testing to Store Release"
          >
            <Logo variant="compact" interactive className="h-[22px] sm:h-[26px] w-auto" />
          </Link>

          {/* Desktop Nav */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-1 bg-slate-100/90 p-1 rounded-full border border-slate-200 min-w-0"
          >
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              const isAdminLink = link.href === '/admin';
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                    isActive
                      ? isAdminLink
                        ? 'text-white'
                        : 'text-brand-700'
                      : isAdminLink
                        ? 'text-slate-900 hover:bg-slate-200/70'
                        : 'text-slate-700 hover:text-slate-900 hover:bg-white/70'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="navbar-active-pill"
                      transition={motionTokens.spring.tactile}
                      className={`absolute inset-0 rounded-full shadow-sm ${
                        isAdminLink ? 'bg-slate-900' : 'bg-white'
                      }`}
                      aria-hidden
                    />
                  )}
                  <Icon
                    className={`relative z-10 w-3.5 h-3.5 shrink-0 ${
                      isActive
                        ? isAdminLink
                          ? 'text-white'
                          : 'text-brand-600'
                        : 'text-slate-500'
                    }`}
                    aria-hidden
                  />
                  <span className="relative z-10">{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <LanguageSelector />

            {user ? (
              <div className="flex items-center gap-2">
                {user.role === 'admin' ? (
                  <Link
                    href="/admin"
                    className="flex items-center gap-1.5 h-9 px-3 rounded-xl bg-slate-900 text-white hover:bg-brand-600 text-xs font-semibold whitespace-nowrap shadow-sm transition-colors"
                    title={t('nb_admin_panel_title')}
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden />
                    <span>{t('nb_admin_prefix')}{user.name}</span>
                  </Link>
                ) : (
                  /* Khách thường bấm vào tên mình trước đây bị đưa sang /admin
                     và nhận 403, dù tooltip hứa "xem tiến độ đơn". */
                  <Link
                    href="/orders"
                    className="flex items-center gap-1.5 h-9 px-3 rounded-xl bg-slate-100 border border-slate-300 text-xs font-semibold text-slate-900 hover:border-brand-600 hover:text-brand-700 whitespace-nowrap transition-colors"
                    title={t('nb_order_progress_title')}
                  >
                    <UserIcon className="w-3.5 h-3.5 text-brand-600 shrink-0" aria-hidden />
                    <span className="max-w-[110px] truncate">{user.name}</span>
                  </Link>
                )}

                <button
                  type="button"
                  onClick={logout}
                  className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-100 border border-slate-300 text-slate-600 hover:text-red-700 hover:bg-red-50 transition-colors"
                  title={t('nb_logout_title')}
                  aria-label={t('nb_logout_title')}
                >
                  <LogOut className="w-4 h-4" aria-hidden />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={openAuthModal}
                className="flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-xl bg-slate-100 border border-slate-300 text-xs font-semibold text-slate-900 hover:border-brand-600 hover:text-brand-700 whitespace-nowrap transition-colors"
              >
                <UserIcon className="w-3.5 h-3.5 text-brand-600 shrink-0" aria-hidden />
                <span>{t('nb_login')}</span>
              </button>
            )}

            <Button
              variant="primary"
              size="sm"
              cta
              onClick={() => setIsOrderModalOpen(true)}
              className="hidden lg:inline-flex"
            >
              <PlusCircle className="w-4 h-4 shrink-0" aria-hidden />
              <span>{t('btn_start')}</span>
            </Button>

            {/* Mobile & Tablet Hamburger — hidden once lg desktop nav + CTA appear */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="lg:hidden w-10 h-10 flex items-center justify-center rounded-xl bg-slate-100 border border-slate-300 text-slate-700 hover:text-slate-900 hover:bg-slate-200 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" aria-hidden /> : <Menu className="w-5 h-5" aria-hidden />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Dropdown Menu */}
        <AnimatePresence mode="wait">
          {mobileMenuOpen && (
            <motion.div
              key="mobile-nav"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: motionTokens.duration.fast, ease: motionTokens.easing.smooth }}
              className="lg:hidden bg-white border-b border-slate-200 px-4 pt-3 pb-6 space-y-1.5 shadow-md"
            >
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-brand-50 text-brand-700'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-brand-700' : 'text-brand-600'}`} aria-hidden />
                    <span>{link.label}</span>
                  </Link>
                );
              })}

              <div className="pt-2">
                <Button
                  variant="primary"
                  size="md"
                  cta
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setIsOrderModalOpen(true);
                  }}
                  className="w-full"
                >
                  <PlusCircle className="w-4 h-4 shrink-0" aria-hidden />
                  <span>{t('btn_start')}</span>
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {isOrderModalOpen && (
        <OrderModal
          isOpen={isOrderModalOpen}
          onClose={() => setIsOrderModalOpen(false)}
        />
      )}
    </>
  );
};
