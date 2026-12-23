import { atHome, button, expect, goHome, readAnswer, saved, savedHero, seed, test, tile, title, type } from './helpers';

const next = (page) => page.getByRole('button', { name: /Next/ }).click();
const trailHero = (steps, extra) => ({
  mathGame_heroes: { all: { startLevel: 'easy', trail: { current: 'mix-20', steps }, ...extra } },
});

/** Seeded heroes need every saved field. */
const FULL = {
  stats: {
    totalStars: 0, totalScore: 0, bestStreak: 0, lastPlayed: null, totalProblems: 0, totalCorrect: 0,
    totalTimeSeconds: 0, dailyStreak: 0, lastPlayDate: null,
  },
  modeStats: {}, sessions: [], challengeBests: {}, longAdditionLevel: 'easy', challengeLevel: 'easy',
};

async function readTrailAnswer(page) {
  const friends = page.getByText(/^\d+ \+ \? = 10$/);
  if (await friends.count()) return 10 - parseInt(await friends.textContent(), 10);
  return readAnswer(page);
}

test('a new step starts with an example, and Back returns to the steps', async ({ page }) => {
  await page.goto('');
  await tile(page, 'Number Trail').click();
  await page.getByRole('button', { name: /Go: Count to 5/ }).click();
  await expect(page.getByText('Watch me first!')).toBeVisible();
  await button(page, 'My turn!').click();
  await expect(page.getByText('1/10')).toBeVisible();
  await button(page, '7').click();
  await expect(page.locator('[data-answer]')).toHaveText('7');
  await page.goBack();
  await expect(title(page, 'Number Trail')).toBeVisible();
  await goHome(page);
});

test('a miss gives a clue and comes back; a second great walk passes the step', async ({ page }) => {
  await seed(page, trailHero({ 'mix-20': { walks: 1, good: 1, passed: false } }, FULL));
  await page.goto('');
  await tile(page, 'Number Trail').click();
  await page.getByRole('button', { name: /Go: Mix it up/ }).click();

  const right = await readTrailAnswer(page);
  await type(page, right + 1);
  await expect(page.getByText(/Not yet/)).toBeVisible();
  await type(page, right);
  await expect(page.getByText('You fixed it!')).toBeVisible();
  for (let i = 0; i < 10; i++) {
    await next(page);
    if (i === 9) await expect(page.getByText('Again')).toBeVisible();
    await type(page, await readTrailAnswer(page));
  }
  await next(page);
  await expect(page.getByText('9 of 10 right first time')).toBeVisible();
  await expect(page.getByText('You know this step!')).toBeVisible();

  const hero = await savedHero(page);
  expect(hero.trail).toEqual({ current: 'tens-ones', steps: { 'mix-20': { walks: 2, good: 2, passed: true } } });
  expect(hero.modeStats).toEqual({ trail: { attempted: 10, correct: 9, stars: 1 } });
  expect(await saved(page, 'mathGame_answers')).toHaveLength(10);

  // The next step replaces this one, so Back goes to the steps and then home
  await page.getByRole('button', { name: /Try: Tens and ones/ }).click();
  await expect(title(page, 'Tens and ones')).toBeVisible();
  await button(page, 'Back').click();
  await expect(page.getByRole('button', { name: /14 ✓/ })).toBeVisible();
  await goHome(page);
  await page.getByRole('button', { name: 'Parent Dashboard' }).click();
  await expect(page.getByText('Number Trail is at step 15 of 22, Tens and ones.')).toBeVisible();
  await page.goBack();
  await atHome(page);
});

test('leaving after the tenth question keeps the walk', async ({ page }) => {
  await page.addInitScript(() => {
    window.said = [];
    window.speechSynthesis.speak = ({ text }) => window.said.push(text);
  });
  await seed(page, { ...trailHero({ 'mix-20': { walks: 1, good: 1, passed: false } }, FULL), mathGame_readAloudOn: true });
  await page.goto('');
  await tile(page, 'Number Trail').click();
  await page.getByRole('button', { name: /Go: Mix it up/ }).click();
  for (let i = 0; i < 9; i++) {
    await type(page, await readTrailAnswer(page));
    await next(page);
  }
  const right = await readTrailAnswer(page);
  await type(page, right + 1);
  await type(page, right);
  await next(page);

  // The missed tenth question comes straight back, and is read out again
  await expect(page.getByText('Again')).toBeVisible();
  const said = await page.evaluate(() => window.said);
  expect(said.at(-1)).toMatch(/^What is|makes 10/);
  await page.goBack();
  await expect(page.getByRole('button', { name: /14 ✓/ })).toBeVisible();
  expect((await savedHero(page)).trail.steps['mix-20']).toEqual({ walks: 2, good: 2, passed: true });
});

test('a double tap on an answer uses one try', async ({ page }) => {
  await seed(page, trailHero({ more: { walks: 1, good: 0, passed: false } }, FULL));
  await page.goto('');
  await tile(page, 'Number Trail').click();
  await page.locator('ol button').nth(4).click();
  const options = page.locator('[data-option]');
  await expect(options.first()).toBeEnabled();
  const [a, b] = (await options.allTextContents()).map(Number);
  await options.nth(a < b ? 0 : 1).dblclick();
  await expect(page.getByText(/Not yet/)).toBeVisible();
  await expect(options).toHaveCount(2);
});

test('every step fits without scrolling', async ({ page }) => {
  test.slow();
  const expectNoScroll = async () => {
    const extra = await page.locator('main').evaluate((e) => [e.scrollHeight - e.clientHeight, e.scrollWidth - e.clientWidth]);
    expect(extra, await page.locator('main').innerText()).toEqual([0, 0]);
  };
  await page.goto('');
  await tile(page, 'Number Trail').click();
  await expectNoScroll();
  const steps = page.locator('ol button');
  const count = await steps.count();
  expect(count).toBe(22);
  for (let i = 0; i < count; i++) {
    await steps.nth(i).click();
    await expectNoScroll();
    await button(page, 'My turn!').click();
    for (let question = 0; question < 3; question++) {
      await expectNoScroll();
      if (await page.locator('[data-option]').count()) {
        await page.locator('[data-option]').first().click();
        await expectNoScroll();
        if (await page.locator('[data-option]').count()) await page.locator('[data-option]').first().click();
      } else {
        // Wrong twice is the tallest screen: clue, message and then feedback
        for (let attempt = 0; attempt < 2; attempt++) {
          await type(page, 999);
          await expectNoScroll();
        }
      }
      await expectNoScroll();
      await next(page);
    }
    await button(page, 'Back').click();
  }
});
