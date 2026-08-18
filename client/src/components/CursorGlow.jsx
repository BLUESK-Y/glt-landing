import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { useEffect, useRef } from 'react';

/**
 * A soft signal-coloured glow that trails the pointer within its parent.
 * Parent must be `position: relative`. Skipped entirely under reduced motion
 * and on touch-only devices, where there is no pointer to follow.
 */
export function CursorGlow() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const spring = { stiffness: 60, damping: 20, mass: 0.6 };
  const x = useSpring(useMotionValue(0), spring);
  const y = useSpring(useMotionValue(0), spring);

  useEffect(() => {
    if (reduce || !window.matchMedia('(pointer: fine)').matches) return undefined;
    const parent = ref.current?.parentElement;
    if (!parent) return undefined;

    const onMove = (e) => {
      const rect = parent.getBoundingClientRect();
      x.set(e.clientX - rect.left);
      y.set(e.clientY - rect.top);
    };
    parent.addEventListener('pointermove', onMove);
    return () => parent.removeEventListener('pointermove', onMove);
  }, [reduce, x, y]);

  if (reduce || (typeof window !== 'undefined' && !window.matchMedia('(pointer: fine)').matches)) {
    return null;
  }

  return (
    <motion.div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0 h-[420px] w-[420px] rounded-full bg-signal/[.07] blur-[90px]"
      style={{ x, y, translateX: '-50%', translateY: '-50%' }}
    />
  );
}
