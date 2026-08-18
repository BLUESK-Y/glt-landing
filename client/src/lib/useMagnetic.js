import { useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { useRef } from 'react';

import { springSnappy } from './motion';

/**
 * Pointer-follow "magnetic" pull, capped so the element never travels more
 * than `strength` px from its resting position. Disabled outright under
 * reduced motion — this is a decorative flourish, not information.
 */
export function useMagnetic(strength = 14) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const x = useSpring(useMotionValue(0), springSnappy);
  const y = useSpring(useMotionValue(0), springSnappy);

  if (reduce) {
    return { ref, style: {}, handlers: {} };
  }

  const handlers = {
    onPointerMove: (e) => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const relX = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
      const relY = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);
      x.set(relX * strength);
      y.set(relY * strength);
    },
    onPointerLeave: () => {
      x.set(0);
      y.set(0);
    },
  };

  return { ref, style: { x, y }, handlers };
}
