import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { EASE } from '../lib/motion';
import { Button } from './Button';
import { Cursor, MapPin } from './Icons';

/* Equirectangular projection over the Thiruvananthapuram district bounds. */
const W = 560;
const H = 430;
const LAT = [8.36, 8.6];
const LNG = [76.855, 77.095];
const PAD = 30;

const projectX = (lng) => ((lng - LNG[0]) / (LNG[1] - LNG[0])) * (W - PAD * 2) + PAD;
const projectY = (lat) => H - PAD - ((lat - LAT[0]) / (LAT[1] - LAT[0])) * (H - PAD * 2);

const GRID_X = Array.from({ length: 6 }, (_, i) => ((i + 1) * W) / 7);
const GRID_Y = Array.from({ length: 4 }, (_, i) => ((i + 1) * H) / 5);

/**
 * Two variants: `preview` is the single static card shown before the map is
 * activated — its Explore button is the click gate that turns hover on for
 * every pin. `info` (default) is the real per-pin card revealed on hover
 * once activated — it names the store instead, no button.
 */
function HubCard({ hub, variant = 'info', onExplore }) {
  return (
    <div className="relative w-[248px] overflow-visible rounded-xl border border-line bg-panel shadow-[0_20px_50px_rgba(0,0,0,.65)]">
      {/* Anchors the card to the pin it's floating beside. */}
      <Cursor
        width={26}
        height={26}
        className="absolute -top-2.5 -left-2.5 z-10 -rotate-12 text-text drop-shadow-[0_2px_4px_rgba(0,0,0,.6)]"
        aria-hidden="true"
      />

      <div
        className={[
          'relative aspect-[16/11] overflow-hidden bg-[#0B0B0F]',
          variant === 'preview' ? 'rounded-t-xl' : 'rounded-xl',
        ].join(' ')}
      >
        <img
          src={hub.thumb ?? hub.image}
          alt={
            hub.status === 'live'
              ? `The GLT hub installed at ${hub.storeName}, ${hub.locality}.`
              : 'A GLT dual-A3 backlit hub at a supermarket billing counter.'
          }
          className="h-full w-full object-cover"
          loading="lazy"
          width={480}
          height={330}
        />
        <span
          className={[
            'absolute top-2 left-2 rounded-full px-2 py-0.5 font-mono text-[9px] font-bold tracking-[0.1em] uppercase',
            hub.status === 'live'
              ? 'bg-verify/15 text-verify ring-1 ring-verify/40'
              : 'bg-signal/12 text-signal ring-1 ring-signal/30',
          ].join(' ')}
        >
          {hub.status === 'live' ? 'Live · photo-verified' : 'Network site'}
        </span>
      </div>

      {variant === 'preview' ? (
        // overflow-hidden keeps the card's rounded bottom corners even
        // though the button itself, like every button on this site, is
        // square.
        <div className="overflow-hidden rounded-b-xl">
          <Button variant="primary" className="w-full" onClick={onExplore}>
            Explore
          </Button>
        </div>
      ) : (
        <div className="p-3.5">
          <p className="font-display text-[15px] font-bold text-text">{hub.storeName}</p>
          <p className="mt-0.5 flex items-center gap-1 text-[12.5px] text-muted">
            <MapPin width={13} height={13} />
            {hub.locality}, {hub.city}
          </p>
          <div className="mt-2.5 flex items-center justify-between border-t border-line-soft pt-2.5 font-mono text-[10px] tracking-[0.06em] text-dim">
            <span>{hub.hubId}</span>
            <span>
              CAT {hub.category} · {hub.panels} PANELS
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export function NetworkMap({ hubs, loading }) {
  const [activeId, setActiveId] = useState(null);
  // Hover/tap does nothing until the visitor deliberately opts in — a click
  // gate rather than passive discovery. Before that, one real hub's card is
  // shown statically as a preview of what exploring reveals.
  const [activated, setActivated] = useState(false);
  const reduce = useReducedMotion();

  const points = useMemo(
    () =>
      hubs.map((hub) => ({
        ...hub,
        x: projectX(hub.lng),
        y: projectY(hub.lat),
      })),
    [hubs],
  );

  const active = points.find((p) => p.hubId === activeId) ?? null;
  // A live, photo-verified hub if there is one — the most convincing preview.
  const previewHub = useMemo(
    () => points.find((p) => p.status === 'live') ?? points[0] ?? null,
    [points],
  );

  // The floating card now holds a real button, so a plain pointerleave-hides
  // approach breaks: the card is absolutely positioned and can render outside
  // the map box's own rectangle, so a mouse moving from the pin toward the
  // card's button can cross that gap and fire "leave" before ever reaching
  // it. A short debounce — cancelled the instant the pointer lands on either
  // a pin or the card itself — closes the gap without a hover trap.
  const hideTimer = useRef(null);
  const clearHideTimer = () => {
    if (hideTimer.current) {
      clearTimeout(hideTimer.current);
      hideTimer.current = null;
    }
  };

  const show = useCallback(
    (id) => {
      if (!activated) return;
      clearHideTimer();
      setActiveId(id);
    },
    [activated],
  );
  const hide = useCallback(() => {
    clearHideTimer();
    hideTimer.current = setTimeout(() => setActiveId(null), 200);
  }, []);
  const hideNow = useCallback(() => {
    clearHideTimer();
    setActiveId(null);
  }, []);

  useEffect(() => clearHideTimer, []);

  // Flip the floating card away from whichever edge its point sits near.
  // Shared by the real hover card and the static preview card, so both
  // position themselves the same way.
  const cardStyleFor = useCallback((point) => {
    if (!point) return null;
    const leftSide = point.x > W * 0.52;
    const above = point.y > H * 0.62;
    return {
      left: `${(point.x / W) * 100}%`,
      top: `${(point.y / H) * 100}%`,
      transform: `translate(${leftSide ? 'calc(-100% - 18px)' : '18px'}, ${
        above ? 'calc(-100% - 10px)' : '-50%'
      })`,
    };
  }, []);

  const cardStyle = useMemo(() => cardStyleFor(active), [active, cardStyleFor]);
  const previewCardStyle = useMemo(() => cardStyleFor(previewHub), [previewHub, cardStyleFor]);

  return (
    <div className="relative" onPointerLeave={hide}>
      <div
        className="relative overflow-hidden rounded-2xl border border-line-soft bg-[#0B0B0F]"
        style={{ aspectRatio: `${W} / ${H}` }}
      >
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="absolute inset-0 h-full w-full"
          role="img"
          aria-label={`Map of the Ground Link Technology hub network across Thiruvananthapuram — ${hubs.length} hubs.`}
        >
          <rect width={W} height={H} fill="#0B0B0F" />

          {GRID_X.map((x) => (
            <line key={`x${x}`} x1={x} y1="0" x2={x} y2={H} stroke="#14141A" />
          ))}
          {GRID_Y.map((y) => (
            <line key={`y${y}`} x1="0" y1={y} x2={W} y2={y} stroke="#14141A" />
          ))}

          {/* Arabian Sea, south-west of the coastline. */}
          <path
            d={`M0,0 L98,0 C126,110 176,228 250,${H} L0,${H} Z`}
            fill="#0D1418"
            stroke="#182228"
          />
          <text
            x="26"
            y={H - 44}
            fill="#1E2C33"
            fontFamily="JetBrains Mono, monospace"
            fontSize="9"
            letterSpacing="3"
          >
            ARABIAN SEA
          </text>
          <text
            x="272"
            y="36"
            fill="#2A2A33"
            fontFamily="JetBrains Mono, monospace"
            fontSize="9"
            letterSpacing="3"
          >
            THIRUVANANTHAPURAM
          </text>

          {points.map((hub, i) => {
            const isActive = hub.hubId === activeId;
            const isLive = hub.status === 'live';

            return (
              <g
                key={hub.hubId}
                // Inert until the map is explored — no tab stop, no button
                // semantics, since the pin genuinely does nothing yet.
                tabIndex={activated ? 0 : -1}
                role={activated ? 'button' : undefined}
                aria-label={
                  activated
                    ? `${hub.storeName}, ${hub.locality} — ${
                        isLive ? 'live hub' : 'network hub'
                      }, category ${hub.category}`
                    : undefined
                }
                className={[
                  'outline-none focus-visible:[&>circle:last-of-type]:stroke-signal',
                  activated ? 'cursor-pointer' : 'cursor-default',
                ].join(' ')}
                onPointerEnter={() => show(hub.hubId)}
                onFocus={() => show(hub.hubId)}
                onBlur={hide}
                onClick={() => show(hub.hubId)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') hideNow();
                }}
              >
                {/* Oversized transparent target: the visible dot is far below 44px. */}
                <circle cx={hub.x} cy={hub.y} r="16" fill="transparent" />

                {isLive && !reduce && (
                  <motion.circle
                    cx={hub.x}
                    cy={hub.y}
                    fill="none"
                    stroke="#3FD98B"
                    strokeWidth="1"
                    // Explicit `initial` so Framer never has to infer a starting
                    // `r` from prior render state — under React 19 StrictMode's
                    // synthetic double-mount that inference briefly returns
                    // undefined and SVG rejects it as an attribute value.
                    initial={{ r: 6, opacity: 0.55 }}
                    animate={{ r: [6, 15], opacity: [0.55, 0] }}
                    transition={{
                      duration: 2.6,
                      repeat: Infinity,
                      ease: 'easeOut',
                      delay: i * 0.5,
                    }}
                  />
                )}

                <circle
                  cx={hub.x}
                  cy={hub.y}
                  r={isActive ? 12 : 9}
                  fill={isLive ? '#3FD98B' : '#EFE81B'}
                  opacity={isActive ? 0.22 : 0.1}
                  style={{ transition: 'r 180ms var(--ease-expo), opacity 180ms ease' }}
                />
                <circle
                  cx={hub.x}
                  cy={hub.y}
                  r={isActive ? 4.6 : 3.2}
                  fill={isLive ? '#3FD98B' : '#EFE81B'}
                  stroke="transparent"
                  strokeWidth="2"
                  style={{ transition: 'r 180ms var(--ease-expo)' }}
                />
              </g>
            );
          })}
        </svg>

        {loading && (
          <div className="absolute inset-0 grid place-items-center bg-[#0B0B0F]">
            <p className="animate-pulse font-mono text-[11px] tracking-[0.2em] text-dim uppercase">
              Loading network…
            </p>
          </div>
        )}

        <p className="pointer-events-none absolute bottom-3 left-4 font-mono text-[9.5px] tracking-[0.12em] text-dim uppercase">
          <span className="mr-3">
            <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-verify align-middle" />
            Live install
          </span>
          <span>
            <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-signal align-middle" />
            Network hub
          </span>
        </p>
      </div>

      {/*
       * Both cards are siblings of the map box, not children: the box clips
       * to its rounded border, which would cut a card off near an edge.
       * Percentages still line up because on large screens this wrapper is
       * exactly the height of the map — the docked mobile card below it is
       * display:none.
       */}

      {/* The static preview — the page's default state. Shows one real hub's
          card so the map never looks empty on load; its Explore button is
          the click gate that turns hover on for every other pin. */}
      <AnimatePresence>
        {!activated && previewHub && previewCardStyle && (
          <motion.div
            initial={false}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            transition={{ duration: reduce ? 0 : 0.2, ease: EASE }}
            style={previewCardStyle}
            className="pointer-events-auto absolute z-20 hidden lg:block"
          >
            <HubCard hub={previewHub} variant="preview" onExplore={() => setActivated(true)} />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {active && cardStyle && (
          <motion.div
            key={active.hubId}
            initial={reduce ? { opacity: 1 } : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.2, ease: EASE }}
            style={cardStyle}
            className="pointer-events-auto absolute z-20 hidden lg:block"
            onPointerEnter={clearHideTimer}
            onPointerLeave={hide}
          >
            <HubCard hub={active} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Touch and small screens get a docked card instead of a floating
          popover — same preview-then-hover-cards progression, just in flow
          instead of absolutely positioned. */}
      <div className="mt-3 lg:hidden">
        <AnimatePresence mode="wait">
          {!activated && previewHub ? (
            <motion.div
              key="preview"
              initial={false}
              exit={reduce ? { opacity: 0 } : { opacity: 0 }}
              className="[&>div]:w-full"
            >
              <HubCard hub={previewHub} variant="preview" onExplore={() => setActivated(true)} />
            </motion.div>
          ) : active ? (
            <motion.div
              key={active.hubId}
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: EASE }}
              className="[&>div]:w-full"
            >
              <HubCard hub={active} />
            </motion.div>
          ) : (
            <p
              key="hint"
              className="rounded-xl border border-line-soft bg-panel px-4 py-3 text-center text-[12.5px] text-muted"
            >
              Tap any point on the map to see the store behind it.
            </p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
