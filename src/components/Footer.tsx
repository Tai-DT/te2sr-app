'use client';

import React from 'react';
import Link from 'next/link';
import { LANGUAGES } from '@/lib/i18n/languages';
import { useLanguage } from '@/lib/i18n/language-context';
import { ShieldCheck, Globe, TrendingUp, TestTube, Rocket, BookOpen } from 'lucide-react';
import { Logo } from './brand/Logo';
import { FloatingSocialChat } from './FloatingSocialChat';
import { SOCIAL_LINKS as socialLinks } from '@/lib/social';

const FOOTER_SOCIALS: ReadonlyArray<{ label: string; href: string }> = [
  { label: 'Facebook Page', href: socialLinks.facebook },
  { label: 'Instagram', href: socialLinks.instagram },
  { label: 'TikTok', href: socialLinks.tiktok },
  { label: 'YouTube', href: socialLinks.youtube },
  { label: 'GitHub Guide', href: socialLinks.github },
  { label: 'Telegram', href: socialLinks.telegram },
  { label: '𝕏 (Twitter)', href: socialLinks.x },
  { label: 'LinkedIn', href: socialLinks.linkedin },
  { label: 'Messenger', href: socialLinks.messenger },
];

export const Footer: React.FC = () => {
  const { lang, t } = useLanguage();
  const vi = lang === 'vi';

  return (
    <footer className="w-full bg-navy-950 bg-navy-grid border-t border-slate-800 text-slate-300 pt-14 pb-24 md:pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
        {/* Col 1: Brand Crest */}
        <div className="space-y-4">
          <Link
            href="/"
            className="inline-block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
            aria-label="TE2SR — Testing to Store Release"
          >
            <Logo variant="full" onDark interactive className="items-start" />
          </Link>
          <p className="text-xs text-slate-300 leading-relaxed max-w-[34ch]">
            {t('hero_subtitle')}
          </p>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-emerald-300 font-semibold">
            <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-400" aria-hidden />
            <span>{t('footer_approval_pledge')}</span>
          </div>
        </div>

        {/* Col 2: Core Services */}
        <div>
          <h2 className="text-white text-xs font-bold uppercase tracking-wider mb-4">
            {vi ? 'Dịch Vụ' : 'Services'}
          </h2>
          <ul className="space-y-3 text-xs">
            <li>
              <Link
                href="/services/testing"
                className="text-slate-300 hover:text-white transition-colors flex items-center gap-2"
              >
                <TestTube className="w-3.5 h-3.5 text-brand-400 shrink-0" aria-hidden />
                <span>Google Play 12×14 &amp; iOS QA</span>
              </Link>
            </li>
            <li>
              <Link
                href="/services/publishing"
                className="text-slate-300 hover:text-white transition-colors flex items-center gap-2"
              >
                <Rocket className="w-3.5 h-3.5 text-brand-400 shrink-0" aria-hidden />
                <span>App Store &amp; Google Play Publishing</span>
              </Link>
            </li>
            <li>
              <Link
                href="/services/promotion"
                className="text-slate-300 hover:text-white transition-colors flex items-center gap-2"
              >
                <TrendingUp className="w-3.5 h-3.5 text-brand-400 shrink-0" aria-hidden />
                <span>App Marketing, ASO &amp; Growth</span>
              </Link>
            </li>
            <li>
              <Link
                href="/orders"
                className="text-slate-300 hover:text-white transition-colors flex items-center gap-2"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-brand-400 shrink-0" aria-hidden />
                <span>{t('nav_orders')}</span>
              </Link>
            </li>
          </ul>
        </div>

        {/* Col 3: Languages supported */}
        <div>
          <h2 className="text-white text-xs font-bold uppercase tracking-wider mb-4 flex items-center gap-2">
            <Globe className="w-4 h-4 text-brand-400 shrink-0" aria-hidden />
            <span>Global Coverage</span>
          </h2>
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            {LANGUAGES.map((item) => (
              <div key={item.code} className="flex items-center gap-2 text-slate-300 font-medium">
                <span>{item.flag}</span>
                <span>{item.nativeName}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Col 4: Guides & Support */}
        <div>
          <h2 className="text-white text-xs font-bold uppercase tracking-wider mb-4">
            {vi ? 'Tài Nguyên & Hỗ Trợ' : 'Resources & Support'}
          </h2>
          <ul className="space-y-3 text-xs">
            <li>
              <Link
                href="/blog"
                className="text-brand-300 hover:text-white hover:underline font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden />
                <span>{t('nav_blog')} — Google Play &amp; App Store</span>
              </Link>
            </li>
            <li>
              <span className="text-slate-300">{t('footer_support_channels')}</span>
            </li>
            <li>
              <span className="text-slate-300">{t('footer_payment_terms')}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between text-xs text-slate-300 gap-4 pr-16 md:pr-20">
        <p>{t('footer_copy')}</p>

        {/* Social Network Connections */}
        <div className="flex flex-wrap items-center justify-center gap-3.5 text-xs font-semibold">
          {FOOTER_SOCIALS.map((item, index) => (
            <React.Fragment key={item.label}>
              {index > 0 && (
                <span className="text-slate-600" aria-hidden>
                  ·
                </span>
              )}
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-300 hover:text-white transition-colors"
              >
                {item.label}
              </a>
            </React.Fragment>
          ))}
        </div>

        <p className="font-mono text-xs text-brand-300 font-medium">
          TE2SR · Testing → Store Release
        </p>
      </div>

      <FloatingSocialChat />
    </footer>
  );
};
