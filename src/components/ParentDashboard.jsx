import { localDate, percent } from '../hooks/useStats';
import { BADGES, MODES } from '../modes';
import { formatSeconds, formatWhen } from './AnswerLog';
import { Page } from './ui';

function formatTime(totalSeconds = 0) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

function buildReport({ stats, sessions, answers, getModeStats }) {
  const modeLines = MODES.map(({ id, label }) => {
    const { correct, attempted, stars } = getModeStats(id);
    return `${label}: ${correct}/${attempted} (${percent(correct, attempted)}%) - ${stars} stars`;
  });
  const sessionLines = sessions.slice(0, 10).map(({ date, correct, problems }) =>
    `${new Date(date).toLocaleDateString()}: ${correct}/${problems} (${percent(correct, problems)}%)`
  );
  const answerLines = answers.map(({ at, question, given, ok, ms }) =>
    `${formatWhen(at)}: ${ok ? 'right' : `wrong (answered ${given})`}, ${formatSeconds(ms)} - ${question}`
  );
  return [
    'Math Heroes Progress Report',
    `Generated: ${new Date().toLocaleDateString()}`,
    '',
    'OVERALL STATS',
    '-------------',
    `Total Stars: ${stats.totalStars}`,
    `Total Score: ${stats.totalScore}`,
    `Best Streak: ${stats.bestStreak}`,
    `Daily Streak: ${stats.dailyStreak} days`,
    `Total Time Played: ${formatTime(stats.totalTimeSeconds)}`,
    `Overall Accuracy: ${percent(stats.totalCorrect, stats.totalProblems)}%`,
    '',
    'BY GAME MODE',
    '------------',
    ...modeLines,
    '',
    'RECENT SESSIONS',
    '---------------',
    ...sessionLines,
    '',
    'ANSWERS',
    '-------',
    ...answerLines,
  ].join('\n');
}

function download(filename, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export default function ParentDashboard({ stats, sessions, answers, getModeStats, levelOf, onOpenLog, onBack }) {
  const tiles = [
    ['Stars', stats.totalStars, 'text-yellow-400'],
    ['Score', stats.totalScore, 'text-green-400'],
    ['Day Streak', stats.dailyStreak, 'text-purple-400'],
    ['Accuracy', `${percent(stats.totalCorrect, stats.totalProblems)}%`, 'text-blue-400'],
    ['Best Streak', stats.bestStreak, 'text-orange-400'],
    ['Time', formatTime(stats.totalTimeSeconds), 'text-pink-400'],
  ];
  const exportReport = () =>
    download(`math-heroes-progress-${localDate()}.txt`, buildReport({ stats, sessions, answers, getModeStats }));

  return (
    <Page className="from-gray-900 to-gray-900">
      <div className="w-full flex justify-between items-center mb-3">
        <button onClick={onBack} className="bg-gray-700 text-white px-4 min-h-11 rounded-full font-bold">← Back</button>
        <h1 className="text-xl font-bold text-green-400">Progress</h1>
        <button onClick={exportReport} className="bg-blue-600 text-white px-3 min-h-11 rounded-full text-sm font-bold">
          📥 Export
        </button>
      </div>

      <section className="w-full bg-gray-800 rounded-2xl p-3 mb-3 border border-gray-700">
        <h2 className="font-bold text-green-400 mb-2">Overall Stats</h2>
        <div className="grid grid-cols-3 gap-2 text-center">
          {tiles.map(([label, value, color]) => (
            <div key={label} className="bg-gray-700/50 p-2 rounded-xl">
              <div className={`text-xl font-bold ${color}`}>{value}</div>
              <div className="text-gray-300 text-xs">{label}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="w-full bg-gray-800 rounded-2xl p-3 border border-gray-700">
        <div className="flex justify-between items-center mb-1">
          <h2 className="font-bold text-green-400">By Game Mode</h2>
          <span className="text-xs text-gray-300">🥉 easy 🥈 medium 🥇 hard</span>
        </div>
        {MODES.map(({ id, label, theme }) => {
          const { correct, attempted } = getModeStats(id);
          return (
            <div key={id} className="flex justify-between py-1 border-b border-gray-700 last:border-b-0">
              <span className={`font-medium ${theme.stat}`}>{BADGES[levelOf(id)]} {label}</span>
              <span className="text-sm text-gray-300">
                {correct}/{attempted} <span className="text-gray-400">({percent(correct, attempted)}%)</span>
              </span>
            </div>
          );
        })}
      </section>

      <button onClick={onOpenLog} className="w-full mt-3 bg-green-700 text-white min-h-11 rounded-full font-bold">
        📝 Answer log and times
      </button>
    </Page>
  );
}
