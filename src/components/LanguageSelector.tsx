'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LANGUAGES } from '@/lib/i18n/languages';
import { useLanguage } from '@/lib/i18n/language-context';
import { Globe, ChevronDown, Check } from 'lucide-react';
import { motionTokens } from '@/lib/motionTokens';

export const LanguageSelector: React.FC = () => {
  const { lang: currentLang, setLang: onLanguageChange } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selected = LANGUAGES.find((l) => l.code === currentLang) || LANGUAGES[0];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label="Select Language"
        className="flex items-center gap-1.5 h-9 px-2 sm:px-3 rounded-xl bg-slate-100 border border-slate-300 hover:border-brand-600 hover:bg-white transition-colors text-xs font-semibold text-slate-800 whitespace-nowrap"
        title="Select Language"
      >
        <Globe className="hidden sm:block w-4 h-4 text-brand-600 shrink-0" aria-hidden />
        <span className="text-base leading-none">{selected.flag}</span>
        <span className="hidden sm:inline">{selected.nativeName}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-brand-600' : 'text-slate-500'
          }`}
          aria-hidden
        />
      </button>

      <AnimatePresence mode="wait">
        {isOpen && (
          <motion.div
            key="lang-menu"
            role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: motionTokens.duration.instant, ease: motionTokens.easing.smooth }}
            className="absolute right-0 mt-2 w-48 py-2 bg-white border border-slate-200 rounded-xl shadow-lg z-dropdown origin-top-right"
          >
            <div className="px-3 py-1.5 text-xs font-semibold tracking-wider text-slate-600 uppercase border-b border-slate-100 mb-1">
              Global Languages (8)
            </div>
            <div className="max-h-64 overflow-y-auto">
              {LANGUAGES.map((lang) => {
                const isSelected = lang.code === currentLang;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onLanguageChange(lang.code);
                      setIsOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 text-xs text-left transition-colors ${
                      isSelected
                        ? 'bg-brand-50 text-brand-700 font-semibold'
                        : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-medium'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-base leading-none">{lang.flag}</span>
                      <span>{lang.nativeName}</span>
                    </div>
                    {isSelected && <Check className="w-3.5 h-3.5 text-brand-700" aria-hidden />}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
