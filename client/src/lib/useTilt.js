import { useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { useRef } from 'react';

const TILT_SPRING = { stiffness: 260, damping: 22, mass: 0.6 };

/**
 * Subtle 3D tilt that tracks the pointer within an element, for cards that
 * want a bit of presence on hover. Capped at `max` degrees and switched off
 * under reduced motion.
 */
export function useTilt(max = 6) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const rotateX = useSpring(useMotionValue(0), TILT_SPRING);
  const rotateY = useSpring(useMotionValue(0), TILT_SPRING);

  if (reduce) {
    return { ref, style: {}, handlers: {} };
  }

  const handlers = {
    onPointerMove: (e) => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width - 0.5;
      const relY = (e.clientY - rect.top) / rect.height - 0.5;
      rotateY.set(relX * max * 2);
      rotateX.set(relY * -max * 2);
    },
    onPointerLeave: () => {
      rotateX.set(0);
      rotateY.set(0);
    },
  };

  return { ref, style: { rotateX, rotateY, transformPerspective: 700 }, handlers };
}
