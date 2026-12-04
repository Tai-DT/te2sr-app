// TE2SR Motion System v1 — đồng bộ nguyên lý "Testing → Aperture Release (↗)"
// Tất cả hiệu ứng UI chỉ animate GPU-composited properties (transform, opacity)
// và luôn tuân thủ `prefers-reduced-motion`.

import type { Transition } from 'framer-motion';

export const motionTokens = {
  duration: {
    instant: 0.12,
    fast: 0.16,
    normal: 0.3,
    aperture: 0.52,
    counter: 0.85,
  },
  easing: {
    smooth: [0.22, 1, 0.36, 1] as [number, number, number, number],
    sharp: [0.4, 0, 0.2, 1] as [number, number, number, number],
  },
  spring: {
    /** Chuyển động vật lý cho góc mở 3B (#1E6BEB) và thẻ tương tác */
    release: {
      type: 'spring',
      stiffness: 420,
      damping: 30,
      mass: 0.72,
    } satisfies Transition,
    /** Phản hồi chạm nút / badge */
    tactile: {
      type: 'spring',
      stiffness: 520,
      damping: 34,
      mass: 0.6,
    } satisfies Transition,
  },
  distance: {
    sm: 8,
    md: 14,
    lg: 20,
    /** Quỹ đạo tách 45° của góc phát hành 3B */
    apertureLift: 9,
  },
  viewport: {
    once: true,
    amount: 0.15,
  } as const,
} as const;
