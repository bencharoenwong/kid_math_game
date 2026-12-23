import { test as base, expect } from '@playwright/test';

/** Fails any test in which the page throws an error. */
export const test = base.extend({
  page: async ({ page }, use) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await use(page);
    expect(errors).toEqual([]);
  },
});
export { expect };

export const MODES = {
  addition: 'Addition',
  subtraction: 'Subtraction',
  longaddition: 'Big Addition',
  multiplication: 'Multiply',
  groups: 'Groups',
  skipcount: 'Skip Count',
  patterns: 'Patterns',
};

export const button = (page, name) => page.getByRole('button', { name, exact: true });

/** A home-screen tile, by its label. */
export const tile = (page, label) => page.getByRole('button').filter({ has: page.getByText(label, { exact: true }) });

export const title = (page, name) => page.getByRole('heading', { level: 1, name });
export const atHome = (page) => expect(title(page, /Math Heroes/)).toBeVisible();

export async function goHome(page) {
  await button(page, 'Home').click();
  await atHome(page);
}

export async function chooseHero(page, name) {
  await page.getByRole('button', { name: /Playing as/ }).click();
  await page.getByRole('button', { name }).click();
  await atHome(page);
}

export async function type(page, number) {
  for (const digit of String(number)) await button(page, digit).click();
  await button(page, 'Check').click();
}

/** Work out the answer to the sum on screen. */
export async function readAnswer(page) {
  const [, a, symbol, b] = (await page.getByText(/^\d+ [+−×] \d+ = \?$/).textContent()).match(/(\d+) (.) (\d+)/);
  if (symbol === '+') return Number(a) + Number(b);
  return symbol === '−' ? a - b : a * b;
}

export const saved = (page, key) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
export const savedHero = async (page, id = 'all') => (await saved(page, 'mathGame_heroes'))[id];

/** Set saved values before the game loads. */
export const seed = (page, values) =>
  page.addInitScript((entries) => {
    if (sessionStorage.seeded) return; // only for the first load
    sessionStorage.seeded = 'yes';
    for (const [key, value] of Object.entries(entries)) localStorage.setItem(key, JSON.stringify(value));
  }, values);

/** Saved data as the first released version stored it, before heroes had their own progress. */
export const oldProgress = (stars) => ({
  mathGame_stats: {
    totalStars: stars * 7, totalScore: 3000, bestStreak: 9, lastPlayed: new Date().toISOString(), totalProblems: 90,
    totalCorrect: 80, totalTimeSeconds: 99, dailyStreak: 3, lastPlayDate: '2026-12-21',
  },
  mathGame_modeStats: Object.fromEntries(
    Object.keys(MODES).map((id) => [id, { attempted: stars * 6, correct: stars * 5, stars }])
  ),
  mathGame_sessions: [{ date: '2026-12-21T10:00:00.000Z', problems: 5, correct: 5, modes: ['addition'] }],
});
