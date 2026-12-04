import React from 'react';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700 active:bg-brand-800 border-transparent',
  secondary: 'bg-slate-100 text-slate-900 border-slate-300 hover:bg-slate-200',
  ghost: 'bg-transparent text-slate-700 border-transparent hover:bg-slate-100 hover:text-slate-900',
  danger: 'bg-red-700 text-white hover:bg-red-800 border-transparent',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-9 px-3 rounded-lg text-[13px]',
  md: 'h-11 px-5 rounded-xl text-sm',
  lg: 'h-[52px] px-7 rounded-xl text-[15px]',
};

/**
 * Shared class builder for <Button> and button-styled <Link> controls.
 */
export function buttonVariants({
  variant = 'primary',
  size = 'md',
  cta = false,
  className = '',
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  cta?: boolean;
  className?: string;
} = {}): string {
  return [
    'inline-flex items-center justify-center gap-2 border font-semibold whitespace-nowrap',
    'transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-out active:scale-[0.98]',
    'focus-visible:outline-none focus-visible:shadow-focus',
    'disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none',
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    cta && variant === 'primary' ? 'shadow-brand' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  cta?: boolean;
  loading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  cta = false,
  loading = false,
  disabled,
  className = '',
  type = 'button',
  children,
  ...rest
}) => (
  <button
    type={type}
    disabled={disabled || loading}
    aria-busy={loading || undefined}
    className={buttonVariants({ variant, size, cta, className })}
    {...rest}
  >
    {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden />}
    {children}
  </button>
);
