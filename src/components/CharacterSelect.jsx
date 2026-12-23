import { Page } from './ui';

export const CHARACTERS = [
  { id: 'all', name: 'All Turtles', emoji: '🐢' },
  { id: 'raph', name: 'Raphael', emoji: '🔴' },
  { id: 'leo', name: 'Leonardo', emoji: '🔵' },
  { id: 'donnie', name: 'Donatello', emoji: '🟣' },
  { id: 'mikey', name: 'Michelangelo', emoji: '🟠' },
];

export default function CharacterSelect({ selectedId, onSelect, onBack }) {
  return (
    <Page className="from-gray-800 to-gray-900">
      <h1 className="text-3xl font-bold text-green-400 mt-4">Choose Your Hero!</h1>
      <p className="text-gray-200 text-center my-3">Pick your own hero to keep your own best scores!</p>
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
          </button>
        ))}
      </div>
      <button onClick={onBack} className="mt-4 min-h-11 px-4 text-gray-300 underline">Back</button>
    </Page>
  );
}
