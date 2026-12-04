'use client';

import React from 'react';
import { motion, useReducedMotion, useScroll, useSpring, type Variants } from 'framer-motion';
import { motionTokens } from '@/lib/motionTokens';
import { AnimatedAperture } from '@/components/brand/AnimatedAperture';

/**
 * GPU-composited scroll progress hairline anchored cleanly below the viewport top edge.
 */
export function ScrollProgressBar({ className = '' }: { className?: string }) {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  if (reduce) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className={`fixed top-0 left-0 right-0 h-[2.5px] bg-brand-600 z-toast pointer-events-none ${className}`}
    />
  );
}

const gridVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.045,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: motionTokens.duration.normal,
      ease: motionTokens.easing.smooth,
    },
  },
};

export function RevealGrid({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      variants={gridVariants}
      initial={reduce ? false : 'hidden'}
      whileInView="visible"
      viewport={motionTokens.viewport}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function RevealItem({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div variants={itemVariants} className={className}>
      {children}
    </motion.div>
  );
}

export function SectionFade({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={motionTokens.viewport}
      transition={{ duration: motionTokens.duration.normal, delay, ease: motionTokens.easing.smooth }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Branded 3B App Aperture loading state used for page-level & portal async transitions.
 */
export function ApertureLoadingBlock({
  label = 'Loading…',
  size = 44,
  className = '',
}: {
  label?: string;
  size?: number;
  className?: string;
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 text-center ${className}`}
      role="status"
      aria-live="polite"
    >
      <AnimatedAperture mode="loader" size={size} label={label} />
      {label && <p className="text-sm text-slate-600 font-semibold">{label}</p>}
    </div>
  );
}
