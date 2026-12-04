'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { LANGUAGES, type LanguageCode } from './languages';
import { DEFAULT_DICTIONARY, loadDictionary, translateFrom } from './dictionaries';

const STORAGE_KEY = 'te2sr_lang';
const SUPPORTED = LANGUAGES.map((l) => l.code);

/** Detect the visitor's preferred language from the browser. */
function detectBrowserLang(): LanguageCode {
  if (typeof navigator === 'undefined') return 'vi';
  const candidates = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
  for (const raw of candidates) {
    if (!raw) continue;
    const code = raw.toLowerCase().split('-')[0] as LanguageCode;
    if (SUPPORTED.includes(code)) return code;
  }
  return 'vi';
}

interface LanguageContextType {
  lang: LanguageCode;
  setLang: (lang: LanguageCode) => void;
  t: (key: string) => string;
  /** True once we've resolved the saved/detected language on the client. */
  ready: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Deterministic initial value for SSR/static export; refined on the client.
  const [lang, setLangState] = useState<LanguageCode>('vi');
  const [dict, setDict] = useState<Record<string, string>>(DEFAULT_DICTIONARY);
  const [ready, setReady] = useState(false);
  const reqSeqRef = useRef(0);

  const applyLanguage = useCallback(async (target: LanguageCode, persist: boolean) => {
    const seq = ++reqSeqRef.current;
    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, target);
      } catch {
        /* ignore */
      }
    }
    const nextDict = target === 'vi' ? DEFAULT_DICTIONARY : await loadDictionary(target);
    if (seq !== reqSeqRef.current) return;
    setDict(nextDict);
    setLangState(target);
    if (typeof document !== 'undefined') document.documentElement.lang = target;
  }, []);

  useEffect(() => {
    let resolved: LanguageCode | null = null;
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as LanguageCode | null;
      if (saved && SUPPORTED.includes(saved)) resolved = saved;
    } catch {
      /* ignore */
    }
    if (!resolved) resolved = detectBrowserLang();

    if (resolved === 'vi') {
      if (typeof document !== 'undefined') document.documentElement.lang = 'vi';
      setReady(true);
      return;
    }

    void applyLanguage(resolved, false).finally(() => {
      setReady(true);
    });
  }, [applyLanguage]);

  const setLang = useCallback(
    (next: LanguageCode) => {
      void applyLanguage(next, true);
    },
    [applyLanguage],
  );

  const t = useCallback((key: string) => translateFrom(dict, key), [dict]);

  const value = useMemo(() => ({ lang, setLang, t, ready }), [lang, setLang, t, ready]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within a LanguageProvider');
  return ctx;
};
