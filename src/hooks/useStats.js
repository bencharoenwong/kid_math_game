import { useLocalStorage } from './useLocalStorage';

const INITIAL_STATS = {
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

const bestKey = (hero, mode, level) => `${hero}:${mode}:${level}`;

/** Progress for the whole game, kept in localStorage. */
export function useStats() {
  const [stats, setStats] = useLocalStorage('mathGame_stats', INITIAL_STATS);
  const [modeStats, setModeStats] = useLocalStorage('mathGame_modeStats', {});
  const [sessions, setSessions] = useLocalStorage('mathGame_sessions', []);
  // Newest first: { at, hero, mode, level, question, given, ok, ms, challenge }
  const [answers, setAnswers] = useLocalStorage('mathGame_answers', []);
  const [challengeBests, setChallengeBests] = useLocalStorage('mathGame_challengeBests', {});

  const getModeStats = (mode) => modeStats[mode] || EMPTY_MODE;

  const recordAttempt = (mode, isCorrect, streak, starEarned) => {
    const correct = isCorrect ? 1 : 0;
    const star = starEarned ? 1 : 0;

    setModeStats((prev) => {
      const old = prev[mode] || EMPTY_MODE;
      return {
        ...prev,
        [mode]: {
          attempted: old.attempted + 1,
          correct: old.correct + correct,
          stars: old.stars + star,
        },
      };
    });

    setStats((prev) => ({
      ...prev,
      totalScore: prev.totalScore + correct * POINTS_PER_CORRECT,
      totalStars: prev.totalStars + star,
      totalProblems: prev.totalProblems + 1,
      totalCorrect: prev.totalCorrect + correct,
      bestStreak: Math.max(prev.bestStreak, streak),
      ...playedToday(prev),
    }));
  };

  const logAnswer = (entry) =>
    setAnswers((prev) => [{ at: Date.now(), ...entry }, ...prev].slice(0, MAX_ANSWERS));

  const getChallengeBest = (hero, mode, level) => challengeBests[bestKey(hero, mode, level)];

  /** Save a finished challenge. Returns true if it's a new best. */
  const recordChallenge = (hero, mode, level, correct) => {
    setStats((prev) => ({ ...prev, ...playedToday(prev) }));
    const isRecord = correct > (getChallengeBest(hero, mode, level) || 0);
    if (isRecord) setChallengeBests((prev) => ({ ...prev, [bestKey(hero, mode, level)]: correct }));
    return isRecord;
  };

  /** Called when a game ends: { problems, correct, modes, seconds } */
  const saveSession = ({ seconds, ...session }) => {
    setStats((prev) => ({
      ...prev,
      totalTimeSeconds: (prev.totalTimeSeconds || 0) + seconds,
    }));
    if (session.problems > 0) {
      setSessions((prev) =>
        [{ date: new Date().toISOString(), ...session }, ...prev].slice(0, MAX_SESSIONS)
      );
    }
  };

  /** Stars earned in a mode unlock harder questions there. */
  const getDifficulty = (mode) => {
    const { stars } = getModeStats(mode);
    if (stars >= 25) return 'hard';
    if (stars >= 10) return 'medium';
    return 'easy';
  };

  return {
    stats, sessions, answers, getModeStats, recordAttempt, logAnswer, saveSession, getDifficulty,
    getChallengeBest, recordChallenge,
  };
}
