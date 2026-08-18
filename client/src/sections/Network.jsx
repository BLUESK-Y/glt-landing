import { NetworkMap } from '../components/NetworkMap';
import { Reveal } from '../components/Reveal';
import { useHubs } from '../hooks/useHubs';

export function Network() {
  const { hubs, loading, error } = useHubs();

  return (
    <section id="network" className="border-t border-line-soft py-20 sm:py-24">
      <div className="wrap grid items-start gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        {/* The copy column is much taller, so the map tracks it rather than
            floating in the middle of a tall empty row. */}
        <Reveal className="lg:sticky lg:top-24">
          <NetworkMap hubs={hubs} loading={loading} />
          {error && (
            <p className="mt-3 text-[12.5px] text-flag">
              Could not load the network right now. {error}
            </p>
          )}
        </Reveal>

        <div>
          <Reveal>
            <p className="eyebrow">The network</p>
            <h2 className="mt-3 text-[clamp(1.75rem,3.6vw,2.75rem)] font-extrabold">
              Run your campaign on our{' '}
              <span className="text-signal">high-visibility retail advertising network</span>, built
              for FMCG brands.
            </h2>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
