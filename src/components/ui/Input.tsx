import React from 'react';

/**
 * Shared styling for text inputs, selects, and textareas.
 * Uses #7C8AA0 (inputBorder) so field borders maintain >= 3:1 contrast on white.
 */
export function inputClassName(invalid = false, className = ''): string {
  return [
    'w-full rounded-xl bg-white border text-sm text-slate-900 placeholder:text-slate-500',
    'transition-[border-color,box-shadow] duration-150',
    'focus-visible:outline-none focus-visible:ring-2',
    invalid
      ? 'border-red-700 focus-visible:border-red-700 focus-visible:ring-red-700/25'
      : 'border-inputBorder focus-visible:border-brand-600 focus-visible:ring-brand-600/25',
    className,
  ]
    .filter(Boolean)
    .join(' ');
}

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ invalid = false, className = '', ...rest }, ref) => (
    <input
      ref={ref}
      aria-invalid={invalid || undefined}
      className={`h-11 px-3.5 ${inputClassName(invalid, className)}`}
      {...rest}
    />
  ),
);

Input.displayName = 'Input';
