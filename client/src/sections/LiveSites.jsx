import { Button } from '../components/Button';
import { Carousel } from '../components/Carousel';
import { ArrowRight } from '../components/Icons';
import { Reveal } from '../components/Reveal';
import { useCampaign } from '../context/CampaignContext';

/**
 * Only genuinely photographed installs are named here. The counter slide is
 * the product visual, so no store is shown under another store's name.
 * `title` isn't shown on the slide itself — it's the accessible name read
 * out by the carousel's aria-labels and live region.
 */
const SLIDES = [
  {
    id: 'welgate',
    src: '/assets/store-welgate.webp',
    width: 1120,
    height: 840,
    alt: 'A GLT hub mounted on the wood-panelled wall of Welgate supermarket in Kuravankonam, running two lit posters.',
    title: 'Welgate, Kuravankonam',
  },
  {
    id: 'spring',
    src: '/assets/store-spring.webp',
    width: 1200,
    height: 675,
    alt: 'A GLT hub lit up on a concrete wall inside Spring supermarket, Nanthancode, showing two fresh-produce posters.',
    title: 'Spring, Nanthancode',
  },
  {
    id: 'gg',
    src: '/assets/store-gg.webp',
    width: 840,
    height: 1120,
    alt: 'A GLT hub installed at GG supermarket, Vattiyoorkavu, running a sandwich poster and a pistachio cake poster.',
    title: 'GG, Vattiyoorkavu',
  },
  {
    id: 'counter',
    src: '/assets/hub-counter.webp',
    width: 1014,
    height: 761,
    alt: 'A GLT dual-A3 hub mounted above a supermarket billing counter, running two brand posters while shoppers queue.',
    title: 'Placement, every time',
  },
];

export function LiveSites() {
  const { openCampaign } = useCampaign();

  return (
    <section id="live" className="border-t border-line-soft py-20 sm:py-24">
      <div className="wrap">
        <Reveal className="max-w-2xl">
          <p className="eyebrow">Already on the wall</p>
        </Reveal>

        <Reveal className="mt-10">
          <Carousel slides={SLIDES} />
        </Reveal>

        <Reveal className="mt-12 flex flex-wrap items-center justify-center gap-4" delay={0.05}>
          <Button variant="primary" size="lg" magnetic onClick={openCampaign}>
            Run a campaign
            <ArrowRight />
          </Button>
          <p className="text-[13px] text-dim">Minimum 5 hubs, 15-day cycle.</p>
        </Reveal>
      </div>
    </section>
  );
}
