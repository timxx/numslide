import { chromium } from 'playwright-core';

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const browser = await chromium.launch({ executablePath: EDGE, headless: true });
const page = await browser.newPage({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 1,
  isMobile: true,
  hasTouch: true,
});
const errors = [];
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(message.text());
});
page.on('pageerror', (error) => errors.push(String(error)));

await page.goto('http://127.0.0.1:5173/#/play?mode=practice&size=3', {
  waitUntil: 'networkidle',
});
await page.waitForTimeout(3200);
await page.getByRole('button', { name: /看一步提示/ }).click();
await page.waitForTimeout(400);
await page.screenshot({ path: '.shots/practice-hint.png', fullPage: true });

console.log(
  await page.evaluate(() => ({
    width: innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    hintTiles: document.querySelectorAll('.tile.is-hint').length,
    tip: document.querySelector('.game-tip')?.textContent?.trim(),
  })),
);
console.log({ errors });
await browser.close();
