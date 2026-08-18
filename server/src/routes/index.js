import { Router } from 'express';
import rateLimit from 'express-rate-limit';

import { findCities, findState, quote, RATE_CARD, REGIONS } from '../data/pricing.js';
import { validate } from '../middleware/validate.js';
import { callRequestRepo, hubRepo, leadRepo, storeApplicationRepo } from '../repositories/index.js';
import { callRequestSchema, leadSchema, quoteSchema, storeApplicationSchema } from '../schemas.js';

const router = Router();

// Forms are public and unauthenticated, so cap submissions per IP.
const submitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many submissions. Try again in a few minutes.' },
});

const asyncRoute = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

router.get('/health', (req, res) => res.json({ ok: true, uptime: process.uptime() }));

/* ---------------------------------------------------------------- network */

router.get(
  '/hubs',
  asyncRoute(async (req, res) => {
    const { city, state, status } = req.query;
    const hubs = await hubRepo.list({ city, state, status });
    res.json({ count: hubs.length, hubs });
  }),
);

router.get(
  '/hubs/stats',
  asyncRoute(async (req, res) => res.json(await hubRepo.stats())),
);

/* ---------------------------------------------------------------- pricing */

router.get('/pricing/config', (req, res) => {
  res.json({ rateCard: RATE_CARD, regions: REGIONS });
});

router.post(
  '/pricing/quote',
  validate(quoteSchema),
  asyncRoute(async (req, res) => {
    const result = quote(req.body);
    if (!result) return res.status(400).json({ error: 'Unknown duration or store mix' });
    res.json(result);
  }),
);

/* ------------------------------------------------------------------ leads */

router.post(
  '/leads',
  submitLimiter,
  validate(leadSchema),
  asyncRoute(async (req, res) => {
    const { scope, state, cities } = req.body;
    const target = scope === 'city' ? findCities(state, cities) : findState(state);

    if (!target) {
      return res.status(400).json({
        error:
          scope === 'city' ? 'We do not cover one of those cities yet' : 'We do not cover that state yet',
      });
    }

    // Price it here rather than trusting whatever the browser posted.
    const priced = quote(req.body);

    const lead = await leadRepo.create({
      ...req.body,
      quotedTotal: priced?.total,
      quotedAdvance: priced?.advance,
    });

    const place = scope === 'city' ? cities.join(', ') : `${state} (statewide)`;

    res.status(201).json({
      id: lead._id,
      message:
        target.status === 'live'
          ? "Enquiry received. We'll confirm hub availability within one working day."
          : `${place} is not live yet — you're on the waitlist and we'll be in touch before launch.`,
      waitlisted: target.status !== 'live',
      quote: priced,
    });
  }),
);

/* ------------------------------------------------------------ call requests */

router.post(
  '/call-requests',
  submitLimiter,
  validate(callRequestSchema),
  asyncRoute(async (req, res) => {
    const callRequest = await callRequestRepo.create(req.body);

    res.status(201).json({
      id: callRequest._id,
      message: "Request received. We'll call you within one working day.",
    });
  }),
);

/* ----------------------------------------------------------- store owners */

router.post(
  '/store-applications',
  submitLimiter,
  validate(storeApplicationSchema),
  asyncRoute(async (req, res) => {
    const application = await storeApplicationRepo.create({
      ...req.body,
      category: req.body.storeSize === 'under500' ? 'B' : 'A',
    });

    res.status(201).json({
      id: application._id,
      message: "Application received. Our field team will visit and survey your counter.",
    });
  }),
);

export default router;
