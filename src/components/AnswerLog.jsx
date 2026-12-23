import { useState } from 'react';
import { median, percent } from '../hooks/useStats';
import { MODES } from '../modes';
import { CHARACTERS } from './CharacterSelect';
import { Page } from './ui';

const MAX_SHOWN = 100;
const EVERYONE = 'everyone';

export const formatSeconds = (ms) => `${(ms / 1000).toFixed(1)}s`;

export const formatWhen = (at) =>
  new Date(at).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

/** For parents: every answer, how long it took, and a summary for each game. */
export default function AnswerLog({ answers, onBack }) {
  const [heroId, setHeroId] = useState(EVERYONE);

  const heroes = CHARACTERS.filter(({ id }) => answers.some(({ hero }) => hero === id));
  const shown = answers.filter(({ hero }) => heroId === EVERYONE || hero === heroId);
  const summaries = MODES.map(({ id, label, theme }) => {
    const inMode = shown.filter(({ mode }) => mode === id);
    return {
      id,
      label,
      theme,
      attempted: inMode.length,
      correct: inMode.filter(({ ok }) => ok).length,
      typicalMs: median(inMode.map(({ ms }) => ms)),
    };
  }).filter(({ attempted }) => attempted > 0);

  return (
    <Page className="from-gray-900 to-gray-900">
      <div className="w-full flex items-center mb-3">
        <button onClick={onBack} className="bg-gray-700 text-white px-4 min-h-11 rounded-full font-bold">← Back</button>
        <h1 className="flex-1 text-center pr-20 text-xl font-bold text-green-400">Answer Log</h1>
      </div>

      {heroes.length > 1 && (
        <div className="w-full flex flex-wrap gap-2 mb-3">
          {[{ id: EVERYONE, name: 'Everyone', emoji: '👥' }, ...heroes].map(({ id, name, emoji }) => (
            <button
              key={id}
              aria-pressed={id === heroId}
              onClick={() => setHeroId(id)}
              className={`px-3 min-h-11 rounded-full text-sm ${id === heroId ? 'bg-green-700 text-white' : 'bg-gray-700 text-gray-200'}`}
            >
              {emoji} {name}
            </button>
          ))}
        </div>
      )}

      {answers.length === 0 && <p className="text-gray-300 mt-8">No answers yet. Play a game first!</p>}

      {summaries.length > 0 && (
        <section className="w-full bg-gray-800 rounded-2xl p-3 mb-3 border border-gray-700">
          <h2 className="font-bold text-green-400">Typical time per answer</h2>
          {summaries.map(({ id, label, theme, correct, attempted, typicalMs }) => (
            <div key={id} className="flex justify-between py-1.5 border-b border-gray-700 last:border-b-0">
              <span className={`font-medium ${theme.stat}`}>{label}</span>
              <span className="text-sm text-gray-300">
                <span className="text-gray-400">{percent(correct, attempted)}% of {attempted} right · </span>
                {formatSeconds(typicalMs)}
              </span>
            </div>
          ))}
        </section>
      )}

      {shown.length > 0 && (
        <section className="w-full bg-gray-800 rounded-2xl p-3 border border-gray-700">
          <h2 className="font-bold text-green-400">Latest answers</h2>
          {shown.slice(0, MAX_SHOWN).map(({ at, question, given, ok, ms, challenge }, i) => (
            <div key={i} className="flex justify-between gap-2 py-1.5 border-b border-gray-700 last:border-b-0">
              <div>
                <div className="text-gray-100">{ok ? '✅' : '❌'} {question}</div>
                {!ok && <div className="text-red-300 text-sm">Answered {given}</div>}
              </div>
              <div className="text-right text-sm whitespace-nowrap">
                <div className="text-gray-100">{challenge && '⏱️ '}{formatSeconds(ms)}</div>
                <div className="text-gray-400 text-xs">{formatWhen(at)}</div>
              </div>
            </div>
          ))}
        </section>
      )}
    </Page>
  );
}
