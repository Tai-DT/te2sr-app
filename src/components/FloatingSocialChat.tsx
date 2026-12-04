'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, ExternalLink } from 'lucide-react';
import { SOCIAL_LINKS as socialLinks } from '@/lib/social';
import { useLanguage } from '@/lib/i18n/language-context';
import { motionTokens } from '@/lib/motionTokens';

export const FloatingSocialChat: React.FC = () => {
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);

  const channels = [
    { key: 'telegram', href: socialLinks.telegram, label: 'Telegram (@te2sr)', badge: 'TG', badgeClass: 'bg-sky-700', wrap: 'bg-sky-50 hover:bg-sky-100 border-sky-200 text-sky-900' },
    { key: 'messenger', href: socialLinks.messenger, label: t('chat_channel_messenger'), badge: 'FB', badgeClass: 'bg-brand-700', wrap: 'bg-brand-50 hover:bg-brand-100 border-brand-200 text-brand-800' },
    { key: 'whatsapp', href: socialLinks.whatsapp, label: t('chat_channel_whatsapp'), badge: 'WA', badgeClass: 'bg-emerald-700', wrap: 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-900' },
    { key: 'x', href: socialLinks.x, label: t('chat_channel_x'), badge: '𝕏', badgeClass: 'bg-slate-900', wrap: 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-900' },
    { key: 'zalo', href: socialLinks.zalo, label: t('chat_channel_zalo'), badge: 'Z', badgeClass: 'bg-brand-600', wrap: 'bg-brand-50 hover:bg-brand-100 border-brand-200 text-brand-800' },
  ];

  return (
    <div className="fixed bottom-5 right-5 z-floating flex flex-col items-end">
      <AnimatePresence mode="wait">
        {isOpen && (
          <motion.div
            key="chat-popover"
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: motionTokens.duration.fast, ease: motionTokens.easing.smooth }}
            className="mb-3 w-64 bg-white border border-slate-200 rounded-2xl p-4 shadow-lg space-y-3 origin-bottom-right"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <MessageCircle className="w-4 h-4 text-brand-600" aria-hidden />
                <span>{t('chat_header')}</span>
              </span>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close support chat"
                className="text-slate-500 hover:text-slate-900 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X className="w-4 h-4" aria-hidden />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              {t('chat_intro')}
            </p>

            <div className="space-y-2 pt-1">
              {channels.map((ch) => (
                <a
                  key={ch.key}
                  href={ch.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center justify-between p-2.5 rounded-xl border text-xs font-semibold transition-colors group ${ch.wrap}`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`w-6 h-6 rounded-lg text-white flex items-center justify-center font-bold text-xs ${ch.badgeClass}`}>
                      {ch.badge}
                    </span>
                    <span>{ch.label}</span>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" aria-hidden />
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.94 }}
        transition={motionTokens.spring.tactile}
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-label={t('chat_button_title')}
        className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-brand-600 text-white shadow-brand hover:bg-brand-700 transition-colors flex items-center justify-center focus-visible:outline-none focus-visible:shadow-focus"
        title={t('chat_button_title')}
      >
        {isOpen ? <X className="w-6 h-6" aria-hidden /> : <MessageCircle className="w-6 h-6" aria-hidden />}
      </motion.button>
    </div>
  );
};
