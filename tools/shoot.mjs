/**
 * Render verification. Walks the page the way a person does — scrolling to
 * each section, pausing for the reveal animations — then captures a viewport
 * shot per section, a full-page shot, and the gated campaign modal.
 *
 *   node tools/shoot.mjs [baseUrl]
 */
import { mkdirSync } from 'node:fs';
import path from 'node:path';

import puppeteer from 'puppeteer-core';

const BASE = process.argv[2] ?? 'http://localhost:5001';
const OUT = path.resolve('tools/shots');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--force-device-scale-factor=1'],
});

const page = await browser.newPage();
const problems = [];
page.on('console', (m) => m.type() === 'error' && problems.push(`console: ${m.text()}`));
page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
page.on('requestfailed', (r) => problems.push(`request failed: ${r.url()}`));

/** Smooth, human-paced scroll so IntersectionObserver actually fires. */
async function walk() {
  await page.evaluate(async () => {
    const step = Math.round(window.innerHeight * 0.6);
    for (let y = 0; y <= document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 320));
    }
    // Puppeteer's fullPage capture resizes the viewport to the full scroll
    // height; a position:sticky element's "stuck" math gets recalculated at
    // whatever scrollY it was left at, so it can render frozen mid-page in
    // the stitched screenshot. Scrolling back to top avoids that artifact.
    window.scrollTo(0, 0);
  });
  await wait(700);
}

/** Count elements still sitting at opacity 0 — a stuck reveal shows up here. */
const countHidden = () =>
  page.evaluate(
    () =>
      [...document.querySelectorAll('main *, footer *')].filter(
        (el) => parseFloat(getComputedStyle(el).opacity) < 0.05,
      ).length,
  );

console.log('desktop 1440×900');
await page.setViewport({ width: 1440, height: 900 });
await page.goto(BASE, { waitUntil: 'networkidle0' });
await walk();
console.log(`  elements still at opacity 0: ${await countHidden()}`);

await page.screenshot({ path: path.join(OUT, 'desktop-full.png'), fullPage: true });
console.log('  desktop-full.png');

for (const id of ['top', 'network', 'hub', 'live', 'stores']) {
  await page.evaluate((anchor) => {
    // 'instant' matters: the page sets scroll-behavior:smooth, and a second
    // smooth scroll issued right after would cancel the first.
    const top =
      document.getElementById(anchor).getBoundingClientRect().top + window.scrollY - 70;
    window.scrollTo({ top, behavior: 'instant' });
  }, id);
  await wait(1100);
  await page.screenshot({ path: path.join(OUT, `section-${id}.png`) });
  console.log(`  section-${id}.png`);
}

/* ------------------------------------------------- map hover card -------- */
console.log('\nmap hover');
await page.evaluate(() => {
  const top = document.getElementById('network').getBoundingClientRect().top + window.scrollY - 70;
  window.scrollTo({ top, behavior: 'instant' });
});
await wait(900);

// Pin index 0 is Welgate, one of the three photographed live installs.
const pin = await page.$('svg g[role="button"]');
await pin.hover();
await wait(600);
await page.screenshot({ path: path.join(OUT, 'map-hover.png') });

const hoverCard = await page.evaluate(() => {
  const text = document.querySelector('#network')?.innerText ?? '';
  return {
    showsStore: /Welgate Supermarket/.test(text),
    showsHubId: /GLT-TVM-\d+/.test(text),
    showsPhoto: !!document.querySelector('#network img[src*="store-welgate"]'),
  };
});
console.log('  map-hover.png');
console.log(`  store name / hub id / photo: ${JSON.stringify(hoverCard)}`);

console.log('\nmobile 390×844');
await page.setViewport({ width: 390, height: 844 });
await page.goto(BASE, { waitUntil: 'networkidle0' });
await walk();
await page.screenshot({ path: path.join(OUT, 'mobile-full.png'), fullPage: true });
console.log('  mobile-full.png');

/* ------------------------------------------------- the pricing gate ------ */
console.log('\ncampaign modal');
await page.setViewport({ width: 1440, height: 900 });
await page.goto(BASE, { waitUntil: 'networkidle0' });

const leakedBefore = await page.evaluate(() =>
  /Estimated campaign cost/i.test(document.body.innerText),
);

await page.evaluate(() => {
  const btn = [...document.querySelectorAll('button')].find((b) =>
    /run a campaign/i.test(b.textContent.replace(/\s+/g, ' ')),
  );
  if (!btn) throw new Error('No "Run a campaign" button found');
  btn.click();
});
await wait(800);
await page.screenshot({ path: path.join(OUT, 'modal-1-location.png') });

await page.evaluate(() => {
  const btn = [...document.querySelectorAll('[role="dialog"] button')].find((b) =>
    /size the campaign/i.test(b.textContent),
  );
  if (!btn) throw new Error('No "Size the campaign" button found');
  btn.click();
});
await wait(1500);
await page.screenshot({ path: path.join(OUT, 'modal-2-pricing.png') });

// Read the price out of the dialog only — the page behind it also shows ₹ figures.
const dialogPrice = await page.evaluate(() => {
  const text = document.querySelector('[role="dialog"]').innerText;
  return text.match(/₹[\d,]+/)?.[0] ?? null;
});
const shownAfter = await page.evaluate(() =>
  /Estimated campaign cost/i.test(document.querySelector('[role="dialog"]').innerText),
);

await page.evaluate(() => {
  const btn = [...document.querySelectorAll('[role="dialog"] button')].find((b) =>
    /continue/i.test(b.textContent),
  );
  btn.click();
});
await wait(700);
await page.screenshot({ path: path.join(OUT, 'modal-3-details.png') });
console.log('  modal-1-location.png\n  modal-2-pricing.png\n  modal-3-details.png');

console.log(`\npricing hidden before click: ${leakedBefore ? 'NO — LEAKED' : 'YES'}`);
console.log(`pricing shown after click:   ${shownAfter ? 'YES' : 'NO'}`);
console.log(`quoted in dialog:            ${dialogPrice ?? '(none)'}`);
console.log(`\nerrors: ${problems.length ? '\n  ' + problems.join('\n  ') : 'none'}`);

await browser.close();
