import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:5173';
const OUT = '.shots';

await mkdir(OUT, { recursive: true });

const solved3 = [1, 2, 3, 4, 5, 6, 7, 8, 0];
const solved4 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0];

const sessions = [
  {
    id: 'demo-challenge-3',
    playedAt: Date.now() - 1000 * 60 * 60 * 3,
    mode: 'challenge',
    size: 3,
    score: 86,
    totalSteps: 64,
    totalMs: 96000,
    questions: [0, 1, 2, 3, 4].map((index) => ({
      size: 3,
      steps: [18, 21, 9, 12, 4][index],
      elapsedMs: [26000, 31000, 12000, 17000, 10000][index],
      optimal: [16, 18, 8, 10, 4][index],
      completed: index !== 1,
      score: index === 1 ? 0 : 20,
      board: solved3,
      moves: [],
    })),
  },
  {
    id: 'demo-practice-4',
    playedAt: Date.now() - 1000 * 60 * 60 * 26,
    mode: 'practice',
    size: 4,
    score: 20,
    totalSteps: 143,
    totalMs: 284000,
    questions: [
      {
        size: 4,
        steps: 143,
        elapsedMs: 284000,
        optimal: null,
        completed: true,
        score: 20,
        board: solved4,
        moves: [],
      },
    ],
  },
];

const browser = await chromium.launch({ executablePath: EDGE });

async function shot(width, height, hash, file, fullPage = true) {
  const page = await browser.newPage({ viewport: { width, height } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto(`${BASE}/${hash}`);
  await page.evaluate((data) => {
    localStorage.setItem('numslide:sessions:v1', JSON.stringify(data));
  }, sessions);
  await page.reload();
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${OUT}/${file}`, fullPage });
  const metrics = await page.evaluate(() => ({
    innerWidth: window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    scrollHeight: document.documentElement.scrollHeight,
  }));
  console.log(file, metrics, errors.length ? `errors=${JSON.stringify(errors)}` : 'ok');
  await page.close();
}

await shot(390, 844, '#/records', 'records-mobile.png');
await shot(390, 844, '#/settings', 'settings-mobile.png');
await shot(1280, 900, '#/records', 'records-desktop.png');
await shot(1280, 900, '#/settings', 'settings-desktop.png');

// 展开一条记录看明细
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto(`${BASE}/#/records`);
await page.evaluate((data) => {
  localStorage.setItem('numslide:sessions:v1', JSON.stringify(data));
}, sessions);
await page.reload();
await page.waitForTimeout(500);
await page.locator('.session-head').first().click();
await page.waitForTimeout(400);
await page.screenshot({ path: `${OUT}/records-expanded.png`, fullPage: true });
console.log('expanded ok');

// 设置页改时限，刷新后应持久化
await page.goto(`${BASE}/#/settings`);
await page.reload();
await page.waitForTimeout(400);
await page.getByRole('button', { name: '60 秒 · 冲刺' }).click();
await page.waitForTimeout(200);
await page.reload();
await page.waitForTimeout(500);
const active = await page.locator('.option-list button.active').first().textContent();
const saved = await page.evaluate(() => localStorage.getItem('numslide:settings:v1'));
console.log('settings persisted:', active, saved);

await browser.close();
