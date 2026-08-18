import { motion, useReducedMotion } from 'framer-motion';

import { EASE } from '../lib/motion';

const word = {
  hidden: { opacity: 0, y: '100%' },
  show: { opacity: 1, y: '0%', transition: { duration: 0.65, ease: EASE } },
};

const container = (stagger) => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren: 0.05 } },
});

/**
 * Word-by-word entrance for a headline. Real text stays in the DOM as normal
 * words separated by spaces — screen readers get the sentence exactly as
 * written, the animation is purely a visual overlay of that same text.
 *
 * `text` may contain `\n` to force a line break (e.g. a two-line headline
 * that shouldn't rely on the viewport wrapping it) — each line gets its own
 * row of word-reveal spans.
 */
export function KineticHeading({ text, as: Tag = 'h1', className, stagger = 0.05 }) {
  const reduce = useReducedMotion();
  const lines = text.split('\n');

  if (reduce) {
    return (
      <Tag className={className}>
        {lines.map((line, i) => (
          <span key={i} className="block">
            {line}
          </span>
        ))}
      </Tag>
    );
  }

  return (
    <motion.div initial="hidden" animate="show" variants={container(stagger)}>
      <Tag className={className}>
        {lines.map((line, li) => (
          <span key={li} className="block">
            {line.split(' ').map((w, i, arr) => (
              // The space is a sibling *outside* the overflow-hidden mask —
              // a trailing space as the last character inside an inline-block
              // gets visually collapsed by the browser even though it
              // survives in the DOM, which silently ate the word gaps.
              <span key={i}>
                <span className="inline-block overflow-hidden pb-[0.06em] align-bottom">
                  <motion.span variants={word} className="inline-block">
                    {w}
                  </motion.span>
                </span>
                {i < arr.length - 1 ? ' ' : ''}
              </span>
            ))}
          </span>
        ))}
      </Tag>
    </motion.div>
  );
}
