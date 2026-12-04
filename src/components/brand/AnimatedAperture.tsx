'use client';

import React from 'react';
import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { APERTURE_SPEC } from './marks.generated';
import { motionTokens } from '@/lib/motionTokens';

const cornerVariants: Variants = {
  rest: { x: 0, y: 0, scale: 1 },
  hover: {
    x: motionTokens.distance.apertureLift,
    y: -motionTokens.distance.apertureLift,
    scale: 1.04,
    transition: motionTokens.spring.release,
  },
  tap: {
    x: 4,
    y: -4,
    scale: 0.97,
    transition: motionTokens.spring.tactile,
  },
};

const vectorSignalVariants: Variants = {
  rest: { opacity: 0, scale: 0.85, x: -3, y: 3 },
  hover: {
    opacity: 0.7,
    scale: 1,
    x: 4,
    y: -4,
    transition: motionTokens.spring.release,
  },
  tap: {
    opacity: 0.9,
    scale: 0.95,
    transition: motionTokens.spring.tactile,
  },
};

const frameVariants: Variants = {
  rest: { x: 0, y: 0 },
  hover: {
    x: -1.5,
    y: 1.5,
    transition: motionTokens.spring.release,
  },
  tap: {
    x: 0,
    y: 0,
    transition: motionTokens.spring.tactile,
  },
};

const coreVariants: Variants = {
  rest: { scale: 1 },
  hover: {
    scale: 1.07,
    transition: motionTokens.spring.release,
  },
  tap: {
    scale: 0.95,
    transition: motionTokens.spring.tactile,
  },
};

/**
 * Reusable 3-part SVG group (`frame`, `corner`, `core`) in canonical 256×256 space.
 * Composed by both <Logo /> (when interactive/intro) and <AnimatedAperture />.
 */
export function ApertureSymbolGroup({
  onDark = false,
  small = false,
  intro = false,
  transform,
}: {
  onDark?: boolean;
  small?: boolean;
  intro?: boolean;
  transform?: string;
}) {
  const reduce = useReducedMotion();
  const paths = small
    ? APERTURE_SPEC.symbol.small
    : onDark
      ? APERTURE_SPEC.symbol.reversed
      : APERTURE_SPEC.symbol.standard;
  const palette = onDark ? APERTURE_SPEC.palette.dark : APERTURE_SPEC.palette.light;

  return (
    <g id="symbol" transform={transform}>
      <motion.g
        variants={frameVariants}
        initial={intro && !reduce ? { opacity: 0, x: -6, y: 6 } : false}
        animate={intro && !reduce ? { opacity: 1, x: 0, y: 0 } : undefined}
        transition={{ duration: motionTokens.duration.normal, ease: motionTokens.easing.smooth }}
      >
        <path fill={palette.primary} d={paths.frame} />
      </motion.g>

      <motion.g
        variants={coreVariants}
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        initial={intro && !reduce ? { opacity: 0, scale: 0.72 } : false}
        animate={intro && !reduce ? { opacity: 1, scale: 1 } : undefined}
        transition={{
          duration: motionTokens.duration.normal,
          delay: 0.08,
          ease: motionTokens.easing.smooth,
        }}
      >
        <path fill={palette.primary} d={paths.core} />
      </motion.g>

      <motion.g
        variants={cornerVariants}
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        initial={intro && !reduce ? { opacity: 0, x: -16, y: 16 } : false}
        animate={intro && !reduce ? { opacity: 1, x: 0, y: 0 } : undefined}
        transition={{
          duration: motionTokens.duration.aperture,
          delay: 0.14,
          ease: motionTokens.easing.smooth,
        }}
      >
        <path fill={palette.accent} d={paths.corner} />
      </motion.g>

      {!small && (
        <motion.path
          d="M 192 64 L 222 34 M 204 34 H 222 V 52"
          fill="none"
          stroke={palette.accent}
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          variants={vectorSignalVariants}
          aria-hidden="true"
        />
      )}
    </g>
  );
}

/**
 * Standalone interactive / animated 3B App Aperture emblem for hero accents,
 * showcase surfaces, or branded loading states (`mode="loader"`).
 */
export function AnimatedAperture({
  size = 56,
  onDark = false,
  mode = 'interactive',
  className = '',
  label = 'TE2SR App Aperture',
}: {
  size?: number;
  onDark?: boolean;
  mode?: 'interactive' | 'intro' | 'loader';
  className?: string;
  label?: string;
}) {
  const reduce = useReducedMotion();
  const isSmall = size <= 40;
  const paths = isSmall
    ? APERTURE_SPEC.symbol.small
    : onDark
      ? APERTURE_SPEC.symbol.reversed
      : APERTURE_SPEC.symbol.standard;
  const palette = onDark ? APERTURE_SPEC.palette.dark : APERTURE_SPEC.palette.light;

  if (mode === 'loader') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 256 256"
        className={className}
        role="status"
        aria-label={label}
      >
        <path fill={palette.primary} d={paths.frame} />
        <motion.g
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
          animate={reduce ? { opacity: 1 } : { scale: [1, 1.08, 1], opacity: [0.85, 1, 0.85] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <path fill={palette.primary} d={paths.core} />
        </motion.g>
        <motion.g
          animate={reduce ? { x: 0, y: 0 } : { x: [0, 10, 0], y: [0, -10, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: motionTokens.easing.smooth }}
        >
          <path fill={palette.accent} d={paths.corner} />
        </motion.g>
      </svg>
    );
  }

  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 256 256"
      className={className}
      role="img"
      aria-label={label}
      initial={reduce ? false : 'rest'}
      animate={reduce ? false : 'rest'}
      whileHover={reduce ? undefined : 'hover'}
      whileTap={reduce ? undefined : 'tap'}
    >
      <ApertureSymbolGroup onDark={onDark} small={isSmall} intro={mode === 'intro'} />
    </motion.svg>
  );
}
