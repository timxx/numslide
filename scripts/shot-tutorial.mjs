import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:5173';
const OUT = '.shots';

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: EDGE });

async function open(width, height) {
  const page = await browser.newPage({ viewport: { width, height } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto(`${BASE}/#/tutorial`);
  await page.waitForTimeout(600);
  return { page, errors };
}

async function next(page) {
  await page.getByRole('button', { name: '下一课' }).first().click();
  await page.waitForTimeout(350);
}

async function acknowledge(page) {
  await page.getByRole('button', { name: '我明白了' }).click();
  await page.waitForTimeout(300);
}

async function shot(page, name) {
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true });
}

// 跟着高亮一格一格点完，直到本课结束。
async function followGuide(page) {
  for (let step = 0; step < 12; step += 1) {
    const hintTile = page.locator('.tile.is-hint').first();
    if ((await hintTile.count()) === 0) break;
    await hintTile.click();
    await page.waitForTimeout(280);
  }
}

const tiles = async (page) => page.locator('.board .tile').allTextContents();

{
  const { page, errors } = await open(390, 844);
  await shot(page, 'tutorial-01-rules');

  // 1 规则：自己动一下。
  await page.getByRole('button', { name: '我来试试' }).click();
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: '数字 5' }).click();
  await page.waitForTimeout(400);
  await shot(page, 'tutorial-02-rules-done');

  // 2 目标。
  await next(page);
  await shot(page, 'tutorial-03-goal');
  await acknowledge(page);

  // 3 一局怎么玩。
  await next(page);
  await shot(page, 'tutorial-04-round');
  await acknowledge(page);

  // 4 空格引路：先演示，再跟着做。
  await next(page);
  await shot(page, 'tutorial-05-one');
  await page.getByRole('button', { name: '演示给我看' }).click();
  await page.waitForTimeout(1400);
  await shot(page, 'tutorial-06-one-demo');
  await page.getByRole('button', { name: '跟我做' }).click();
  await page.waitForTimeout(300);
  await shot(page, 'tutorial-07-one-guide');
  await followGuide(page);
  await shot(page, 'tutorial-08-one-guide-done');

  // 5 两个数字。
  await next(page);
  await shot(page, 'tutorial-09-two');
  await page.getByRole('button', { name: '跟我做' }).click();
  await followGuide(page);
  await shot(page, 'tutorial-10-two-guide-done');

  // 6 让位：3×3 第一行的最后两个。
  await next(page);
  await shot(page, 'tutorial-11-row');
  await page.getByRole('button', { name: '演示给我看' }).click();
  await page.waitForTimeout(2600);
  await shot(page, 'tutorial-12-row-demo');

  // 7 最后三个转一圈。
  await next(page);
  await shot(page, 'tutorial-13-finish3');

  // 8 3×3 总复习。
  await next(page);
  await shot(page, 'tutorial-14-full');

  // 9 4×4 奇偶性。
  await next(page);
  await shot(page, 'tutorial-15-parity');

  // 10 4×4 降阶。
  await next(page);
  await shot(page, 'tutorial-16-ring4');

  // 11 4×4 第一行最后两个。
  await next(page);
  await shot(page, 'tutorial-17-pair4');
  await page.getByRole('button', { name: '演示给我看' }).click();
  await page.waitForTimeout(1800);
  await shot(page, 'tutorial-18-pair4-demo');

  // 12 4×4 最后三个。
  await next(page);
  await shot(page, 'tutorial-19-last3');
  await page.getByRole('button', { name: '演示给我看' }).click();
  await page.waitForTimeout(3400);
  const solved = (await tiles(page)).join(',') ===
    Array.from({ length: 15 }, (_, index) => index + 1).join(',');
  await shot(page, 'tutorial-20-last3-demo');

  console.log('mobile tutorial errors:', errors, 'last3 demo solved:', solved);
  await page.close();
}

{
  const { page, errors } = await open(1280, 900);
  await shot(page, 'tutorial-desktop-rules');
  for (let i = 0; i < 5; i += 1) await next(page);
  await shot(page, 'tutorial-desktop-row');
  await page.getByRole('button', { name: '跟我做' }).click();
  await page.waitForTimeout(300);
  await shot(page, 'tutorial-desktop-row-guide');
  console.log('desktop tutorial errors:', errors);
  await page.close();
}

await browser.close();
