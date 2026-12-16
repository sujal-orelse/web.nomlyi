import { motion, useReducedMotion } from 'motion/react';

export const BRAND_LOGO_SRC = `${import.meta.env.BASE_URL || '/'}assets/aistudio/nomlyi-logo-tagline-highlight_be37e792.png`;

export interface NomlyiLogoProps {
  variant?: 'color' | 'white' | 'ink';
  className?: string;
  animateOnMount?: boolean;
  animateOnView?: boolean;
  markOnly?: boolean;
}

export function NomlyiLogo({
  variant = 'color',
  className = 'h-12 w-auto',
  animateOnMount = true,
  animateOnView = false,
  markOnly = false,
}: NomlyiLogoProps) {
  const prefersReduced = useReducedMotion();

  const motionProps = prefersReduced
    ? {}
    : animateOnView
      ? {
          initial: { y: 8, opacity: 0 },
          whileInView: { y: 0, opacity: 1 },
          viewport: { once: true, amount: 0.35 },
          transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] as const },
        }
      : animateOnMount
        ? {
            initial: { opacity: 0, scale: 0.96 },
            animate: { opacity: 1, scale: 1 },
            transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] as const },
          }
        : {};

  const toneFilterClass =
    variant === 'white'
      ? 'brightness-0 invert drop-shadow-[0_1px_6px_rgba(0,0,0,0.28)]'
      : variant === 'ink'
        ? 'brightness-0 contrast-125'
        : '';

  if (markOnly) {
    return (
      <span
        className={`relative inline-flex items-center justify-center overflow-hidden select-none ${className}`}
      >
        <motion.img
          src={BRAND_LOGO_SRC}
          alt="nomlyi sunburst emblem"
          decoding="sync"
          draggable={false}
          referrerPolicy="no-referrer"
          className={`w-full h-full object-contain object-top scale-[1.74] origin-top ${toneFilterClass}`}
          {...motionProps}
        />
      </span>
    );
  }

  return (
    <motion.img
      src={BRAND_LOGO_SRC}
      alt="nomlyi — Intentional Living"
      decoding="sync"
      draggable={false}
      referrerPolicy="no-referrer"
      className={`object-contain select-none ${toneFilterClass} ${className}`}
      {...motionProps}
    />
  );
}
