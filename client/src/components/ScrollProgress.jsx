import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';

/** Thin signal-yellow bar tracking read progress. Skipped under reduced motion. */
export function ScrollProgress() {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 40, mass: 0.3 });

  if (reduce) return null;

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed top-0 right-0 left-0 z-[60] h-[2px] origin-left bg-signal"
      aria-hidden="true"
    />
  );
}
