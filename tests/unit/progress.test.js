import { expect, test } from 'vitest';
import { NEW_HERO, getLevel, median } from '../../src/hooks/useStats';
import { createBackup, readBackup } from '../../src/utils/backup';

const HEROES = ['all', 'raph', 'leo'];
const withStars = (stars, extra) => ({
  ...NEW_HERO,
  modeStats: { addition: { attempted: 200, correct: 150, stars } },
  ...extra,
});

test.each([
  [0, 'easy', 'easy'],
  [9, 'easy', 'easy'],
  [10, 'easy', 'medium'],
  [25, 'easy', 'hard'],
  [0, 'medium', 'medium'],
  [10, 'medium', 'medium'],
  [25, 'medium', 'hard'],
  [0, 'hard', 'hard'],
])('%i stars, starting at %s, plays %s', (stars, startLevel, expected) => {
  expect(getLevel(withStars(stars, { startLevel }), 'addition')).toBe(expected);
});

test('the typical time ignores one very slow answer', () => {
  expect(median([3000, 4000, 900000])).toBe(4000);
  expect(median([])).toBe(0);
});

const raph = {
  ...withStars(7, { startLevel: 'medium', challengeBests: { 'addition:easy': 9 } }),
  stats: { ...NEW_HERO.stats, totalStars: 12, lastPlayed: '2026-12-23T10:00:00.000Z', lastPlayDate: '2026-12-23' },
  sessions: [{ date: '2026-12-23T10:00:00.000Z', problems: 5, correct: 4, modes: ['addition'] }],
  trail: { current: 'add-10', steps: { 'add-5': { walks: 3, good: 2, passed: true } } },
};
const answer = {
  at: 1, hero: 'raph', mode: 'addition', level: 'easy', question: '1 + 2 = 3', given: 3, ok: true, ms: 900, challenge: false,
};
const saved = { heroId: 'raph', heroes: { raph, leo: NEW_HERO }, answers: [answer] };

test('a backup comes back exactly as it was saved', () => {
  expect(readBackup(createBackup(saved), HEROES)).toEqual({ ...saved, savedAt: expect.any(Number) });
});

test.each(['', 'hello', 'null', '[]', '{}', '{"app":"other","version":1,"savedAt":1,"heroes":{"all":{}}}'])(
  'rejects a file that is not a backup: %s',
  (text) => expect(readBackup(text, HEROES)).toBeNull()
);

test('rejects a backup with no known heroes', () => {
  expect(readBackup(createBackup({ ...saved, heroes: { nobody: raph } }), HEROES)).toBeNull();
});

test('drops damaged values but keeps the rest', () => {
  const damaged = {
    ...raph,
    stats: { ...raph.stats, totalScore: 'lots', lastPlayed: 'whenever' },
    modeStats: { addition: null, groups: { attempted: 3, correct: {}, stars: 1 } },
    sessions: [null, { date: 'bad' }, ...raph.sessions],
    startLevel: 'impossible',
    trail: { current: 'gone', steps: { 'add-5': { walks: -1, good: 1, passed: 'yes' }, next: 4, other: {} } },
  };
  const { heroes, heroId, answers } = readBackup(
    createBackup({ heroId: 'nobody', heroes: { raph: damaged }, answers: [answer, null, { ...answer, question: {} }] }),
    HEROES
  );
  expect(heroId).toBe('raph');
  expect(answers).toEqual([answer]);
  expect(heroes.raph.stats).toEqual({ ...raph.stats, totalScore: 0, lastPlayed: null });
  expect(heroes.raph.modeStats).toEqual({
    addition: { attempted: 0, correct: 0, stars: 0 },
    groups: { attempted: 3, correct: 0, stars: 1 },
  });
  expect(heroes.raph.sessions).toEqual(raph.sessions);
  expect(heroes.raph.startLevel).toBe('easy');
  expect(heroes.raph.trail).toEqual({ current: null, steps: { 'add-5': { walks: 0, good: 1, passed: false } } });
});
