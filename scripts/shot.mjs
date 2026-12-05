import { chromium } from 'playwright-core';

const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const [
  url = 'http://127.0.0.1:5173/',
  out = '.shots/shot.png',
  width = '390',
  height = '844',
  wait = '800',
] = process.argv.slice(2);

const browser = await chromium.launch({ executablePath: edge, headless: true });
const page = await browser.newPage({
  viewport: { width: Number(width), height: Number(height) },
  deviceScaleFactor: 1,
});

page.on('pageerror', (error) => console.log('pageerror:', error.message));
page.on('console', (message) => {
  if (message.type() === 'error') console.log('console error:', message.text());
});

await page.goto(url, { waitUntil: 'networkidle' });
await page.waitForTimeout(Number(wait));

const metrics = await page.evaluate(() => ({
  innerWidth: window.innerWidth,
  innerHeight: window.innerHeight,
  docScrollWidth: document.documentElement.scrollWidth,
  docScrollHeight: document.documentElement.scrollHeight,
}));
console.log(JSON.stringify(metrics));

await page.screenshot({ path: out });
await browser.close();
