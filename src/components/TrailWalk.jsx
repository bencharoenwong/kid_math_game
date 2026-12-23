import { useEffect, useState } from 'react';
import { TRAIL_STEPS, WALK_LENGTH, finishWalk, getTrail, makeExample, makeWalk, stepIndex, walkResult } from '../data/trail';
import { STAR_EVERY } from '../hooks/useStats';
import { useStopwatch } from '../hooks/useStopwatch';
import { TRAIL } from '../modes';
import TrailPicture from './TrailPicture';
import { Feedback, GameHeader, NumberPad, Page, Pill, QuestionAndPad } from './ui';

const MAX_DIGITS = 3;
const BIG_BUTTON = 'w-full min-h-12 px-4 rounded-2xl text-lg font-bold text-white';

/**
 * One walk along a step: ten questions, then another go at the ones answered
 * wrong twice or fixed. No timer is shown. `onAnswer` is called once per
 * question, for the first try. Give each walk a new `key`.
 */
export default function TrailWalk({
  stepId, progress, streak, onAnswer, onRetry, onTap, onFinish, onAgain, onOpenStep, onBack, speak,
}) {
  const [queue, setQueue] = useState(() => makeWalk(stepId));
  // A step that is new to this hero starts with a worked example
  const [example, setExample] = useState(() => (getTrail(progress).steps[stepId] ? null : makeExample(stepId)));
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState('');
  const [tries, setTries] = useState(0);
  const [hasClue, setHasClue] = useState(false);
  const [result, setResult] = useState(null); // null, 'correct', 'fixed' or 'wrong'
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(null);
  const stopwatch = useStopwatch();

  const { label } = TRAIL_STEPS[stepIndex(stepId)];
  const question = example ?? queue[index];
  const isSecondGo = index >= WALK_LENGTH;

  useEffect(() => {
    stopwatch.restart();
    const text = question.say ?? question.text;
    speak(example ? `Watch me first. ${text} The answer is ${question.answer}.` : text);
  }, [question]);

  const answer = (given) => {
    const isCorrect = given === question.answer;
    if (tries === 0 && !isSecondGo) onAnswer({ question, given, isCorrect, ms: stopwatch.elapsedMs() });
    else onRetry(isCorrect);

    if (isCorrect) {
      if (tries === 0 && !hasClue && !isSecondGo) setScore(score + 1);
      setResult(tries === 0 ? 'correct' : 'fixed');
    } else if (tries > 0) {
      setResult('wrong');
    }
    if (!isCorrect && tries === 0 && !isSecondGo) setQueue([...queue, question]);
    setTries(tries + 1);
    setTyped('');
  };

  const next = () => {
    if (index + 1 === queue.length) {
      const { steps } = finishWalk(progress, stepId, score);
      setFinished(walkResult(stepId, score, steps[stepId]));
      onFinish(score);
      return;
    }
    setIndex(index + 1);
    setTries(0);
    setHasClue(false);
    setResult(null);
  };

  if (finished) {
    return (
      <Page className={TRAIL.theme.page}>
        <GameHeader title={label} onHome={onBack} isBack />
        <div className="flex-1 w-full bg-white rounded-3xl shadow-xl p-4 flex flex-col items-center justify-center gap-3 text-center">
          <p className="text-5xl">🐢</p>
          <p className="text-2xl font-bold text-gray-800" role="status">{finished.message}</p>
          <p className="text-xl font-bold text-pink-700">{score} of {WALK_LENGTH} right first time</p>
          {finished.next && (
            <button onClick={() => onOpenStep(finished.next.id)} className={`${BIG_BUTTON} bg-green-700`}>
              Try: {finished.next.label}
            </button>
          )}
          <button onClick={onAgain} className={`${BIG_BUTTON} bg-pink-700`}>Walk again</button>
          <button onClick={onBack} className={`${BIG_BUTTON} bg-gray-700`}>All steps</button>
        </div>
      </Page>
    );
  }

  const showHint = example || hasClue || tries > 0;
  const shownAnswer = example || result ? question.answer : typed || '?';

  const renderPad = () => {
    if (example) {
      return <button onClick={() => setExample(null)} className={`${BIG_BUTTON} bg-green-700`}>My turn!</button>;
    }
    if (result) {
      return (
        <Feedback
          result={result}
          solution={TRAIL.solution(question)}
          starEarned={result === 'correct' && !isSecondGo && streak > 0 && streak % STAR_EVERY === 0}
          onNext={next}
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
              onClick={() => answer(option)}
              className="w-24 h-24 bg-pink-700 text-white text-4xl font-bold rounded-2xl shadow-lg active:scale-95 transition"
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
        onCheck={() => answer(Number(typed))}
        canCheck={typed !== ''}
      />
    );
  };

  return (
    <Page className={TRAIL.theme.page}>
      <GameHeader title={label} onHome={onBack} isBack>
        <Pill icon={isSecondGo ? '🔁' : '👣'} color="green">{example ? '👀' : isSecondGo ? 'Again' : `${index + 1}/${WALK_LENGTH}`}</Pill>
      </GameHeader>
      <div className="flex-1 w-full bg-white rounded-3xl shadow-xl p-3 flex flex-col items-center gap-2">
        <QuestionAndPad
          question={
            <>
              <div className="flex-1 w-full flex flex-col items-center justify-center gap-2 text-gray-800">
                {example && <p className="font-bold text-pink-700">Watch me first!</p>}
                <p className="text-3xl font-bold text-center">{question.text}</p>
                {question.show && <TrailPicture picture={question.show} />}
                {showHint && <TrailPicture picture={question.hint} />}
              </div>
              {tries === 1 && !result && <p role="status" className="font-bold text-red-700">✗ Not yet. Use the clue and try again.</p>}
              {!showHint && (
                <button onClick={() => { onTap(); setHasClue(true); }} className="min-h-11 px-5 rounded-full bg-gray-200 text-gray-800 font-bold">
                  💡 Clue
                </button>
              )}
              {!question.options && (
                <div data-answer className={`w-full text-center text-3xl font-bold rounded-xl py-1 ${TRAIL.theme.answer}`}>{shownAnswer}</div>
              )}
              {example && question.options && <div className="text-3xl font-bold">{question.options.join(' or ')}: {question.answer}</div>}
            </>
          }
          pad={renderPad()}
        />
      </div>
    </Page>
  );
}
