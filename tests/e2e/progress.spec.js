import { readFile } from 'node:fs/promises';
import { atHome, button, chooseHero, expect, oldProgress, saved, savedHero, seed, test, tile } from './helpers';

const openDashboard = (page) => page.getByText('Parent Dashboard').click();
const chooseBackup = (page, text) =>
  page.locator('input[type=file]').setInputFiles({ name: 'backup.txt', mimeType: 'text/plain', buffer: Buffer.from(text) });

test('stars from before heroes had their own go to the hero who was selected', async ({ page }) => {
  const old = oldProgress(10);
  await seed(page, { ...old, mathGame_character: 'raph', mathGame_longAdditionLevel: 'medium' });
  await page.goto('');
  await atHome(page);
  const heroes = await saved(page, 'mathGame_heroes');
  expect(Object.keys(heroes)).toEqual(['raph']);
  expect(heroes.raph).toMatchObject({
    stats: old.mathGame_stats,
    modeStats: old.mathGame_modeStats,
    sessions: old.mathGame_sessions,
    longAdditionLevel: 'medium',
  });
});

test('each hero has their own stars and starting level', async ({ page }) => {
  await seed(page, oldProgress(10));
  await page.goto('');
  await chooseHero(page, /Leonardo/);
  await expect(tile(page, 'Addition')).toContainText('🥉');
  await openDashboard(page);
  await button(page, 'Hard').click();
  await page.goBack();
  await expect(tile(page, 'Addition')).toContainText('🥇');
  await chooseHero(page, /All Turtles/);
  await expect(tile(page, 'Addition')).toContainText('🥈');
});

test('a backup restores every hero on another device', async ({ page, browser }) => {
  await seed(page, { ...oldProgress(10), mathGame_character: 'raph' });
  await page.goto('');
  await openDashboard(page);
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: /Back up/ }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toMatch(/^math-heroes-backup-\d{4}-\d\d-\d\d\.txt$/);
  const text = await readFile(await download.path(), 'utf8');

  const other = await browser.newPage({ serviceWorkers: 'block' });
  await other.goto(page.url());
  await openDashboard(other);
  await chooseBackup(other, text);
  await expect(other.getByText('Raphael ⭐ 70')).toBeVisible();

  await button(other, 'Cancel').click();
  expect(await saved(other, 'mathGame_heroes')).toEqual({});

  await chooseBackup(other, text);
  await button(other, 'Replace').click();
  await expect(other.getByText('Progress restored!')).toBeVisible();
  await other.reload();
  await expect(other.getByRole('button', { name: /Playing as/ })).toContainText('Raphael');
  expect(await savedHero(other, 'raph')).toEqual(await savedHero(page, 'raph'));
  await other.close();
});

test('phones get the share sheet, and closing it does nothing', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.canShare = () => true;
    navigator.share = async ({ files }) => {
      window.sharedName = files[0].name;
      throw new DOMException('closed', 'AbortError');
    };
  });
  let downloads = 0;
  page.on('download', () => { downloads += 1; });
  await page.goto('');
  await openDashboard(page);
  await page.getByRole('button', { name: /Back up/ }).click();
  await expect.poll(() => page.evaluate(() => window.sharedName)).toMatch(/^math-heroes-backup/);
  expect(downloads).toBe(0);
});

test('a file that is not a backup changes nothing', async ({ page }) => {
  await seed(page, oldProgress(10));
  await page.goto('');
  const before = await saved(page, 'mathGame_heroes');
  await openDashboard(page);
  await chooseBackup(page, 'my shopping list');
  await expect(page.getByText(/isn't a Math Heroes backup/)).toBeVisible();
  expect(await saved(page, 'mathGame_heroes')).toEqual(before);
});
