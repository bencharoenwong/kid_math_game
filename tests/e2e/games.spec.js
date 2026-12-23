import { atHome, button, chooseHero, expect, goHome, readAnswer, savedHero, saved, test, tile, title, type } from './helpers';

const next = (page) => page.getByRole('button', { name: /Next/ }).click();

test('answers count, and five in a row earns a star', async ({ page }) => {
  await page.goto('');
  await tile(page, 'Addition').click();
  await expect(button(page, 'Check')).toBeDisabled();

  const right = await readAnswer(page);
  await type(page, right + 1);
  await expect(page.getByText('Not quite!')).toBeVisible();
  await expect(page.getByText(`= ${right}`)).toBeVisible();

  for (let i = 0; i < 5; i++) {
    await next(page);
    await type(page, await readAnswer(page));
    await expect(page.getByText('Cowabunga!')).toBeVisible();
  }
  await expect(page.getByText('You earned a star!')).toBeVisible();
  expect((await savedHero(page)).modeStats.addition).toEqual({ attempted: 6, correct: 5, stars: 1 });
  expect(await saved(page, 'mathGame_answers')).toHaveLength(6);
});

test('answer time leaves out time with the phone locked', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-23T10:00:00') });
  await page.goto('');
  await page.clock.pauseAt(new Date('2026-12-23T10:01:00'));
  const setHidden = (hidden) =>
    page.evaluate((value) => {
      Object.defineProperty(document, 'hidden', { value, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    }, hidden);

  await tile(page, 'Addition').click();
  await page.clock.runFor(3000);
  await setHidden(true);
  await page.clock.runFor(300000);
  await setHidden(false);
  await page.clock.runFor(1000);
  await type(page, await readAnswer(page));
  const [{ ms }] = await saved(page, 'mathGame_answers');
  expect(Math.abs(ms - 4000)).toBeLessThan(100);
});

test('Big Addition: carry, get it wrong, fix it', async ({ page }) => {
  await page.goto('');
  await tile(page, 'Big Addition').click();
  await button(page, 'Carry twice').click();

  const column = (place) => page.getByTitle(place).locator('..');
  const digits = [];
  for (const place of ['ones', 'tens', 'hundreds']) {
    digits.push((await column(place).locator('[data-digit]').allTextContents()).map(Number));
  }
  const total = digits.reduce((sum, [a, b], i) => sum + (a + b) * 10 ** i, 0);
  const [ones, tens, hundreds] = String(total).split('').reverse().map(Number);

  // The boxes move on by themselves: ones, carry, tens, carry, hundreds
  for (const n of [(ones + 1) % 10, 1, tens, 1, hundreds]) await button(page, String(n)).click();
  await button(page, 'Check').click();
  await expect(page.getByText(/Fix the ones/)).toBeVisible();
  await button(page, String(ones)).click();
  await button(page, 'Check').click();
  await expect(page.getByText('You fixed it!')).toBeVisible();
  expect((await savedHero(page)).modeStats.longaddition).toEqual({ attempted: 1, correct: 0, stars: 0 });
});

test('a one-minute challenge ends on time and keeps a best score for each hero', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-23T10:00:00') });
  await page.goto('');
  await page.clock.pauseAt(new Date('2026-12-23T10:01:00'));
  await tile(page, 'Challenge').click();
  await page.getByRole('button', { name: /Subtraction/ }).click();
  for (let i = 0; i < 3; i++) await page.clock.runFor(800);

  for (let i = 0; i < 4; i++) {
    await page.clock.runFor(2000);
    await type(page, (await readAnswer(page)) + (i === 1 ? 1 : 0));
    if (i === 1) {
      await expect(page.getByText('Not quite!')).toBeVisible();
      await page.clock.runFor(1500);
    }
  }
  await page.clock.runFor(49000); // 58.5 of 60 seconds
  await expect(page.getByText('right out of')).toHaveCount(0);
  await page.clock.runFor(2000);
  await expect(page.getByText('New best!')).toBeVisible();
  await expect(page.getByText('right out of 4 · Best: 3')).toBeVisible();

  const { challengeBests, modeStats } = await savedHero(page);
  expect(challengeBests).toEqual({ 'subtraction:easy': 3 });
  expect(modeStats).toEqual({}); // challenges don't earn stars

  await goHome(page);
  await chooseHero(page, /Raphael/);
  await tile(page, 'Challenge').click();
  await expect(page.getByRole('button', { name: /Subtraction/ })).toContainText('Best: –');
});

test("the phone's Back button leaves a game, not the app", async ({ page }) => {
  await page.goto('');
  await tile(page, 'Groups').click();
  await page.goBack();
  await atHome(page);
  await page.getByText('Parent Dashboard').click();
  await page.getByText('Answer log and times').click();
  await expect(title(page, 'Answer Log')).toBeVisible();
  await page.goBack();
  await expect(title(page, 'Progress')).toBeVisible();
  await page.goBack();
  await atHome(page);
});
