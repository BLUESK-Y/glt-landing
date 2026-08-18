import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';

import { Button } from '../components/Button';
import { CursorGlow } from '../components/CursorGlow';
import { ArrowRight } from '../components/Icons';
import { KineticHeading } from '../components/KineticHeading';
import { useCampaign } from '../context/CampaignContext';
import { EASE, fadeUp, stagger } from '../lib/motion';

export function Hero() {
  const { openCampaign } = useCampaign();
  const reduce = useReducedMotion();
  const sectionRef = useRef(null);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] });
  const parallaxY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 60]);
  const parallaxOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0.4]);

  return (
    <section
      ref={sectionRef}
      id="top"
      className="grid-bg relative flex min-h-[90vh] items-center overflow-hidden pt-28 pb-16"
    >
      <CursorGlow />
      {/* Vignette: fades the grid back into the ground at top and bottom. */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink/60 via-transparent to-ink"
        aria-hidden="true"
      />

      <div className="wrap relative z-10 grid grid-cols-1 items-center gap-x-10 gap-y-14 lg:grid-cols-12">
        {/* Copy */}
        <motion.div
          initial="hidden"
          animate="show"
          variants={stagger(0.09)}
          className="flex flex-col items-start lg:col-span-6"
        >
          <KineticHeading
            text={'Ground Link\nTechnology'}
            as="h1"
            className="text-[clamp(2.25rem,5.6vw,4.25rem)] leading-[0.98] font-black text-text uppercase"
          />

          <motion.p
            variants={fadeUp}
            className="mt-6 max-w-md border-l-2 border-signal py-1 pl-4 text-base font-medium text-signal uppercase sm:text-lg"
          >
            Hyper Localised Retail Ad Network
          </motion.p>

          <motion.div variants={fadeUp} className="mt-8 flex flex-wrap items-center gap-3">
            <Button variant="primary" size="lg" magnetic onClick={openCampaign}>
              Run a campaign
              <ArrowRight />
            </Button>
          </motion.div>
        </motion.div>

        {/*
         * Two motion layers on purpose: a scroll-bound value in `style` and an
         * `initial`/`animate` target for the same property fight for control
         * of it, so the load-in entrance (outer) and the scroll parallax
         * (inner) each own their own element instead of sharing one.
         */}
        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 0.94, y: 28 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.25 }}
          className="relative lg:col-span-6"
        >
          <motion.div style={{ y: parallaxY, opacity: parallaxOpacity }} className="relative">
            <div
              className="pointer-events-none absolute inset-x-8 top-8 bottom-8 rounded-[50%] bg-signal/18 blur-[70px]"
              aria-hidden="true"
            />
            {/*
             * Explicit height at every breakpoint, not h-auto + min-h: the img
             * below needs h-full to resolve against a definite parent height
             * for object-cover to crop correctly, and height:auto doesn't
             * give it one in normal block flow.
             */}
            <div className="relative h-[380px] border border-line-soft bg-well p-2 lg:h-[500px]">
              <motion.img
                src="/assets/hub-product.webp"
                width={1014}
                height={761}
                alt="The GLT dual-A3 backlit ad hub, showing two brand posters lit side by side behind a single glass front."
                className="h-full w-full object-cover"
                animate={reduce ? {} : { y: [0, -10, 0] }}
                transition={{ duration: 7, ease: 'easeInOut', repeat: Infinity }}
                fetchPriority="high"
              />
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
