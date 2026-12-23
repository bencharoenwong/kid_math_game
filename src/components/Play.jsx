import { useEffect, useState } from 'react';
import { generateFresh } from '../utils/random';
import LongAddition from './LongAddition';
import { Feedback, NumberPad, Page, Pill } from './ui';

const MAX_DIGITS = 4;
const STAR_EVERY = 5;
const LONG_ADDITION_LEVELS = [
  { level: 'easy', label: 'No carrying' },
  { level: 'medium', label: 'Carry once' },
  { level: 'hard', label: 'Carry twice' },
];

/**
 * Plays one game until the player goes home.
 * `onAnswer(isCorrect)` is called once per question, for the first try.
 */
export default function Play({
  mode, level, onLevelChange, streak, totalStars, onAnswer, onRetry, onTap, onHome, speak,
}) {
  const newQuestion = (atLevel) =>
    generateFresh(`${mode.id}:${atLevel}`, () => mode.generate(atLevel), mode.keyOf);

  const [question, setQuestion] = useState(() => newQuestion(level));
  const [questionNumber, setQuestionNumber] = useState(1);
  const [typed, setTyped] = useState('');
  const [result, setResult] = useState(null); // null, 'correct', 'wrong' or 'fixed'

  const isLongAddition = mode.id === 'longaddition';
  // In Big Addition a wrong answer stays on screen to be fixed
  const isFixing = isLongAddition && result === 'wrong';
  const isAnswered = result && !isFixing;

  useEffect(() => {
    speak(mode.speech(question));
  }, [question]);

  const nextQuestion = (atLevel = level) => {
    setQuestion(newQuestion(atLevel));
    setQuestionNumber((n) => n + 1);
    setTyped('');
    setResult(null);
  };

  const answer = (isCorrect) => {
    setResult(isCorrect ? 'correct' : 'wrong');
    onAnswer(isCorrect);
  };

  const checkLongAddition = (isCorrect) => {
    if (!isFixing) {
      answer(isCorrect);
    } else {
      if (isCorrect) setResult('fixed');
      onRetry(isCorrect);
    }
  };

  const renderInput = () => {
    if (isAnswered) {
      return (
        <Feedback
          result={result}
          solution={mode.solution(question)}
          starEarned={result === 'correct' && streak % STAR_EVERY === 0}
          onNext={() => nextQuestion()}
        />
      );
    }
    if (question.options) {
      return (
        <div className="flex justify-center gap-4 pb-6">
          {question.options.map((option) => (
            <button
              key={option}
              data-option
              onClick={() => { setTyped(String(option)); answer(option === question.answer); }}
              className="w-20 h-20 bg-orange-600 text-white text-3xl font-bold rounded-2xl shadow-lg active:scale-95 transition"
            >
              {option}
            </button>
          ))}
        </div>
      );
    }
    return (
      <NumberPad
        onNumber={(n) => { onTap(); setTyped((t) => (t + n).slice(0, MAX_DIGITS)); }}
        onClear={() => { onTap(); setTyped(''); }}
        onCheck={() => answer(Number(typed) === question.answer)}
        canCheck={typed !== ''}
      />
    );
  };

  const { Question } = mode;
  return (
    <Page className={mode.theme.page}>
      <div className="w-full flex justify-between items-center mb-2">
        <button aria-label="Home" onClick={onHome} className="bg-black/20 active:bg-black/40 px-4 py-2 rounded-full text-xl">
          🏠
        </button>
        <h2 className="text-xl font-bold text-white">{mode.label}</h2>
        <div className="flex gap-1">
          {streak > 0 && <Pill icon="🔥" color="orange">{streak}</Pill>}
          <Pill icon="⭐" color="yellow">{totalStars}</Pill>
        </div>
      </div>

      <div className="flex-1 w-full bg-white rounded-3xl shadow-xl p-3 flex flex-col items-center gap-2">
        {isLongAddition && (
          <div className="w-full grid grid-cols-3 gap-1 p-1 bg-gray-100 rounded-full">
            {LONG_ADDITION_LEVELS.map((option) => (
              <button
                key={option.level}
                aria-pressed={option.level === level}
                onClick={() => {
                  if (option.level === level) return;
                  onLevelChange(option.level);
                  nextQuestion(option.level);
                }}
                className={`py-1.5 rounded-full text-sm font-bold ${
                  option.level === level ? 'bg-teal-700 text-white' : 'text-gray-600'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}

        {isLongAddition && !isAnswered ? (
          <LongAddition
            key={questionNumber}
            question={question}
            isFixing={isFixing}
            onTap={onTap}
            onCheck={checkLongAddition}
          />
        ) : (
          <>
            {Question && (
              <>
                <div className="flex-1 flex flex-col items-center justify-center gap-2">
                  <Question {...question} />
                </div>
                {!question.options && (
                  <div className={`w-full text-center text-3xl font-bold rounded-xl py-1.5 ${mode.theme.answer}`}>
                    {typed || '?'}
                  </div>
                )}
              </>
            )}
            {isLongAddition && <div className="flex-1" />}
            {renderInput()}
            {isLongAddition && <div className="flex-1" />}
          </>
        )}
      </div>
    </Page>
  );
}
