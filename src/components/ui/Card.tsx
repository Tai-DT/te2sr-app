import React from 'react';

export interface CardProps {
  children: React.ReactNode;
  className?: string;
  interactive?: boolean;
  highlighted?: boolean;
  onClick?: () => void;
}

/**
 * Standard surface container. Keeps overflow visible so elevated badges are never clipped.
 */
export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  interactive = false,
  highlighted = false,
  onClick,
}) => {
  const borderAndShadow = highlighted
    ? 'border-2 border-brand-600 shadow-md'
    : 'border border-slate-200 shadow-sm';
  const hoverClasses =
    interactive || onClick
      ? 'hover:-translate-y-1 hover:border-slate-300 hover:shadow-md transition-[transform,box-shadow,border-color] duration-200 ease-out'
      : '';

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-2xl p-6 relative ${borderAndShadow} ${hoverClasses} ${
        onClick ? 'cursor-pointer' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
};
