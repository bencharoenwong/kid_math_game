import { BADGES, MODES } from '../modes';
import { Page, Pill } from './ui';

function lastPlayedText(lastPlayed) {
  const days = Math.floor((Date.now() - new Date(lastPlayed)) / 86400000);
  if (days <= 0) return 'today';
  return days === 1 ? 'yesterday' : `${days} days ago`;
}

const Toggle = ({ on, onClick, children }) => (
  <button
    aria-pressed={on}
    onClick={onClick}
    className={`px-3 py-1.5 rounded-full text-sm ${on ? 'bg-green-700 text-white' : 'bg-gray-600 text-gray-200'}`}
  >
    {children}
  </button>
);

const Tile = ({ label, icon, badge, color, onClick }) => (
  <button
    onClick={onClick}
    className={`relative bg-gradient-to-br px-3 py-[clamp(0.4rem,1.4dvh,1.25rem)] rounded-3xl shadow-xl active:scale-95 transition border-4 ${color}`}
  >
    <span className="absolute top-1.5 right-2.5 text-lg">{badge}</span>
    <div className="text-3xl">{icon}</div>
    <div className="font-bold text-white">{label}</div>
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
          <button onClick={() => onOpen('character')} className="text-gray-300 text-sm py-1">
            Playing as: {character.emoji} {character.name}
          </button>
          {stats.lastPlayed && (
            <p className="text-green-300 text-xs">
              Last played {lastPlayedText(stats.lastPlayed)}
              {stats.bestStreak > 0 && ` · Best streak: ${stats.bestStreak} 🔥`}
            </p>
          )}
        </div>

        <div className="flex justify-center gap-2">
          <Pill icon="⭐" color="yellow">{stats.totalStars}</Pill>
          <Pill icon="🎯" color="green">{stats.totalScore}</Pill>
          {stats.dailyStreak > 0 && <Pill icon="📅" color="purple">{stats.dailyStreak}d</Pill>}
        </div>

        <div className="flex gap-2">
          <Toggle on={soundOn} onClick={onToggleSound}>{soundOn ? '🔊 Sound' : '🔇 Muted'}</Toggle>
          <Toggle on={readAloudOn} onClick={onToggleReadAloud}>🗣️ Read aloud {readAloudOn ? 'on' : 'off'}</Toggle>
        </div>

        <div className="grid grid-cols-2 gap-2.5 w-full">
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

        <p className="text-green-300 text-sm">Get 5 in a row to earn a star! ⭐</p>
        <button onClick={() => onOpen('parent')} className="text-gray-400 text-sm underline py-1">
          Parent Dashboard
        </button>
      </div>
    </Page>
  );
}
