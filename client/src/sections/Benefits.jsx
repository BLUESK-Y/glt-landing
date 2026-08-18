import { BarChart, Eye, Target, TrendingUp } from '../components/Icons';
import { Reveal } from '../components/Reveal';
import { TiltCard } from '../components/TiltCard';
import { fadeUp, scaleIn } from '../lib/motion';

const BENEFITS = [
  { icon: Eye, label: 'Guaranteed visibility' },
  { icon: Target, label: 'Targeted advertising' },
  { icon: TrendingUp, label: 'Better ROI' },
  { icon: BarChart, label: 'Tracking and reports through the Client Dashboard' },
];

export function Benefits() {
  return (
    <section id="hub" className="border-t border-line-soft py-20 sm:py-24">
      <div className="wrap">
        <Reveal className="mb-10 text-center sm:mb-12">
          <p className="eyebrow">Why the hub works</p>
          <h2 className="mt-3 inline-block border-b-4 border-signal pb-2 text-[clamp(1.75rem,3.6vw,2.75rem)] font-extrabold">
            All the presence. None of the cost.
          </h2>
        </Reveal>

        <Reveal
          variants={scaleIn}
          className="relative h-[380px] overflow-hidden border border-line-soft sm:h-[500px]"
        >
          <img
            src="/assets/counter-wide.webp"
            width={869}
            height={652}
            alt="Shoppers queueing at a supermarket billing counter with a GLT dual-A3 backlit hub mounted on the wall above the till."
            className="h-full w-full object-cover opacity-80"
            loading="lazy"
          />
        </Reveal>

        <div className="grid grid-cols-2 gap-x-6 gap-y-8 border-t border-b border-line-soft py-10 sm:grid-cols-4">
          {BENEFITS.map(({ icon: Icon, label }, i) => (
            <Reveal key={label} variants={fadeUp} delay={i * 0.05}>
              <TiltCard className="flex h-full flex-col items-start gap-2">
                <Icon width={24} height={24} className="text-signal" />
                <span className="font-mono text-[11px] font-bold tracking-[0.1em] text-text uppercase">
                  {label}
                </span>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
