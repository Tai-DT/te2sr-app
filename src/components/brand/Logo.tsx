'use client';

import React from 'react';
import { motion, useReducedMotion, type Variants } from 'framer-motion';
import {
  APERTURE_SPEC,
  inlineDark,
  inlineLight,
  stackedDark,
  stackedLight,
  symbolDark,
  symbolLight,
  wordmarkDark,
  wordmarkLight,
  type Mark,
} from './marks.generated';
import { ApertureSymbolGroup } from './AnimatedAperture';
import { motionTokens } from '@/lib/motionTokens';

/**
 * TE2SR brand logo — nhận diện 3B (App Aperture) vector dựng sẵn, không phụ thuộc font.
 * Nguồn duy nhất: scripts/brand/{glyphs,lockups}.js → marks.generated.ts
 * (chạy `npm run brand:web` hoặc `npm run brand` để sinh lại toàn bộ asset).
 *
 *  variant="full"     → lockup xếp dọc: biểu tượng 3B trên wordmark TE2SR
 *  variant="compact"  → lockup ngang cho navbar / header
 *  variant="symbol"   → biểu tượng 3B App Aperture độc lập (1:1)
 *  variant="wordmark" → chỉ chữ TE2SR Montserrat Bold
 */
type LogoVariant = 'full' | 'compact' | 'symbol' | 'wordmark';

const MARKS: Record<LogoVariant, { light: Mark; dark: Mark; height: number }> = {
  full: { light: stackedLight, dark: stackedDark, height: 64 },
  compact: { light: inlineLight, dark: inlineDark, height: 26 },
  symbol: { light: symbolLight, dark: symbolDark, height: 28 },
  wordmark: { light: wordmarkLight, dark: wordmarkDark, height: 26 },
};

const svgVariants: Variants = {
  hidden: { opacity: 0 },
  rest: {
    opacity: 1,
    transition: { duration: motionTokens.duration.fast, ease: motionTokens.easing.smooth },
  },
};

const LAYOUT_TRANSFORMS = {
  compact: {
    symbol: 'translate(1.648 7) scale(0.336)',
    wordmark: 'translate(95.313 26.953) scale(0.461)',
  },
  full: {
    symbol: 'translate(110.64 9.74) scale(0.62)',
    wordmark: 'translate(28.439 192) scale(0.68)',
  },
  symbol: {
    symbol: undefined,
    wordmark: undefined,
  },
  wordmark: {
    symbol: undefined,
    wordmark: 'translate(8 8)',
  },
} as const;

export function Logo({
  variant = 'compact',
  className = '',
  onDark = false,
  height,
  title = 'TE2SR',
  interactive = false,
  intro = false,
}: {
  variant?: LogoVariant;
  className?: string;
  onDark?: boolean;
  /** Chiều cao hiển thị (px). Bề ngang tự co theo tỉ lệ. */
  height?: number;
  title?: string;
  /** Bật phản hồi tách góc phát hành #1E6BEB khi hover / tap. */
  interactive?: boolean;
  /** Chạy hiệu ứng mở khoá 3B khi mount lần đầu (tự tắt nếu prefers-reduced-motion). */
  intro?: boolean;
}) {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const reduce = useReducedMotion();
  const { light, dark, height: defaultHeight } = MARKS[variant];
  const mark = onDark ? dark : light;
  const h = height ?? defaultHeight;
  const w = (mark.w / mark.h) * h;

  const useMotion = (interactive || intro) && !reduce;
  if (!useMotion) {
    return (
      <svg
        className={className}
        viewBox={`0 0 ${mark.w} ${mark.h}`}
        height={h}
        width={w}
        role="img"
        aria-label={title}
        focusable="false"
        dangerouslySetInnerHTML={{ __html: mark.markup.replace(/__ID__/g, uid) }}
      />
    );
  }

  const palette = onDark ? APERTURE_SPEC.palette.dark : APERTURE_SPEC.palette.light;
  const transforms = LAYOUT_TRANSFORMS[variant];

  return (
    <motion.svg
      className={`overflow-visible ${className}`}
      viewBox={`0 0 ${mark.w} ${mark.h}`}
      height={h}
      width={w}
      role="img"
      aria-label={title}
      focusable="false"
      variants={svgVariants}
      initial={intro ? 'hidden' : false}
      animate="rest"
      whileHover={interactive ? 'hover' : undefined}
      whileTap={interactive ? 'tap' : undefined}
    >
      {variant !== 'wordmark' && (
        <ApertureSymbolGroup
          onDark={onDark}
          small={h <= 20}
          intro={intro}
          transform={transforms.symbol}
        />
      )}
      {transforms.wordmark && (
        <g id="wordmark" transform={transforms.wordmark}>
          <motion.g
            initial={intro ? { opacity: 0, x: -8 } : false}
            animate={{ opacity: 1, x: 0 }}
            transition={{
              duration: motionTokens.duration.normal,
              delay: intro ? 0.12 : 0,
              ease: motionTokens.easing.smooth,
            }}
          >
            {APERTURE_SPEC.wordmark.paths.map((d, idx) => (
              <path key={idx} fill={palette.primary} d={d} />
            ))}
          </motion.g>
        </g>
      )}
    </motion.svg>
  );
}
