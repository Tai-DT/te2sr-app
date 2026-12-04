'use client';

import React from 'react';
import { MotionConfig } from 'framer-motion';

/**
 * Global Framer Motion configuration enforcing OS `prefers-reduced-motion`.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
