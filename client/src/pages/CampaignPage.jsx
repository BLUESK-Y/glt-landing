import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { Button } from '../components/Button';
import { Input, OptionGroup, Select } from '../components/Field';
import { ArrowLeft, ArrowRight, Check } from '../components/Icons';
import { Navbar } from '../components/Navbar';
import { Reveal } from '../components/Reveal';
import { usePricingConfig, useQuote } from '../hooks/usePricing';
import { submitLead } from '../lib/api';
import { inr } from '../lib/format';

const emptyForm = { name: '', brand: '', email: '', phone: '', preferredStart: '' };

// The network is Category B supermarkets only for now — not a user choice,
// so there's nothing to pick here (see RATE_CARD.storeMix on the server).
const STORE_MIX = 'catB';

function SectionLabel({ index, children }) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <span className="grid h-7 w-7 shrink-0 place-items-center bg-signal font-mono text-[12px] font-bold text-on-signal">
        {index}
      </span>
      <h2 className="font-display text-[19px] font-bold">{children}</h2>
    </div>
  );
}

function PricePanel({ quote, pending, place }) {
  if (!quote) {
    return (
      <div className="border border-line-soft bg-well p-5">
        <p className="animate-pulse font-mono text-[11px] tracking-[0.16em] text-dim uppercase">
          Calculating…
        </p>
      </div>
    );
  }

  return (
    <div
      className="border border-line p-5"
      style={{
        background: 'linear-gradient(160deg, rgba(239,232,27,.07), transparent 60%), #0C0C10',
      }}
      aria-live="polite"
      aria-busy={pending}
    >
      <p className="eyebrow">Estimated campaign cost</p>
      <p
        className={`mt-1.5 font-mono text-[clamp(1.9rem,7vw,2.5rem)] font-bold tracking-[-0.04em] transition-opacity duration-200 ${
          pending ? 'opacity-50' : 'opacity-100'
        }`}
      >
        {inr(quote.total)}
      </p>
      <p className="text-[12.5px] text-muted">
        {quote.hubs} hubs · {quote.panels} panels · {quote.days} days · {inr(quote.ratePerDay)}/day ·{' '}
        {place}
      </p>

      <dl className="mt-4 space-y-0">
        {[
          [`${quote.advancePct}% advance to confirm`, inr(quote.advance)],
          ['Balance on install proof', inr(quote.balance)],
          ['One-time install & printing', inr(quote.installFee)],
          ['Milestone reports', `${quote.reports} per cycle`],
        ].map(([label, value], i) => (
          <div
            key={label}
            className={`flex items-baseline justify-between gap-4 py-2.5 ${
              i > 0 ? 'border-t border-line-soft' : ''
            }`}
          >
            <dt className="text-[13px] text-muted">{label}</dt>
            <dd className="font-mono text-[12.5px] text-text">{value}</dd>
          </div>
        ))}
      </dl>

      <ul className="mt-4 space-y-1.5 border-t border-line-soft pt-4">
        {quote.includes.map((item) => (
          <li key={item} className="flex gap-2 text-[12.5px] text-muted">
            <Check width={14} height={14} className="mt-0.5 shrink-0 text-verify" />
            {item}
          </li>
        ))}
      </ul>

      <p className="mt-4 text-[11.5px] text-dim">Indicative. {quote.gstNote}</p>
    </div>
  );
}

export function CampaignPage() {
  const navigate = useNavigate();
  const [state, setState] = useState('Kerala');
  // "state" books every live city across the state; "city" pins the
  // campaign to one or more chosen cities. State-wide is the default — city
  // is the narrower option.
  const [scope, setScope] = useState('state');
  const [selectedCities, setSelectedCities] = useState(['Thiruvananthapuram']);
  const [hubs, setHubs] = useState(25);
  const [duration, setDuration] = useState('first15');
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const { config, error: configError } = usePricingConfig(true);
  const { quote, pending } = useQuote({ hubs, duration, storeMix: STORE_MIX }, true);

  const regions = config?.regions ?? [];
  const rateCard = config?.rateCard;

  const cities = useMemo(
    () => regions.find((r) => r.state === state)?.cities ?? [],
    [regions, state],
  );

  const liveCities = useMemo(() => cities.filter((c) => c.status === 'live'), [cities]);
  const stateHubs = useMemo(
    () => liveCities.reduce((sum, c) => sum + c.availableHubs, 0),
    [liveCities],
  );
  const stateIsLive = liveCities.length > 0;

  const selectedCityObjs = useMemo(
    () => cities.filter((c) => selectedCities.includes(c.city)),
    [cities, selectedCities],
  );
  const cityHubs = useMemo(
    () =>
      selectedCityObjs
        .filter((c) => c.status === 'live')
        .reduce((sum, c) => sum + c.availableHubs, 0),
    [selectedCityObjs],
  );

  const maxHubs = (scope === 'city' ? cityHubs : stateHubs) || 50;
  const minHubs = rateCard?.minHubs ?? 5;
  const place =
    scope === 'city'
      ? `${selectedCities.length <= 2 ? selectedCities.join(' & ') : `${selectedCities.length} cities`}, ${state}`
      : `${state} (statewide)`;

  // Keep the selected cities valid whenever the state changes — fall back to
  // the first city in the new state if none of the old picks still apply.
  useEffect(() => {
    if (!cities.length) return;
    setSelectedCities((prev) => {
      const valid = prev.filter((name) => cities.some((c) => c.city === name));
      return valid.length ? valid : [cities[0].city];
    });
  }, [cities]);

  const toggleCity = (cityName) => {
    setSelectedCities((prev) => {
      if (prev.includes(cityName)) {
        // Keep at least one city selected — an empty set has nothing to book.
        return prev.length > 1 ? prev.filter((c) => c !== cityName) : prev;
      }
      return [...prev, cityName];
    });
  };

  // Never let a stale slider value exceed what the chosen city can supply.
  useEffect(() => {
    setHubs((current) => Math.min(Math.max(current, minHubs), maxHubs));
  }, [maxHubs, minHubs]);

  const update = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});

    try {
      const response = await submitLead({
        ...form,
        preferredStart: form.preferredStart || undefined,
        state,
        scope,
        cities: scope === 'city' ? selectedCities : [],
        hubs,
        duration,
        storeMix: STORE_MIX,
      });
      setResult(response);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrors(Object.keys(err.fields ?? {}).length ? err.fields : { _: err.message });
      const firstField = Object.keys(err.fields ?? {})[0];
      if (firstField) {
        document.querySelector(`[name="${firstField}"]`)?.focus();
      }
    } finally {
      setSubmitting(false);
    }
  }

  function planAnother() {
    setResult(null);
    setForm(emptyForm);
    setErrors({});
  }

  return (
    <>
      <Navbar />

      <main id="main" className="wrap py-14 sm:py-20">
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-[0.1em] text-muted uppercase transition-colors duration-200 hover:text-text"
        >
          <ArrowLeft width={14} height={14} />
          Back to home
        </Link>

        {result ? (
          <Reveal className="mx-auto max-w-lg py-10 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-verify/12 text-verify ring-1 ring-verify/40">
              <Check width={28} height={28} />
            </span>
            <h1 className="mt-6 font-display text-[clamp(1.5rem,3vw,2rem)] font-extrabold">
              Enquiry received.
            </h1>
            <p className="mt-3 text-[15px] text-text">{result.message}</p>
            {result.quote && (
              <p className="mt-2 font-mono text-[13px] text-muted">
                {result.quote.hubs} hubs · {result.quote.days} days · {inr(result.quote.total)} + GST
              </p>
            )}
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button variant="primary" size="lg" onClick={() => navigate('/')}>
                Back to home
              </Button>
              <Button variant="outline" size="lg" onClick={planAnother}>
                Plan another campaign
              </Button>
            </div>
          </Reveal>
        ) : (
          <>
            <Reveal className="max-w-2xl">
              <p className="eyebrow">Campaign estimator</p>
              <h1 className="mt-3 text-[clamp(1.9rem,4.4vw,3rem)] font-extrabold">
                Plan your campaign.{' '}
                <span className="text-signal">Know the cost before you book.</span>
              </h1>
              <p className="mt-4 max-w-[52ch] text-muted">
                Pick your coverage, size the campaign, and see the exact cost — advance, balance
                and install fee — before you send anything through.
              </p>
            </Reveal>

            {configError && (
              <p role="alert" className="mt-6 text-[13px] text-flag">
                Could not load pricing. {configError}
              </p>
            )}

            <div className="mt-12 lg:grid lg:grid-cols-[1fr_380px] lg:items-start lg:gap-10">
              <div className="lg:col-start-1 space-y-12">
                <Reveal as="section">
                  <SectionLabel index={1}>Coverage</SectionLabel>
                  <div className="space-y-4">
                    <Select label="State" value={state} onChange={(e) => setState(e.target.value)} required>
                      {regions.map((region) => (
                        <option key={region.state} value={region.state}>
                          {region.state}
                        </option>
                      ))}
                    </Select>

                    <OptionGroup
                      name="scope"
                      label="Coverage"
                      value={scope}
                      onChange={setScope}
                      options={[
                        {
                          id: 'state',
                          label: 'Whole state',
                          meta: stateIsLive ? `${stateHubs} hubs live` : 'Waitlist',
                        },
                        {
                          id: 'city',
                          label: 'Specific city',
                          meta: `${cities.length} ${cities.length === 1 ? 'city' : 'cities'}`,
                        },
                      ]}
                    />

                    {scope === 'city' && (
                      <OptionGroup
                        name="cities"
                        label="Cities"
                        multiple
                        value={selectedCities}
                        onChange={toggleCity}
                        options={cities.map((c) => ({
                          id: c.city,
                          label: c.city,
                          meta: c.status === 'live' ? `${c.availableHubs} hubs live` : 'Waitlist',
                        }))}
                      />
                    )}
                  </div>
                </Reveal>

                {rateCard && (
                  <Reveal as="section">
                    <SectionLabel index={2}>Campaign settings</SectionLabel>
                    <div className="space-y-6">
                      <div>
                        <div className="mb-3 flex items-baseline justify-between">
                          <span className="font-mono text-[10px] font-bold tracking-[0.14em] text-muted uppercase">
                            Number of hubs
                          </span>
                          <span className="font-mono text-[19px] font-bold">{hubs}</span>
                        </div>
                        <input
                          type="range"
                          min={minHubs}
                          max={maxHubs}
                          step={rateCard.hubStep}
                          value={hubs}
                          onChange={(e) => setHubs(Number(e.target.value))}
                          aria-label="Number of hubs"
                          className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-line outline-none [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[3px] [&::-moz-range-thumb]:border-well [&::-moz-range-thumb]:bg-signal [&::-webkit-slider-thumb]:h-[22px] [&::-webkit-slider-thumb]:w-[22px] [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[3px] [&::-webkit-slider-thumb]:border-well [&::-webkit-slider-thumb]:bg-signal"
                        />
                        <p className="mt-2 font-mono text-[11px] text-dim">
                          MIN {minHubs} · MAX {maxHubs} · {hubs * 2} PANELS
                        </p>
                      </div>

                      <OptionGroup
                        name="duration"
                        label="Duration"
                        value={duration}
                        onChange={setDuration}
                        options={rateCard.durations.map((d) => ({
                          id: d.id,
                          label: d.label,
                          meta: `${inr(d.ratePerDay)} / day`,
                        }))}
                      />

                      {rateCard.storeMix[0] && (
                        <div>
                          <p className="mb-2 font-mono text-[10px] font-bold tracking-[0.14em] text-muted uppercase">
                            Store mix
                          </p>
                          <div className="border border-line bg-well p-3.5">
                            <span className="block text-[14px] font-bold">
                              {rateCard.storeMix[0].label}
                            </span>
                            <span className="mt-0.5 block font-mono text-[11.5px] text-dim">
                              {rateCard.storeMix[0].description}
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Price shows inline here too on narrow screens, where the
                          sticky aside collapses into normal document flow. */}
                      <div className="lg:hidden">
                        <PricePanel quote={quote} pending={pending} place={place} />
                      </div>
                    </div>
                  </Reveal>
                )}

                <Reveal as="section">
                  <SectionLabel index={3}>Your details</SectionLabel>
                  <form onSubmit={handleSubmit} noValidate className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        label="Your name"
                        name="name"
                        autoComplete="name"
                        value={form.name}
                        onChange={update('name')}
                        error={errors.name}
                        placeholder="Full name"
                        required
                      />
                      <Input
                        label="Brand"
                        name="brand"
                        autoComplete="organization"
                        value={form.brand}
                        onChange={update('brand')}
                        error={errors.brand}
                        placeholder="Brand name"
                        required
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        label="Email"
                        name="email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        value={form.email}
                        onChange={update('email')}
                        error={errors.email}
                        placeholder="you@brand.com"
                        required
                      />
                      <Input
                        label="Phone"
                        name="phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        value={form.phone}
                        onChange={update('phone')}
                        error={errors.phone}
                        placeholder="+91"
                        required
                      />
                    </div>

                    <Input
                      label="Preferred start"
                      name="preferredStart"
                      type="date"
                      value={form.preferredStart}
                      onChange={update('preferredStart')}
                      error={errors.preferredStart}
                      hint="Artwork due 3 days before."
                    />

                    <div className="border border-line-soft bg-well px-4 py-3">
                      <p className="font-mono text-[11px] tracking-[0.06em] text-dim uppercase">
                        Your campaign
                      </p>
                      <p className="mt-1 text-[13.5px] text-text">
                        {hubs} hubs · {quote?.days ?? duration} days · {place}
                        {quote && ` · ${inr(quote.total)} + GST`}
                      </p>
                    </div>

                    {errors._ && (
                      <p role="alert" className="text-[13px] text-flag">
                        {errors._}
                      </p>
                    )}

                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      className="w-full"
                      loading={submitting}
                      disabled={!config || !quote}
                    >
                      {submitting ? 'Sending…' : 'Send enquiry'}
                      <ArrowRight />
                    </Button>
                    <p className="text-center text-[11.5px] text-dim">
                      We reply within one working day.
                    </p>
                  </form>
                </Reveal>
              </div>

              {rateCard && (
                <aside className="hidden lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1 lg:block">
                  <PricePanel quote={quote} pending={pending} place={place} />
                </aside>
              )}
            </div>
          </>
        )}
      </main>
    </>
  );
}
