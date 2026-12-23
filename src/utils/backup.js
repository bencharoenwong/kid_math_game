import { readTrail } from '../data/trail';
import { INITIAL_STATS, LEVELS, NEW_HERO } from '../hooks/useStats';

const APP = 'math-heroes';
const VERSION = 1;

/** Everything needed to put progress back, as text for a file. */
export const createBackup = ({ heroId, heroes, answers }) =>
  JSON.stringify({ app: APP, version: VERSION, savedAt: Date.now(), heroId, heroes, answers });

const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
const isCount = (value) => Number.isFinite(value) && value >= 0;
const isDate = (value) => typeof value === 'string' && !Number.isNaN(Date.parse(value));
const object = (value) => (isObject(value) ? value : {});
const list = (value) => (Array.isArray(value) ? value.filter(isObject) : []);

/** `defaults`, with each value replaced by the one in `saved` if that passes `isValid`. */
const pick = (defaults, saved, isValid) =>
  Object.fromEntries(
    Object.entries(defaults).map(([key, value]) => [key, isValid(object(saved)[key]) ? saved[key] : value])
  );

const DATE_STATS = { lastPlayed: null, lastPlayDate: null };
const EMPTY_MODE = { attempted: 0, correct: 0, stars: 0 };

const readHero = (saved) => ({
  stats: { ...pick(INITIAL_STATS, saved.stats, isCount), ...pick(DATE_STATS, saved.stats, isDate) },
  modeStats: Object.fromEntries(
    Object.entries(object(saved.modeStats)).map(([mode, counts]) => [mode, pick(EMPTY_MODE, counts, isCount)])
  ),
  sessions: list(saved.sessions).filter((s) => isDate(s.date) && isCount(s.problems) && isCount(s.correct)),
  challengeBests: Object.fromEntries(Object.entries(object(saved.challengeBests)).filter(([, best]) => isCount(best))),
  trail: readTrail(saved.trail),
  ...pick(
    {
      startLevel: NEW_HERO.startLevel,
      longAdditionLevel: NEW_HERO.longAdditionLevel,
      challengeLevel: NEW_HERO.challengeLevel,
    },
    saved,
    (level) => LEVELS.includes(level)
  ),
});

/**
 * Read a backup file. Returns { savedAt, heroId, heroes, answers }, or null if
 * the text isn't one. Damaged values are dropped, because a bad one saved on the
 * device could stop the game from opening.
 */
export function readBackup(text, knownHeroIds) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isObject(data) || data.app !== APP || data.version !== VERSION || !isCount(data.savedAt)) return null;

  const heroes = Object.fromEntries(
    Object.entries(object(data.heroes))
      .filter(([id, hero]) => knownHeroIds.includes(id) && isObject(hero))
      .map(([id, hero]) => [id, readHero(hero)])
  );
  const heroIds = Object.keys(heroes);
  if (heroIds.length === 0) return null;

  return {
    savedAt: data.savedAt,
    heroId: heroIds.includes(data.heroId) ? data.heroId : heroIds[0],
    heroes,
    answers: list(data.answers).filter(
      ({ at, hero, mode, question, given, ms }) =>
        [at, given, ms].every(isCount) && [hero, mode, question].every((value) => typeof value === 'string')
    ),
  };
}
