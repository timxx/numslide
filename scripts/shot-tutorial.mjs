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

{
  const { page, errors } = await open(390, 844);
  await page.screenshot({ path: `${OUT}/tutorial-mobile.png`, fullPage: true });

  await page.getByRole('button', { name: '我来试试' }).click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/tutorial-try.png`, fullPage: true });

  await page.getByRole('button', { name: '数字 5' }).click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/tutorial-done.png`, fullPage: true });

  // 第 2 课：目标展示
  await page.getByRole('button', { name: '下一课' }).first().click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/tutorial-goal-lesson.png`, fullPage: true });
  await page.getByRole('button', { name: '我明白了' }).click();
  await page.waitForTimeout(300);

  // 第 3 课：演示
  await page.getByRole('button', { name: '下一课' }).first().click();
  await page.waitForTimeout(400);
  await page.getByRole('button', { name: '演示给我看' }).click();
  await page.waitForTimeout(1400);
  await page.screenshot({ path: `${OUT}/tutorial-demo.png`, fullPage: true });

  await page.getByRole('button', { name: '我来试试' }).click();
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: '看一步提示' }).click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/tutorial-hint.png`, fullPage: true });

  console.log('mobile tutorial errors:', errors);
  await page.close();
}

{
  const { page, errors } = await open(1280, 900);
  await page.screenshot({ path: `${OUT}/tutorial-desktop.png`, fullPage: true });
  console.log('desktop tutorial errors:', errors);
  await page.close();
}

// 完整走一遍第 1、2 课
{
  const { page, errors } = await open(390, 844);
  await page.getByRole('button', { name: '我来试试' }).click();
  await page.getByRole('button', { name: '数字 5' }).click();
  await page.waitForTimeout(300);
  const done = await page.locator('.lesson-status.is-success').count();
  await page.getByRole('button', { name: '下一课' }).first().click();
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: '我明白了' }).click();
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: '下一课' }).first().click();
  await page.waitForTimeout(300);
  const title = await page.locator('.lesson-copy h1').textContent();
  console.log('flow:', { done, title, errors });
  await page.close();
}

await browser.close();
