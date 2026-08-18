/**
 * Shared Framer Motion variants.
 *
 * Timings follow the ui-ux-pro-max "Modern Dark Cinema" system at its Complex
 * motion tier: expo-out easing, 300-550ms entrances, staggered reveals, exits
 * faster than entrances. Every consumer pairs these with `useReducedMotion`.
 */

export const EASE = [0.16, 1, 0.3, 1];

export const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
};

export const scaleIn = {
  hidden: { opacity: 0, scale: 0.94, y: 16 },
  show: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
};

/** Parent wrapper — children animate in sequence. */
export const stagger = (each = 0.06, delayChildren = 0) => ({
  hidden: {},
  show: { transition: { staggerChildren: each, delayChildren } },
});

export const springSoft = { type: 'spring', stiffness: 90, damping: 20, mass: 0.9 };
export const springSnappy = { type: 'spring', stiffness: 340, damping: 28, mass: 0.7 };
