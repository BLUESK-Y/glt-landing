import { motion, useReducedMotion } from 'framer-motion';

import { EASE } from '../lib/motion';

/**
 * Signal-coloured heading span with a solid underline that draws in once, on
 * scroll into view. A flat 4px rule sitting directly under the text, matching
 * the brand's "border-bottom accent" mark rather than a soft translucent
 * line — purely decorative, the text itself is plain and always present.
 */
export function Highlight({ children, delay = 0 }) {
  const reduce = useReducedMotion();

  return (
    <span className="relative inline-block pb-1 text-signal">
      {children}
      <motion.span
        aria-hidden="true"
        className="absolute right-0 bottom-0 left-0 h-1 origin-left bg-signal"
        initial={reduce ? { scaleX: 1 } : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.8 }}
        transition={reduce ? { duration: 0 } : { duration: 0.6, ease: EASE, delay: delay + 0.2 }}
      />
    </span>
  );
}
