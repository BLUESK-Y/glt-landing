import { motion, useReducedMotion } from 'framer-motion';

import { useMagnetic } from '../lib/useMagnetic';

const VARIANTS = {
  primary:
    'bg-signal text-on-signal border-signal hover:bg-signal-bright hover:border-signal-bright font-bold [box-shadow:0_0_0_rgba(239,232,27,0)] hover:[box-shadow:0_0_12px_rgba(239,232,27,.4)]',
  outline: 'bg-transparent text-text border-line-bright hover:border-text hover:bg-panel',
  ghost: 'bg-transparent text-muted border-transparent hover:text-text hover:bg-hover',
};

const SIZES = {
  sm: 'h-10 px-4 text-[11px]',
  md: 'h-11 px-5 text-[12px]',
  lg: 'h-[52px] px-7 text-[13px]',
};

/**
 * The one interactive button in the system. Press feedback is scale-only so it
 * never nudges surrounding layout, and it is suppressed under reduced motion.
 * Labels are mono/uppercase/wide-tracked per the "label-caps" type role —
 * square corners throughout, no rounding on any button.
 *
 * `magnetic` adds a capped pointer-follow pull — reserve it for a page's one
 * or two highest-intent CTAs, not every button, or the effect stops reading
 * as intentional.
 */
export function Button({
  as = 'button',
  variant = 'outline',
  size = 'md',
  className = '',
  children,
  loading = false,
  disabled = false,
  magnetic = false,
  ...rest
}) {
  const reduce = useReducedMotion();
  const Tag = motion[as] ?? motion.button;
  const inactive = disabled || loading;
  const magnet = useMagnetic(14);

  const feedback =
    reduce || inactive ? {} : { whileHover: { scale: 1.02 }, whileTap: { scale: 0.97 } };
  const pull = magnetic && !inactive ? { ref: magnet.ref, style: magnet.style, ...magnet.handlers } : {};

  return (
    <Tag
      className={[
        'inline-flex items-center justify-center gap-2 border',
        'font-mono font-bold tracking-[0.1em] uppercase',
        'transition-[background-color,border-color,box-shadow] duration-200 cursor-pointer select-none',
        'disabled:cursor-not-allowed disabled:opacity-45',
        VARIANTS[variant],
        SIZES[size],
        className,
      ].join(' ')}
      disabled={as === 'button' ? inactive : undefined}
      aria-busy={loading || undefined}
      {...feedback}
      {...pull}
      {...rest}
    >
      {loading && (
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
      )}
      {children}
    </Tag>
  );
}
