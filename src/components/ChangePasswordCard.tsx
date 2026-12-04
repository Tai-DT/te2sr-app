'use client';

import React, { useState, useId } from 'react';
import { useAuth } from '@/lib/auth';
import { api, ApiError } from '@/lib/api-client';
import { useLanguage } from '@/lib/i18n/language-context';
import { KeyRound, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from './ui/Button';
import { inputClassName } from './ui/Input';

export const ChangePasswordCard: React.FC = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const uid = useId();
  const hasPassword = user?.authProvider === 'password';

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (newPassword.length < 6) { setMessage({ type: 'err', text: t('pwd_err_min') }); return; }
    if (newPassword !== confirm) { setMessage({ type: 'err', text: t('pwd_err_mismatch') }); return; }
    setSubmitting(true);
    try {
      await api.changePassword(currentPassword, newPassword);
      setMessage({ type: 'ok', text: hasPassword ? t('pwd_success_change') : t('pwd_success_set') });
      setCurrentPassword(''); setNewPassword(''); setConfirm('');
    } catch (err) {
      setMessage({ type: 'err', text: err instanceof ApiError ? err.message : t('pwd_err_fail') });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
          <KeyRound className="w-4 h-4 text-brand-600" aria-hidden />
        </div>
        <div>
          <h3 className="text-sm font-bold text-slate-900">{hasPassword ? t('pwd_title_change') : t('pwd_title_set')}</h3>
          <p className="text-xs text-slate-600 font-medium">
            {hasPassword ? t('pwd_desc_change') : t('pwd_desc_set')}
          </p>
        </div>
      </div>

      <form onSubmit={submit} className="space-y-3">
        {hasPassword && (
          <div>
            <label htmlFor={`${uid}-cur`} className="sr-only">{t('pwd_ph_current')}</label>
            <input
              id={`${uid}-cur`}
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder={t('pwd_ph_current')}
              className={inputClassName(false, 'h-11 px-3.5 text-xs font-medium')}
            />
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor={`${uid}-new`} className="sr-only">{t('pwd_ph_new')}</label>
            <input
              id={`${uid}-new`}
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder={t('pwd_ph_new')}
              className={inputClassName(false, 'h-11 px-3.5 text-xs font-medium')}
            />
          </div>
          <div>
            <label htmlFor={`${uid}-conf`} className="sr-only">{t('pwd_ph_confirm')}</label>
            <input
              id={`${uid}-conf`}
              type="password"
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder={t('pwd_ph_confirm')}
              className={inputClassName(false, 'h-11 px-3.5 text-xs font-medium')}
            />
          </div>
        </div>

        {message && (
          <div
            role={message.type === 'err' ? 'alert' : 'status'}
            className={`flex items-start gap-2 p-2.5 rounded-xl text-xs font-semibold border ${
              message.type === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}
          >
            {message.type === 'ok'
              ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden />
              : <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden />}
            <span>{message.text}</span>
          </div>
        )}

        <Button type="submit" variant="primary" size="md" loading={submitting}>
          {!submitting && <KeyRound className="w-4 h-4" aria-hidden />}
          <span>{hasPassword ? t('pwd_btn_change') : t('pwd_btn_set')}</span>
        </Button>
      </form>
    </div>
  );
};
