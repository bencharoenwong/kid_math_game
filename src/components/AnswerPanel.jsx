import { useState } from 'react';
import { NumberPad, QuestionAndPad } from './ui';

const MAX_DIGITS = 4;

/**
 * A question with its number pad (or choices). `children`, if given, replace
 * the pad: use them for feedback. Give each question a new `key`.
 */
export default function AnswerPanel({ mode, question, onTap, onAnswer, children }) {
  const [typed, setTyped] = useState('');
  const { Question } = mode;

  const choices = question.options && (
    <div className="flex justify-center gap-4 pb-6">
      {question.options.map((option) => (
        <button
          key={option}
          data-option
          onClick={() => onAnswer(option)}
          className="w-20 h-20 bg-orange-600 text-white text-3xl font-bold rounded-2xl shadow-lg active:scale-95 transition"
        >
          {option}
        </button>
      ))}
    </div>
  );

  const pad = (
    <NumberPad
      onNumber={(n) => { onTap(); setTyped((t) => (t + n).slice(0, MAX_DIGITS)); }}
      onClear={() => { onTap(); setTyped(''); }}
      onCheck={() => onAnswer(Number(typed))}
      canCheck={typed !== ''}
    />
  );

  return (
    <QuestionAndPad
      question={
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
      }
      pad={children || choices || pad}
    />
  );
}
