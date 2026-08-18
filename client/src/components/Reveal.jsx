import { motion, useReducedMotion } from 'framer-motion';

import { fadeUp } from '../lib/motion';

/**
 * Scroll-triggered entrance.
 *
 * Each Reveal observes itself, so grids stagger by passing an increasing
 * `delay` rather than by nesting inside a variant parent — a wrapper with
 * `display: contents` has no layout box and would never trigger the observer.
 *
 * When the user prefers reduced motion the content renders in place with no
 * transform: the rule is "no motion", not "no content".
 */
export function Reveal({ children, variants = fadeUp, delay = 0, className, as = 'div', ...rest }) {
  const reduce = useReducedMotion();

  if (reduce) {
    const Tag = as;
    return (
      <Tag className={className} {...rest}>
        {children}
      </Tag>
    );
  }

  const MotionTag = motion[as] ?? motion.div;

  return (
    <MotionTag
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      variants={variants}
      transition={{ delay }}
      {...rest}
    >
      {children}
    </MotionTag>
  );
}
