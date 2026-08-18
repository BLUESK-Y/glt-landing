# Ground Link Technology — landing page

MERN landing page for GLT's hyper-localised retail ad network: backlit dual-A3
poster hubs at the billing counter of Trivandrum supermarkets.

Built from the GLT pitch deck. Every photograph on the page is lifted from that
deck — no stock imagery.

---

## Run it

```bash
npm install
npm run dev
```

- client → http://localhost:5173
- API → http://localhost:5000 (the dev server proxies `/api` to it)

**MongoDB is optional.** With no `MONGODB_URI` set, the API serves the hub
network from its seed dataset and keeps submitted leads in memory for the life
of the process, so the whole funnel is demoable before a database exists. The
console says which mode it is in on boot.

To use MongoDB:

```bash
cp server/.env.example server/.env    # then set MONGODB_URI
npm run seed                          # loads the 50 hubs into Mongo
```

### Production

```bash
npm run build       # builds the client into client/dist
npm start           # NODE_ENV=production serves API + client on one origin
```

---

## Layout of the page

| # | Section | What it does |
|---|---------|--------------|
| 1 | Nav | Wordmark, section links, client login, **Run a campaign** |
| 2 | Hero | Product name → subtitle → product image → **Run a campaign** |
| 3 | Network | Interactive map left; hovering any pin shows that supermarket and its hub. Copy and category cards right. |
| 4 | The hub | Why the hub works — exclusivity, brightness, verification, cost, install, durability + spec strip |
| 5 | Live sites | Carousel of supermarkets already running a hub, with a **Run a campaign** CTA below |
| 6 | For stores | Deposit / revenue-split terms and **Add my store to the network** |
| 7 | Close + footer | Final CTA, contact, MSME registration |

### Pricing is gated

Nothing about rates renders anywhere on the page. The price panel exists only
inside the campaign dialog, which opens from a **Run a campaign** button:

1. **Location** — state → city, with live/waitlist availability per city
2. **Campaign** — hub count, duration, store mix → live quote
3. **Details** — name, brand, email, phone, preferred start

The quote is always computed by the server (`POST /api/pricing/quote`) and
recomputed again at submit, so a tampered client cannot change what gets quoted.

---

## API

| Method | Route | Purpose |
|--------|-------|---------|
| GET | `/api/health` | Liveness |
| GET | `/api/hubs` | Hub network; filter by `city`, `state`, `status` |
| GET | `/api/hubs/stats` | Totals by status and category |
| GET | `/api/pricing/config` | Rate card + coverage tree |
| POST | `/api/pricing/quote` | Priced campaign for the given inputs |
| POST | `/api/leads` | Campaign enquiry (rate limited) |
| POST | `/api/store-applications` | Retailer applying to host a hub (rate limited) |

Request bodies are validated with zod; failures return
`{ error, fields: { <field>: <message> } }`, which the forms render under the
matching input.

---

## Stack

- **Client** — React 19, Vite 6, Tailwind CSS 4, Framer Motion 12
- **Server** — Express 4, Mongoose 8, zod, helmet, rate limiting
- No map library: the network map is hand-projected SVG, so there is no API key,
  no tile requests, and it works offline

### Design

Style and motion come from `ui-ux-pro-max`'s design-system generator, which
matched this product to **Modern Dark (cinematic)** — expo-out easing,
300–450ms entrances, staggered reveals, spring dialogs.

Its generated *palette* was a red news-media default and was not used. GLT
already has a brand, so the tokens in `client/src/index.css` are GLT's own:
near-black ground, `#EFE81B` signal yellow, and green reserved for
verification states.

Regenerate the recommendation with:

```bash
py -3 ~/.claude/skills/ui-ux-pro-max/scripts/search.py \
  "retail advertising network out-of-home media B2B" --design-system -p "Ground Link Technology"
```

### Accessibility

Keyboard-reachable map pins with oversized hit targets, focus trapped and
restored around dialogs, visible labels with per-field errors, ≥44px touch
targets, `aria-live` on the price and the carousel position, and every
animation suppressed under `prefers-reduced-motion`.

---

## Imagery and honesty

Only the three genuinely photographed installs — Welgate (Kuravankonam),
Spring (Nanthancode) and GG (Vattiyoorkavu) — are named and badged **Live ·
photo-verified**. The other 47 hubs are network inventory and show the product
render instead, so no store is ever pictured under another store's name.

---

## `tools/`

Developer utilities, not part of the app.

| Script | Purpose |
|--------|---------|
| `extract_deck_images.py` | Pulls every embedded image out of the pitch deck PDF into `tools/out/` (needs `pymupdf`) |
| `prep_assets.py` | Resizes and converts the chosen ones to WebP in `client/public/assets/` (needs `pillow`) |
| `shoot.mjs` | Renders the built site in Chrome, screenshots each section, and asserts the pricing gate holds |
| `diagnose.mjs` | Loads the site and dumps console errors, failed requests and mount state |

The two Node scripts need `npm i -D puppeteer-core` and a local Chrome.
