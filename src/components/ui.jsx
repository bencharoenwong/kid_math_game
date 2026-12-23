import { useEffect, useState } from 'react';

/** Exactly the visible screen height; scrolls only if a screen is too small to fit. */
export const Page = ({ className = '', children }) => (
  <main className={`h-dvh overflow-y-auto no-select bg-gradient-to-b ${className}`}>
    <div className="min-h-full w-full max-w-md sideways:max-w-3xl mx-auto p-3 flex flex-col items-center">
      {children}
    </div>
  </main>
);

const PILL_COLORS = {
  yellow: 'bg-yellow-100 text-yellow-800',
  green: 'bg-green-100 text-green-800',
  orange: 'bg-orange-100 text-orange-800',
  purple: 'bg-purple-100 text-purple-800',
};

export const Pill = ({ icon, color, children }) => (
  <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-lg font-bold ${PILL_COLORS[color]}`}>
    <span>{icon}</span>
    <span>{children}</span>
  </div>
);

/** `isBack` is for screens that go back to a list instead of the home screen. */
export const GameHeader = ({ title, onHome, isBack, children }) => (
  <div className="w-full grid grid-cols-[1fr_auto_1fr] items-center mb-2">
    <button aria-label={isBack ? 'Back' : 'Home'} onClick={onHome} className="justify-self-start bg-black/20 active:bg-black/40 px-4 py-2 rounded-full text-xl text-white">
      {isBack ? '←' : '🏠'}
    </button>
    <h1 className="text-xl font-bold text-white">{title}</h1>
    <div className="flex gap-1 justify-self-end">{children}</div>
  </div>
);

/** The question above the number pad, or beside it when the phone is sideways. */
export const QuestionAndPad = ({ question, pad }) => (
  <div className="flex-1 w-full flex flex-col sideways:flex-row gap-2">
    <div className="flex-1 flex flex-col items-center gap-2">{question}</div>
    <div className="sideways:flex-1 flex items-center justify-center">{pad}</div>
  </div>
);

/** Pick one of a few options: [{ value, label }] */
export const Segmented = ({ options, value, onChange }) => (
  <div className="w-full grid grid-cols-3 gap-1 p-1 bg-gray-100 rounded-full">
    {options.map((option) => (
      <button
        key={option.value}
        aria-pressed={option.value === value}
        onClick={() => option.value !== value && onChange(option.value)}
        className={`min-h-11 sideways:min-h-8 rounded-full text-sm font-bold ${
          option.value === value ? 'bg-gray-800 text-white' : 'text-gray-600'
        }`}
      >
        {option.label}
      </button>
    ))}
  </div>
);

export const BIG_BUTTON = 'w-full min-h-12 px-4 rounded-2xl text-lg font-bold text-white';

const DOUBLE_TAP_MS = 300;

/**
 * Answers to pick from. They start disabled for a moment, so the second tap of
 * a double tap can't answer. Give each try a new `key`.
 */
export const Options = ({ options, color, onPick }) => {
  const [isReady, setIsReady] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setIsReady(true), DOUBLE_TAP_MS);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div className="flex justify-center gap-4 pb-6">
      {options.map((option) => (
        <button
          key={option}
          data-option
          disabled={!isReady}
          onClick={() => onPick(option)}
          className={`w-20 h-20 text-white text-3xl font-bold rounded-2xl shadow-lg active:scale-95 transition ${color}`}
        >
          {option}
        </button>
      ))}
    </div>
  );
};

const PAD_KEYS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 'clear', 0, 'check'];
const SPECIAL_KEYS = {
  clear: { label: 'Clear', icon: '🗑️', color: 'bg-red-500 text-white active:bg-red-600' },
  check: { label: 'Check', icon: '✓', color: 'bg-green-600 text-white active:bg-green-700' },
};

export const NumberPad = ({ onNumber, onClear, onCheck, canCheck }) => {
  const press = (key) => {
    if (key === 'clear') onClear();
    else if (key === 'check') onCheck();
    else onNumber(key);
  };
  return (
    <div className="grid grid-cols-3 gap-2 w-full">
      {PAD_KEYS.map((key) => {
        const special = SPECIAL_KEYS[key];
        return (
          <button
            key={key}
            aria-label={special?.label}
            disabled={key === 'check' && !canCheck}
            onClick={() => press(key)}
            className={`h-[clamp(2.75rem,8.5dvh,4.5rem)] text-3xl font-bold rounded-2xl shadow-md border border-gray-200 active:scale-95 transition disabled:opacity-40 ${
              special?.color || 'bg-white active:bg-gray-200'
            }`}
          >
            {special?.icon ?? key}
          </button>
        );
      })}
    </div>
  );
};

const FEEDBACK = {
  correct: { icon: '🎉', title: 'Cowabunga!', box: 'bg-green-100', text: 'text-green-700' },
  fixed: { icon: '🛠️', title: 'You fixed it!', box: 'bg-green-100', text: 'text-green-700' },
  wrong: { icon: '💪', title: 'Not quite!', box: 'bg-red-100', text: 'text-red-700' },
};

export const Feedback = ({ result, solution, starEarned, onNext }) => {
  const { icon, title, box, text } = FEEDBACK[result];
  return (
    <div className={`w-full p-4 rounded-2xl text-center ${box}`} role="status">
      <p className="text-4xl">{icon}</p>
      <p className={`text-2xl font-bold ${text}`}>{title}</p>
      <p className="text-xl font-bold text-gray-700 mt-1">{solution}</p>
      {starEarned && <p className="text-lg text-yellow-700 mt-1">⭐ You earned a star!</p>}
      <button
        onClick={onNext}
        className="mt-3 bg-gray-800 active:bg-gray-900 text-white px-8 py-3 rounded-full font-bold text-xl"
      >
        Next →
      </button>
    </div>
  );
};
