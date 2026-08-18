import { motion, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

import { springSoft } from '../lib/motion';
import { ArrowLeft, ArrowRight } from './Icons';

const AUTOPLAY_MS = 5200;
const SWIPE_THRESHOLD = 60;

/**
 * Single-slide carousel. Drag, arrows, dots and arrow keys all drive the same
 * index. Autoplay pauses on hover, focus and drag, and never starts at all when
 * the user prefers reduced motion.
 */
export function Carousel({ slides, className = '' }) {
  const [index, setIndex] = useState(0);
  const [width, setWidth] = useState(0);
  const [paused, setPaused] = useState(false);
  const viewportRef = useRef(null);
  const reduce = useReducedMotion();

  const count = slides.length;
  const go = useCallback((next) => setIndex(((next % count) + count) % count), [count]);

  // Track slide width in pixels so drag and animation share one unit.
  useLayoutEffect(() => {
    const el = viewportRef.current;
    if (!el) return undefined;

    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(el);
    setWidth(el.getBoundingClientRect().width);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reduce || paused || count < 2) return undefined;
    const timer = setInterval(() => go(index + 1), AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, [reduce, paused, count, index, go]);

  return (
    <div
      className={className}
      role="region"
      aria-roledescription="carousel"
      aria-label="Supermarkets with a GLT hub installed"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(index + 1);
        if (e.key === 'ArrowLeft') go(index - 1);
      }}
    >
      <div ref={viewportRef} className="relative overflow-hidden border border-line-soft bg-panel">
        <motion.div
          className="flex"
          animate={{ x: -index * width }}
          transition={reduce ? { duration: 0 } : springSoft}
          drag={count > 1 ? 'x' : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.16}
          onDragStart={() => setPaused(true)}
          onDragEnd={(_, info) => {
            setPaused(false);
            if (info.offset.x < -SWIPE_THRESHOLD) go(index + 1);
            else if (info.offset.x > SWIPE_THRESHOLD) go(index - 1);
          }}
        >
          {slides.map((slide, i) => (
            <div
              key={slide.id}
              className="w-full shrink-0"
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}: ${slide.title}`}
              aria-hidden={i !== index}
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-well sm:aspect-[16/9]">
                {/* Key restarts the zoom each time a slide becomes active — a slow
                    Ken Burns drift while it's on screen, held on the others. */}
                <motion.img
                  key={`${slide.id}-${i === index}`}
                  src={slide.src}
                  alt={slide.alt}
                  width={slide.width}
                  height={slide.height}
                  className="h-full w-full object-cover select-none"
                  draggable={false}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  initial={false}
                  animate={i === index && !reduce ? { scale: 1.07 } : { scale: 1 }}
                  transition={{ duration: AUTOPLAY_MS / 1000 + 1.5, ease: 'linear' }}
                />
              </div>
            </div>
          ))}
        </motion.div>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button
          type="button"
          onClick={() => go(index - 1)}
          aria-label="Previous site"
          className="grid h-11 w-11 cursor-pointer place-items-center border border-line bg-panel-2 text-muted transition-colors duration-200 hover:border-line-bright hover:text-text"
        >
          <ArrowLeft />
        </button>
        <button
          type="button"
          onClick={() => go(index + 1)}
          aria-label="Next site"
          className="grid h-11 w-11 cursor-pointer place-items-center border border-line bg-panel-2 text-muted transition-colors duration-200 hover:border-line-bright hover:text-text"
        >
          <ArrowRight />
        </button>

        <div className="ml-auto flex items-center gap-2">
          {slides.map((slide, i) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => go(i)}
              aria-label={`Go to ${slide.title}`}
              aria-current={i === index}
              // Small dot, full-size hit area.
              className="grid h-11 w-6 cursor-pointer place-items-center"
            >
              <span
                className={[
                  'block h-1.5 rounded-full transition-all duration-300',
                  i === index ? 'w-6 bg-signal' : 'w-1.5 bg-line hover:bg-dim',
                ].join(' ')}
              />
            </button>
          ))}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        Slide {index + 1} of {count}: {slides[index]?.title}
      </p>
    </div>
  );
}
