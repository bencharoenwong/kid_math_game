import { MODES, atHome, button, expect, goHome, oldProgress, seed, test, tile } from './helpers';

const QUESTIONS = 12;

const expectNoScroll = async (page) => {
  const extra = await page.locator('main').evaluate((e) => [e.scrollHeight - e.clientHeight, e.scrollWidth - e.clientWidth]);
  expect(extra).toEqual([0, 0]);
};

for (const [level, stars] of [['easy', 0], ['medium', 10], ['hard', 25]]) {
  test(`every game fits without scrolling (${level})`, async ({ page }) => {
    await seed(page, oldProgress(stars));
    await page.goto('');
    await atHome(page);
    await expectNoScroll(page);
    for (const [id, label] of Object.entries(MODES)) {
      await tile(page, label).click();
      if (id === 'longaddition') {
        for (const name of ['Carry once', 'Carry twice', 'No carrying']) {
          await button(page, name).click();
          await expectNoScroll(page);
        }
        // The longest messages: carrying, then fixing a wrong answer
        await button(page, 'Carry twice').click();
        for (let i = 0; i < 5; i++) {
          await button(page, '9').click();
          await expectNoScroll(page);
        }
        await button(page, 'Check').click();
        await expect(page.getByText(/^Fix the/)).toBeVisible();
        await expectNoScroll(page);
        await goHome(page);
        continue;
      }
      for (let i = 0; i < QUESTIONS; i++) {
        await expectNoScroll(page);
        if (id === 'patterns') {
          await page.locator('[data-option]').first().click();
        } else {
          await button(page, '1').click();
          await button(page, 'Check').click();
        }
        await expectNoScroll(page);
        await page.getByRole('button', { name: /Next/ }).click();
      }
      await goHome(page);
    }
    await tile(page, 'Challenge').click();
    await expectNoScroll(page);
  });
}
