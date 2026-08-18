import { Button } from '../components/Button';
import { ArrowRight } from '../components/Icons';
import { Reveal } from '../components/Reveal';
import { useCampaign } from '../context/CampaignContext';

export function Footer() {
  const { openCampaign } = useCampaign();

  return (
    <>
      <section className="rake relative overflow-hidden border-t border-line-soft py-20 text-center sm:py-24">
        <Reveal className="wrap relative">
          <p className="eyebrow">Trivandrum now · Kerala 2027</p>
          <h2 className="mx-auto mt-4 max-w-[18ch] text-[clamp(1.85rem,4vw,3rem)] font-extrabold">
            Book the counter first.
          </h2>
          <div className="mt-9 flex justify-center">
            <Button variant="primary" size="lg" magnetic onClick={openCampaign}>
              Run a campaign
              <ArrowRight />
            </Button>
          </div>
        </Reveal>
      </section>

      <footer className="border-t border-line-soft py-14">
        <div className="wrap">
          <div className="grid gap-9 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
            <div>
              <p className="font-display text-[21px] font-black tracking-[-0.03em]">
                GL<span className="text-signal">T</span>
              </p>
              <p className="mt-3 max-w-[34ch] text-[13.5px] text-muted">
                Hyper-localised retail ad infrastructure.
              </p>
            </div>

            <nav aria-label="Footer">
              <p className="mb-3 font-mono text-[10px] font-bold tracking-[0.16em] text-dim uppercase">
                Product
              </p>
              {[
                ['#network', 'Network'],
                ['#hub', 'The hub'],
                ['#live', 'Live sites'],
                ['#stores', 'For stores'],
              ].map(([href, label]) => (
                <a
                  key={href}
                  href={href}
                  className="mb-2 block text-[13.5px] text-muted transition-colors duration-200 hover:text-text"
                >
                  {label}
                </a>
              ))}
            </nav>

            <div>
              <p className="mb-3 font-mono text-[10px] font-bold tracking-[0.16em] text-dim uppercase">
                Contact
              </p>
              <a
                href="mailto:groundlinktechnology@gmail.com"
                className="mb-2 block text-[13.5px] text-muted transition-colors duration-200 hover:text-text"
              >
                groundlinktechnology@gmail.com
              </a>
              <a
                href="tel:+918714010429"
                className="mb-2 block text-[13.5px] text-muted transition-colors duration-200 hover:text-text"
              >
                +91 87140 10429
              </a>
              <address className="text-[13.5px] text-muted not-italic">
                Trivandrum, Kerala 695013
              </address>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap gap-x-5 gap-y-2 border-t border-line-soft pt-6 font-mono text-[10.5px] tracking-[0.06em] text-dim">
            <span>MSME UDYAM-KL-12-0139682</span>
            <span>© 2026 GROUND LINK TECHNOLOGY</span>
          </div>
        </div>
      </footer>
    </>
  );
}
