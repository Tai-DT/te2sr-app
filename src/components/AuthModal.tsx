'use client';

import React, { useState, useEffect, useRef, useId } from 'react';
import { useAuth } from '@/lib/auth';
import { useLanguage } from '@/lib/i18n/language-context';
import { Lock, Mail, User as UserIcon, ArrowRight, AlertCircle } from 'lucide-react';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { inputClassName } from './ui/Input';

function loadGsiScript(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') return resolve();
    if ((window as any).google?.accounts?.id) return resolve();
    const existing = document.getElementById('google-gsi-script') as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.id = 'google-gsi-script';
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    document.body.appendChild(script);
  });
}

export const AuthModal: React.FC = () => {
  const { login, register, loginWithGoogle, isAuthModalOpen, closeAuthModal } = useAuth();
  const { t } = useLanguage();
  const uid = useId();
  const isOpen = isAuthModalOpen;
  const onClose = closeAuthModal;
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const googleBtnRef = useRef<HTMLDivElement>(null);

  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';

  // Google mở cửa sổ pop-up để chọn tài khoản. Nếu trình duyệt chặn, GSI chỉ
  // ghi log rồi im lặng — người dùng bấm mà không thấy gì. Bọc window.open để
  // phát hiện và báo rõ thay vì để hỏng âm thầm.
  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;
    const originalOpen = window.open;
    window.open = function patchedOpen(this: Window, ...args: Parameters<typeof window.open>) {
      const win = originalOpen.apply(this, args);
      const url = String(args[0] ?? '');
      if (url.includes('accounts.google.com') && (!win || win.closed)) {
        setError(t('auth_google_popup_blocked'));
        setSubmitting(false);
      }
      return win;
    } as typeof window.open;
    return () => { window.open = originalOpen; };
  }, [isOpen, t]);

  // Render the official Google Identity button when the modal is open.
  useEffect(() => {
    if (!isOpen || !googleClientId) return;
    let cancelled = false;
    loadGsiScript().then(() => {
      if (cancelled) return;
      const g = (window as any).google;
      if (!g?.accounts?.id || !googleBtnRef.current) return;
      g.accounts.id.initialize({
        client_id: googleClientId,
        callback: async (response: { credential?: string }) => {
          if (!response.credential) return;
          setSubmitting(true);
          setError('');
          const res = await loginWithGoogle(response.credential);
          if (!res.ok) setError(res.error || t('auth_google_login_failed'));
          setSubmitting(false);
        },
      });
      googleBtnRef.current.innerHTML = '';
      g.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        width: 320,
        text: isRegister ? 'signup_with' : 'signin_with',
        shape: 'pill',
      });
    });
    return () => { cancelled = true; };
  }, [isOpen, isRegister, googleClientId, loginWithGoogle, t]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (isRegister && !name.trim()) { setError(t('auth_error_name_required')); return; }
    if (password.length < 6) { setError(t('auth_error_password_min')); return; }
    setSubmitting(true);
    const res = isRegister ? await register(name.trim(), email, password) : await login(email, password);
    if (!res.ok) setError(res.error || t('auth_error_generic'));
    setSubmitting(false);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      labelledBy={`${uid}-title`}
      closeLabel={isRegister ? t('auth_title_register') : t('auth_title_login')}
      maxWidthClass="max-w-md"
    >
      <div className="space-y-5">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-brand-50 border border-brand-200 text-brand-600 flex items-center justify-center mx-auto shadow-sm">
            <Lock className="w-6 h-6" aria-hidden />
          </div>
          <h2 id={`${uid}-title`} className="text-2xl font-bold font-display text-slate-900">
            {isRegister ? t('auth_title_register') : t('auth_title_login')}
          </h2>
          <p className="text-xs text-slate-600">
            {t('auth_subtitle')}
          </p>
        </div>

        {error && (
          <div role="alert" className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden />
            <span>{error}</span>
          </div>
        )}

        {googleClientId ? (
          <div className="flex justify-center min-h-[44px]">
            <div ref={googleBtnRef} />
          </div>
        ) : (
          <div className="text-center text-xs text-slate-600 font-medium">
            {t('auth_google_config_note')}
          </div>
        )}

        <div className="relative flex items-center justify-center">
          <div className="border-t border-slate-200 flex-1" />
          <span className="bg-white px-3 text-xs text-slate-600 font-semibold uppercase whitespace-nowrap shrink-0">
            {t('auth_divider_email')}
          </span>
          <div className="border-t border-slate-200 flex-1" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div className="space-y-1.5">
              <label htmlFor={`${uid}-name`} className="text-xs font-semibold text-slate-900 block">
                {t('auth_label_name')}
              </label>
              <div className="relative">
                <UserIcon className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" aria-hidden />
                <input
                  id={`${uid}-name`}
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t('auth_placeholder_name')}
                  className={inputClassName(false, 'h-11 pl-10 pr-4')}
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor={`${uid}-email`} className="text-xs font-semibold text-slate-900 block">
              {t('auth_label_email')}
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" aria-hidden />
              <input
                id={`${uid}-email`}
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="dev@yourcompany.com"
                className={inputClassName(false, 'h-11 pl-10 pr-4')}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor={`${uid}-password`} className="text-xs font-semibold text-slate-900 block">
              {t('auth_label_password')}
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" aria-hidden />
              <input
                id={`${uid}-password`}
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('auth_placeholder_password')}
                className={inputClassName(false, 'h-11 pl-10 pr-4')}
              />
            </div>
          </div>

          <Button type="submit" variant="primary" size="md" cta loading={submitting} className="w-full">
            <span>{isRegister ? t('auth_submit_register') : t('auth_submit_login')}</span>
            {!submitting && <ArrowRight className="w-4 h-4" aria-hidden />}
          </Button>
        </form>

        <div className="text-center">
          <button
            type="button"
            onClick={() => { setIsRegister(!isRegister); setError(''); }}
            className="text-xs text-slate-600 hover:text-brand-700 transition-colors font-semibold py-1"
          >
            {isRegister ? t('auth_switch_to_login') : t('auth_switch_to_register')}
          </button>
        </div>
      </div>
    </Modal>
  );
};
