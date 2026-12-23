import { useEffect, useState } from 'react';
import { STAR_EVERY } from '../hooks/useStats';
import { useStopwatch } from '../hooks/useStopwatch';
import { newQuestion } from '../modes';
import AnswerPanel from './AnswerPanel';
import LongAddition from './LongAddition';
import { Feedback, GameHeader, Page, Pill, Segmented } from './ui';

const LONG_ADDITION_LEVELS = [
  { value: 'easy', label: 'No carrying' },
  { value: 'medium', label: 'Carry once' },
  { value: 'hard', label: 'Carry twice' },
];

/**
 * Plays one game until the player goes home.
 * `onAnswer({ question, given, isCorrect, ms })` is called once per question,
 * for the first try.
 */
export default function Play({
  mode, level, onLevelChange, streak, totalStars, onAnswer, onRetry, onTap, onHome, speak,
}) {
  const [question, setQuestion] = useState(() => newQuestion(mode, level));
  const [questionNumber, setQuestionNumber] = useState(1);
  const [result, setResult] = useState(null); // null, 'correct', 'wrong' or 'fixed'
  const stopwatch = useStopwatch();

  const isLongAddition = mode.id === 'longaddition';
  // In Big Addition a wrong answer stays on screen to be fixed
  const isFixing = isLongAddition && result === 'wrong';
  const isAnswered = result && !isFixing;

  useEffect(() => {
    stopwatch.restart();
    speak(mode.speech(question));
  }, [question]);

  const nextQuestion = (atLevel = level) => {
    setQuestion(newQuestion(mode, atLevel));
    setQuestionNumber((n) => n + 1);
    setResult(null);
  };

  const answer = (given) => {
    const isCorrect = given === question.answer;
    if (isFixing) {
      if (isCorrect) setResult('fixed');
      onRetry(isCorrect);
      return;
    }
    setResult(isCorrect ? 'correct' : 'wrong');
    onAnswer({ question, given, isCorrect, ms: stopwatch.elapsedMs() });
  };

  const feedback = isAnswered && (
    <Feedback
      result={result}
      solution={mode.solution(question)}
      starEarned={result === 'correct' && streak % STAR_EVERY === 0}
      onNext={() => nextQuestion()}
    />
  );

  const renderGame = () => {
    if (!isLongAddition) {
      return (
        <AnswerPanel key={questionNumber} {...{ mode, question, onTap }} onAnswer={answer}>
          {feedback}
        </AnswerPanel>
      );
    }
    if (feedback) return <div className="flex-1 w-full flex items-center">{feedback}</div>;
    return (
      <LongAddition key={questionNumber} {...{ question, isFixing, onTap }} onCheck={answer} />
    );
  };

  return (
    <Page className={mode.theme.page}>
      <GameHeader title={mode.label} onHome={onHome}>
        {streak > 0 && <Pill icon="🔥" color="orange">{streak}</Pill>}
        <Pill icon="⭐" color="yellow">{totalStars}</Pill>
      </GameHeader>

      <div className="flex-1 w-full bg-white rounded-3xl shadow-xl p-3 flex flex-col items-center gap-2">
        {isLongAddition && (
          <Segmented
            options={LONG_ADDITION_LEVELS}
            value={level}
            onChange={(newLevel) => { onLevelChange(newLevel); nextQuestion(newLevel); }}
          />
        )}
        {renderGame()}
      </div>
    </Page>
  );
}
