import { finishWalk } from '../data/trail';
import { readStored, useLocalStorage } from './useLocalStorage';

export const INITIAL_STATS = {
  totalStars: 0,
  totalScore: 0,
  bestStreak: 0,
  lastPlayed: null,
  totalProblems: 0,
  totalCorrect: 0,
  totalTimeSeconds: 0,
  dailyStreak: 0,
  lastPlayDate: null,
};
const EMPTY_MODE = { attempted: 0, correct: 0, stars: 0 };
export const NEW_HERO = {
  stats: INITIAL_STATS,
  modeStats: {}, // by mode id: { attempted, correct, stars }
  sessions: [], // newest first
  challengeBests: {}, // by "mode:level"
  startLevel: 'easy', // set by a parent
  longAdditionLevel: 'easy',
  challengeLevel: 'easy',
  trail: { current: null, steps: {} }, // Number Trail, read with getTrail
};
export const LEVELS = ['easy', 'medium', 'hard'];
export const STAR_EVERY = 5; // correct answers in a row
const POINTS_PER_CORRECT = 10;
const MAX_SESSIONS = 30;
const MAX_ANSWERS = 2000;

export const percent = (correct, attempted) =>
  attempted > 0 ? Math.round((correct / attempted) * 100) : 0;

/** The middle value. One very slow answer doesn't skew it, unlike an average. */
export function median(numbers) {
  if (numbers.length === 0) return 0;
  const sorted = [...numbers].sort((a, b) => a - b);
  const middle = sorted.length >> 1;
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

/** YYYY-MM-DD in the player's own time zone, so the day changes at their midnight. */
export function localDate(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

const daysBetween = (from, to) => Math.round((new Date(to) - new Date(from)) / 86400000);

function nextDailyStreak({ dailyStreak, lastPlayDate }, today) {
  if (!lastPlayDate) return 1;
  const days = daysBetween(lastPlayDate, today);
  if (days <= 0) return dailyStreak || 1;
  return days === 1 ? dailyStreak + 1 : 1;
}

const playedToday = (prev) => {
  const today = localDate();
  return {
    lastPlayed: new Date().toISOString(),
    lastPlayDate: today,
    dailyStreak: nextDailyStreak(prev, today),
  };
};

/**
 * Progress used to be shared by all heroes, under separate keys. Give it to the
 * hero who was selected then. The old keys are left alone as a backup.
 */
function loadSharedProgress() {
  const stats = readStored('mathGame_stats');
  if (!stats) return {};
  const heroId = readStored('mathGame_character') ?? 'all';
  return {
    [heroId]: {
      ...NEW_HERO,
      stats: { ...INITIAL_STATS, ...stats },
      modeStats: readStored('mathGame_modeStats') ?? {},
      sessions: readStored('mathGame_sessions') ?? [],
      longAdditionLevel: readStored('mathGame_longAdditionLevel') ?? 'easy',
    },
  };
}

export const getModeStats = (progress, modeId) => progress.modeStats[modeId] || EMPTY_MODE;

export const getChallengeBest = (progress, modeId, level) => progress.challengeBests[`${modeId}:${level}`];

/** Stars earned in a game unlock harder questions there, from the hero's starting level up. */
export function getLevel(progress, modeId) {
  if (modeId === 'longaddition') return progress.longAdditionLevel; // picked in the game
  const { stars } = getModeStats(progress, modeId);
  const earned = stars >= 25 ? 2 : stars >= 10 ? 1 : 0;
  return LEVELS[Math.max(earned, LEVELS.indexOf(progress.startLevel))];
}

/** Every hero's progress, and a log of answers, kept in localStorage. */
export function useStats() {
  const [heroes, setHeroes] = useLocalStorage('mathGame_heroes', loadSharedProgress);
  // Newest first: { at, hero, mode, level, question, given, ok, ms, challenge }
  const [answers, setAnswers] = useLocalStorage('mathGame_answers', []);

  const progressOf = (heroId) => heroes[heroId] || NEW_HERO;

  /** Merge what `change(progress)` returns into a hero's progress. */
  const update = (heroId, change) =>
    setHeroes((prev) => {
      const progress = prev[heroId] || NEW_HERO;
      return { ...prev, [heroId]: { ...progress, ...change(progress) } };
    });

  /** Save levels picked by hand: startLevel, longAdditionLevel or challengeLevel. */
  const saveSettings = (heroId, settings) => update(heroId, () => settings);

  const recordAttempt = (heroId, modeId, isCorrect, streak, starEarned) => {
    const correct = isCorrect ? 1 : 0;
    const star = starEarned ? 1 : 0;
    update(heroId, (progress) => {
      const { stats, modeStats } = progress;
      const mode = getModeStats(progress, modeId);
      return {
        modeStats: {
          ...modeStats,
          [modeId]: {
            attempted: mode.attempted + 1,
            correct: mode.correct + correct,
            stars: mode.stars + star,
          },
        },
        stats: {
          ...stats,
          totalScore: stats.totalScore + correct * POINTS_PER_CORRECT,
          totalStars: stats.totalStars + star,
          totalProblems: stats.totalProblems + 1,
          totalCorrect: stats.totalCorrect + correct,
          bestStreak: Math.max(stats.bestStreak, streak),
          ...playedToday(stats),
        },
      };
    });
  };

  const logAnswer = (entry) =>
    setAnswers((prev) => [{ at: Date.now(), ...entry }, ...prev].slice(0, MAX_ANSWERS));

  /** Save a finished challenge. Returns true if it's a new best. */
  const recordChallenge = (heroId, modeId, level, correct) => {
    const isRecord = correct > (getChallengeBest(progressOf(heroId), modeId, level) || 0);
    update(heroId, ({ stats, challengeBests }) => ({
      stats: { ...stats, ...playedToday(stats) },
      challengeBests: isRecord ? { ...challengeBests, [`${modeId}:${level}`]: correct } : challengeBests,
    }));
    return isRecord;
  };

  /** Save a finished Number Trail walk. */
  const recordWalk = (heroId, stepId, score) =>
    update(heroId, (progress) => ({ trail: finishWalk(progress, stepId, score) }));

  /** Called when a game ends: { problems, correct, modes, seconds } */
  const saveSession = (heroId, { seconds, ...session }) =>
    update(heroId, ({ stats, sessions }) => ({
      stats: { ...stats, totalTimeSeconds: stats.totalTimeSeconds + seconds },
      sessions:
        session.problems > 0
          ? [{ date: new Date().toISOString(), ...session }, ...sessions].slice(0, MAX_SESSIONS)
          : sessions,
    }));

  /** Replace everything, from a backup. */
  const restore = (backup) => {
    setHeroes(backup.heroes);
    setAnswers(backup.answers);
  };

  return {
    heroes, answers, progressOf, saveSettings, recordAttempt, logAnswer, recordChallenge, recordWalk, saveSession, restore,
  };
}
