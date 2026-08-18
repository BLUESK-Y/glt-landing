/**
 * End-to-end: open the campaign dialog from the hero, walk all three steps,
 * submit, and confirm the success state. Also exercises the store dialog.
 *
 *   node tools/e2e.mjs [baseUrl]
 */
import puppeteer from 'puppeteer-core';

const BASE = process.argv[2] ?? 'http://localhost:5001';
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new' });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });

const problems = [];
page.on('pageerror', (e) => problems.push(e.message));
page.on('console', (m) => m.type() === 'error' && problems.push(m.text()));

const clickIn = (scope, label) =>
  page.evaluate(
    (sel, text) => {
      const root = sel ? document.querySelector(sel) : document;
      const btn = [...root.querySelectorAll('button')].find((b) =>
        new RegExp(text, 'i').test(b.textContent.replace(/\s+/g, ' ')),
      );
      if (!btn) throw new Error(`button "${text}" not found`);
      btn.click();
    },
    scope,
    label,
  );

const fill = (name, value) =>
  page.evaluate(
    (n, v) => {
      const el = document.querySelector(`[name="${n}"]`);
      if (!el) throw new Error(`field "${n}" not found`);
      const setter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        'value',
      ).set;
      setter.call(el, v);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    },
    name,
    value,
  );

const dialogText = () =>
  page.evaluate(() => document.querySelector('[role="dialog"]')?.innerText ?? '');

/* ------------------------------------------------------- campaign flow --- */
await page.goto(BASE, { waitUntil: 'networkidle0' });
await clickIn(null, 'run a campaign');
await wait(700);
console.log('1. location   :', /Location/.test(await dialogText()) ? 'ok' : 'FAIL');

await clickIn('[role="dialog"]', 'size the campaign');
await wait(1500);
// 25 hubs × ₹100/day × 15 days (First 15 days, default) + 25 × ₹100 install fee.
const priced = (await dialogText()).match(/₹[\d,]+/g) ?? [];
console.log('2. pricing    :', priced.includes('₹40,000') ? 'ok — ₹40,000' : `FAIL (${priced})`);

await clickIn('[role="dialog"]', 'continue');
await wait(600);

await fill('name', 'Nandana M');
await fill('brand', 'FlashPop Foods');
await fill('email', 'hello@flashpop.in');
await fill('phone', '+91 98470 12345');
console.log('3. details    : filled');

await clickIn('[role="dialog"]', 'send enquiry');
await wait(2000);
const done = await dialogText();
console.log(
  '4. submitted  :',
  /Enquiry received/i.test(done) ? `ok — "${done.split('\n').find((l) => /within one working day/i.test(l))}"` : `FAIL\n${done}`,
);

await clickIn('[role="dialog"]', 'done');
await wait(900); // clears the exit animation
const closed = await page.evaluate(() => !document.querySelector('[role="dialog"]'));
console.log('5. closed     :', closed ? 'ok' : 'FAIL');

/* ---------------------------------------------------------- store flow --- */
await clickIn(null, 'add my store');
await wait(700);
await fill('ownerName', 'Rajesh K');
await fill('storeName', 'GG Supermarket');
await fill('phone', '+91 87140 10429');
await fill('locality', 'Vattiyoorkavu');
await clickIn('[role="dialog"]', 'apply to host a hub');
await wait(2000);
console.log(
  '6. store apply:',
  /Application received/i.test(await dialogText()) ? 'ok' : `FAIL\n${await dialogText()}`,
);

console.log(`\nerrors: ${problems.length ? '\n  ' + problems.join('\n  ') : 'none'}`);
await browser.close();
