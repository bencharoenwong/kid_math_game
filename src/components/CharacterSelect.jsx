import { Page } from './ui';

export const CHARACTERS = [
  { id: 'all', name: 'All Turtles', emoji: '🐢' },
  { id: 'raph', name: 'Raphael', emoji: '🔴' },
  { id: 'leo', name: 'Leonardo', emoji: '🔵' },
  { id: 'donnie', name: 'Donatello', emoji: '🟣' },
  { id: 'mikey', name: 'Michelangelo', emoji: '🟠' },
];

/** Buttons for choosing whose progress to look at. */
export const HeroChips = ({ heroes, selectedId, onSelect }) => (
  <div className="w-full flex flex-wrap gap-2 mb-3">
    {heroes.map(({ id, name, emoji }) => (
      <button
        key={id}
        aria-pressed={id === selectedId}
        onClick={() => onSelect(id)}
        className={`px-3 min-h-11 rounded-full text-sm ${id === selectedId ? 'bg-green-700 text-white' : 'bg-gray-700 text-gray-200'}`}
      >
        {emoji} {name}
      </button>
    ))}
  </div>
);

export default function CharacterSelect({ selectedId, starsOf, onSelect, onBack }) {
  return (
    <Page className="from-gray-800 to-gray-900">
      <h1 className="text-3xl font-bold text-green-400 mt-4">Choose Your Hero!</h1>
      <p className="text-gray-200 text-center my-3">Each hero has their own stars and levels.</p>
      <div className="grid grid-cols-2 sideways:grid-cols-5 gap-4 sideways:gap-2 w-full">
        {CHARACTERS.map(({ id, name, emoji }) => (
          <button
            key={id}
            onClick={() => onSelect(id)}
            className={`p-4 rounded-2xl border-4 active:scale-95 transition ${
              id === selectedId ? 'border-yellow-400 bg-gray-700' : 'border-gray-600 bg-gray-800'
            }`}
          >
            <div className="text-4xl mb-2">{emoji}</div>
            <div className="text-white font-bold">{name}</div>
            <div className="text-yellow-300 text-sm">⭐ {starsOf(id)}</div>
          </button>
        ))}
      </div>
      <button onClick={onBack} className="mt-4 min-h-11 px-4 text-gray-300 underline">Back</button>
    </Page>
  );
}
