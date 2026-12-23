import { BADGES, MODES, TRAIL } from '../modes';
import { Page, Pill } from './ui';

function lastPlayedText(lastPlayed) {
  const days = Math.floor((Date.now() - new Date(lastPlayed)) / 86400000);
  if (days <= 0) return 'today';
  return days === 1 ? 'yesterday' : `${days} days ago`;
}

const Toggle = ({ on, onClick, icon, label }) => (
  <button
    aria-pressed={on}
    onClick={onClick}
    className={`px-2 min-h-12 rounded-2xl text-xs font-bold whitespace-nowrap ${on ? 'bg-green-700 text-white' : 'bg-gray-600 text-gray-100'}`}
  >
    <div className="text-lg leading-5" aria-hidden="true">{icon}</div>
    {label} {on ? 'on' : 'off'}
  </button>
);

const Tile = ({ label, icon, badge, color, onClick }) => (
  <button
    onClick={onClick}
    className={`relative bg-gradient-to-br px-1 py-[clamp(0.4rem,1.4dvh,1.25rem)] rounded-3xl shadow-xl active:scale-95 transition border-4 ${color}`}
  >
    <span className="absolute top-1.5 right-2.5 text-lg">{badge}</span>
    <div className="text-3xl">{icon}</div>
    <div className="font-bold text-white text-sm">{label}</div>
  </button>
);

export default function Home({
  stats, character, levelOf, soundOn, onToggleSound, readAloudOn, onToggleReadAloud, onOpen,
}) {
  return (
    <Page className="from-gray-800 to-gray-900">
      <div className="flex-1 w-full flex flex-col items-center justify-evenly gap-2 text-center">
        <div>
          <h1 className="text-3xl font-bold text-green-400">🐢 Math Heroes 🐢</h1>
          {stats.lastPlayed && (
            <p className="text-green-300 text-xs">
              Last played {lastPlayedText(stats.lastPlayed)}
              {stats.bestStreak > 0 && ` · Best streak: ${stats.bestStreak} 🔥`}
            </p>
          )}
        </div>

        <div className="w-full flex gap-2">
          <button
            onClick={() => onOpen('character')}
            className="flex-1 min-h-12 px-3 rounded-2xl bg-gray-700 border-2 border-green-500 text-white text-left flex items-center gap-2"
          >
            <span className="text-2xl">{character.emoji}</span>
            <span className="flex-1 leading-tight whitespace-nowrap">
              <span className="block text-xs text-green-300">Playing as</span>
              <span className="font-bold">{character.name}</span>
            </span>
            <span className="text-xs text-green-300" aria-hidden="true">▼</span>
          </button>
          <Toggle on={soundOn} onClick={onToggleSound} icon={soundOn ? '🔊' : '🔇'} label="Sound" />
          <Toggle on={readAloudOn} onClick={onToggleReadAloud} icon="🗣️" label="Read" />
        </div>

        <div className="flex justify-center gap-2">
          <Pill icon="⭐" color="yellow">{stats.totalStars}</Pill>
          <Pill icon="🎯" color="green">{stats.totalScore}</Pill>
          {stats.dailyStreak > 0 && <Pill icon="📅" color="purple">{stats.dailyStreak}d</Pill>}
        </div>

        <div className="grid grid-cols-3 sideways:grid-cols-5 gap-2 w-full">
          <Tile label={TRAIL.label} icon={TRAIL.icon} color={TRAIL.theme.tile} onClick={() => onOpen(TRAIL.id)} />
          {MODES.map(({ id, label, icon, theme }) => (
            <Tile key={id} {...{ label, icon }} badge={BADGES[levelOf(id)]} color={theme.tile} onClick={() => onOpen(id)} />
          ))}
          <Tile
            label="Challenge"
            icon="⏱️"
            color="from-indigo-500 to-indigo-700 border-indigo-300"
            onClick={() => onOpen('challenge')}
          />
        </div>

        <p className="text-green-300 text-sm sideways:hidden">Get 5 in a row to earn a star! ⭐</p>
        <button onClick={() => onOpen('parent')} className="text-gray-300 text-sm underline min-h-11 px-4">
          Parent Dashboard
        </button>
      </div>
    </Page>
  );
}
