import { chromium } from 'playwright-core';

const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

function solve(board, size) {
  const goal = [...Array(size * size - 1).keys()].map((index) => index + 1);
  goal.push(0);
  const goalKey = goal.join(',');

  const queue = [board.join(',')];
  const previous = new Map([[board.join(','), null]]);

  while (queue.length > 0) {
    const key = queue.shift();
    if (key === goalKey) break;
    const cells = key.split(',').map(Number);
    const blank = cells.indexOf(0);
    const row = Math.floor(blank / size);
    const col = blank % size;

    for (const [dr, dc] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ]) {
      const nr = row + dr;
      const nc = col + dc;
      if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
      const target = nr * size + nc;
      const next = cells.slice();
      [next[blank], next[target]] = [next[target], next[blank]];
      const nextKey = next.join(',');
      if (!previous.has(nextKey)) {
        previous.set(nextKey, { from: key, value: cells[target] });
        queue.push(nextKey);
      }
    }
  }

  const moves = [];
  let cursor = goalKey;
  while (previous.get(cursor)) {
    const step = previous.get(cursor);
    moves.push(step.value);
    cursor = step.from;
  }
  return moves.reverse();
}

async function readBoard(page, size) {
  return page.evaluate((gridSize) => {
    const cells = Array(gridSize * gridSize).fill(0);
    for (const tile of document.querySelectorAll('.tile')) {
      const value = Number(tile.textContent);
      const left = tile.style.left.match(/\+ (\d+) \*/);
      const top = tile.style.top.match(/\+ (\d+) \*/);
      if (!left || !top) continue;
      cells[Number(top[1]) * gridSize + Number(left[1])] = value;
    }
    return cells;
  }, size);
}

const browser = await chromium.launch({ executablePath: edge, headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });

const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(message.text());
});

await page.goto('http://127.0.0.1:5173/#/play?mode=challenge&size=3', {
  waitUntil: 'networkidle',
});
await page.waitForTimeout(3300);

for (let question = 1; question <= 5; question += 1) {
  const board = await readBoard(page, 3);
  const moves = solve(board, 3);
  console.log(`question ${question}: ${moves.length} moves`);

  for (const value of moves) {
    await page.getByRole('button', { name: `数字 ${value}`, exact: true }).click();
    await page.waitForTimeout(40);
  }

  await page.getByText('完成！').waitFor({ timeout: 5000 });
  const scoreText = await page.locator('.result-score').textContent();
  console.log(`question ${question}: ${scoreText}`);

  const next = page.getByRole('button', {
    name: question === 5 ? '查看本局结果' : '下一题',
  });
  await next.click();

  if (question < 5) await page.waitForTimeout(3300);
}

await page.getByText(/本局得分/).waitFor({ timeout: 5000 });
const heading = await page.locator('h1').textContent();
const stored = await page.evaluate(() => {
  const raw = localStorage.getItem('numslide:sessions:v1');
  const sessions = raw ? JSON.parse(raw) : [];
  return {
    count: sessions.length,
    score: sessions[0]?.score,
    questions: sessions[0]?.questions?.length,
    steps: sessions[0]?.totalSteps,
  };
});

console.log(JSON.stringify({ heading, stored, errors }, null, 2));
await page.screenshot({ path: '.shots/result-mobile.png' });
await browser.close();
