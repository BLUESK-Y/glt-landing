import puppeteer from 'puppeteer-core';

const BASE = process.argv[2] ?? 'http://localhost:5001';
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new' });
const page = await browser.newPage();

const logs = [];
page.on('console', (m) => logs.push(`[${m.type()}] ${m.text()}`));
page.on('pageerror', (e) => logs.push(`[pageerror] ${e.stack ?? e.message}`));
page.on('requestfailed', (r) =>
  logs.push(`[requestfailed] ${r.url()} :: ${r.failure()?.errorText}`),
);
page.on('response', (r) => {
  if (r.status() >= 400) logs.push(`[http ${r.status()}] ${r.url()}`);
});

await page.goto(BASE, { waitUntil: 'networkidle0' });
await new Promise((r) => setTimeout(r, 800));

const info = await page.evaluate(() => ({
  rootChildren: document.getElementById('root')?.children.length ?? -1,
  rootHTML: (document.getElementById('root')?.innerHTML ?? '').slice(0, 200),
  bodyBg: getComputedStyle(document.body).backgroundColor,
  styleSheets: [...document.styleSheets].map((s) => s.href ?? 'inline'),
  ruleCount: [...document.styleSheets].reduce((n, s) => {
    try {
      return n + s.cssRules.length;
    } catch {
      return n;
    }
  }, 0),
  textLength: document.body.innerText.length,
}));

console.log(JSON.stringify(info, null, 2));
console.log('\n--- log ---\n' + (logs.join('\n') || '(empty)'));

await browser.close();
