import { animate, useInView, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from 'framer-motion';
import { useEffect, useMemo, useRef } from 'react';

const NUMERIC = /^(\D*)(\d+)(\D*)$/;

/**
 * Counts a leading integer up from 0 when it scrolls into view, keeping any
 * non-digit prefix/suffix intact — "50" counts, "Weekly" just renders as-is.
 *
 * Writes to the DOM directly via a ref instead of React state: driving this
 * from `setState` would re-render the component on every animation frame,
 * which recreates `match` as a new array each time and — since that array
 * was in the effect's dependency list — restarted the whole animation from
 * zero on every frame, so it never actually finished counting.
 */
export function CountUp({ value, duration = 1.1 }) {
  const match = useMemo(() => String(value).match(NUMERIC), [value]);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();

  const count = useMotionValue(0);
  const text = useTransform(count, (v) => `${match?.[1] ?? ''}${Math.round(v)}${match?.[3] ?? ''}`);

  useMotionValueEvent(text, 'change', (latest) => {
    if (ref.current) ref.current.textContent = latest;
  });

  useEffect(() => {
    if (!match) return undefined;
    const target = Number(match[2]);

    if (!inView || reduce) {
      count.set(target);
      return undefined;
    }

    const controls = animate(count, target, { duration, ease: [0.16, 1, 0.3, 1] });
    return () => controls.stop();
  }, [match, inView, reduce, duration, count]);

  if (!match) return <span ref={ref}>{value}</span>;
  return (
    <span ref={ref}>
      {match[1]}0{match[3]}
    </span>
  );
}
