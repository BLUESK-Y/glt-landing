import { Button } from '../components/Button';
import { Highlight } from '../components/Highlight';
import { ArrowRight, Store } from '../components/Icons';
import { Reveal } from '../components/Reveal';
import { TiltCard } from '../components/TiltCard';
import { useCampaign } from '../context/CampaignContext';
import { fadeUp, scaleIn } from '../lib/motion';

const TERMS = [
  { value: '₹4,500', title: 'Refundable deposit', body: 'Returned in full if you leave the network.' },
  { value: '50 / 50', title: 'Revenue split', body: 'Paid per campaign, not once a year.' },
  { value: '₹0', title: 'Running cost', body: 'We print, install, swap and audit.' },
];

export function JoinNetwork() {
  const { openStore } = useCampaign();

  return (
    <section id="stores" className="border-t border-line-soft py-20 sm:py-24">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
        <Reveal variants={scaleIn} className="order-2 lg:order-1">
          <div className="group overflow-hidden border border-line-soft bg-panel">
            <div className="overflow-hidden">
              <img
                src="/assets/workshop.webp"
                width={1200}
                height={676}
                alt="A GLT hub being assembled by hand at the Trivandrum workshop bench, with backlit panels and wiring laid out."
                className="aspect-[16/10] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                loading="lazy"
              />
            </div>
            <div className="border-t border-line-soft p-5">
              <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-signal uppercase">
                Built in Trivandrum
              </p>
              <p className="mt-2 text-[13.5px] text-muted">
                We install at our cost. You do nothing after the wall goes up.
              </p>
            </div>
          </div>
        </Reveal>

        <div className="order-1 lg:order-2">
          <Reveal>
            <p className="eyebrow">For store owners</p>
            <h2 className="mt-3 text-[clamp(1.75rem,3.6vw,2.75rem)] font-extrabold">
              <Highlight>Earn</Highlight> from your counter wall.
            </h2>
            <p className="mt-5 max-w-[44ch] text-muted">
              We install a hub at our cost. Brands book the panels — you take half.
            </p>
          </Reveal>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {TERMS.map((term, i) => (
              <Reveal key={term.title} variants={fadeUp} delay={i * 0.07}>
                <TiltCard className="h-full border border-line-soft bg-panel p-5">
                  <p className="font-mono text-[22px] font-bold tracking-[-0.03em] text-signal">
                    {term.value}
                  </p>
                  <p className="mt-1.5 font-display text-[14px] font-bold">{term.title}</p>
                  <p className="mt-1 text-[12.5px] text-muted">{term.body}</p>
                </TiltCard>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-8" delay={0.1}>
            <Button variant="primary" size="lg" onClick={openStore}>
              <Store />
              Add my store
              <ArrowRight />
            </Button>
            <p className="mt-3 text-[12.5px] text-dim">
              Refundable deposit. No installation or maintenance charge.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
