import { useEffect, useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useStopwatch } from '../hooks/useStopwatch';
import { MODES, newQuestion } from '../modes';
import AnswerPanel from './AnswerPanel';
import { GameHeader, Page, Pill, Segmented } from './ui';

const ROUND_SECONDS = 60;
const SHOW_WRONG_MS = 1500;
const LEVELS = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
];
// Column addition takes too long for a one-minute round
const CHALLENGE_MODES = MODES.filter(({ id }) => id !== 'longaddition');

const Countdown = ({ onDone }) => {
  const [count, setCount] = useState(3);
  useEffect(() => {
    const timer = setTimeout(() => (count > 1 ? setCount(count - 1) : onDone()), 800);
    return () => clearTimeout(timer);
  }, [count]);
  return (
    <div className="flex-1 flex flex-col items-center justify-center">
      <p className="text-2xl font-bold text-gray-600">Get ready!</p>
      <p className="text-8xl font-bold text-indigo-700">{count}</p>
    </div>
  );
};

/** Questions until the minute is up, then `onFinish({ correct, attempted })`. */
const Round = ({ mode, level, onAnswer, onTap, onFinish, speak }) => {
  const [question, setQuestion] = useState(() => newQuestion(mode, level));
  const [score, setScore] = useState({ correct: 0, attempted: 0 });
  const [secondsLeft, setSecondsLeft] = useState(ROUND_SECONDS);
  const [isShowingWrong, setIsShowingWrong] = useState(false);
  const roundClock = useStopwatch();
  const questionClock = useStopwatch();

  useEffect(() => {
    roundClock.restart();
    const timer = setInterval(
      () => setSecondsLeft(Math.max(0, Math.ceil(ROUND_SECONDS - roundClock.elapsedMs() / 1000))),
      200
    );
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (secondsLeft === 0) onFinish(score);
  }, [secondsLeft]);

  useEffect(() => {
    questionClock.restart();
    speak(mode.speech(question));
  }, [question]);

  const next = () => {
    setIsShowingWrong(false);
    setQuestion(newQuestion(mode, level));
  };

  useEffect(() => {
    if (!isShowingWrong) return undefined;
    const timer = setTimeout(next, SHOW_WRONG_MS);
    return () => clearTimeout(timer);
  }, [isShowingWrong]);

  const answer = (given) => {
    const isCorrect = given === question.answer;
    onAnswer({ question, given, isCorrect, ms: questionClock.elapsedMs() });
    setScore({ correct: score.correct + (isCorrect ? 1 : 0), attempted: score.attempted + 1 });
    if (isCorrect) next();
    else setIsShowingWrong(true);
  };

  return (
    <>
      <div className="w-full flex items-center gap-2">
        <div className="flex-1 h-4 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all ${secondsLeft <= 10 ? 'bg-red-500' : 'bg-indigo-600'}`}
            style={{ width: `${(secondsLeft / ROUND_SECONDS) * 100}%` }}
          />
        </div>
        <span className="w-10 text-right font-bold text-gray-700">{secondsLeft}s</span>
        <Pill icon="✅" color="green">{score.correct}</Pill>
      </div>
      <AnswerPanel key={score.attempted + (isShowingWrong ? -1 : 0)} {...{ mode, question, onTap }} onAnswer={answer}>
        {isShowingWrong && (
          <div className="w-full p-6 rounded-2xl text-center bg-red-100">
            <p className="text-lg font-bold text-red-700">Not quite!</p>
            <p className="text-2xl font-bold text-gray-700">{mode.solution(question)}</p>
          </div>
        )}
      </AnswerPanel>
    </>
  );
};

/**
 * How many can you get right in a minute?
 * `getBest(modeId, level)` is this hero's record; `onFinish` returns true for a new one.
 */
export default function Challenge({ heroName, getBest, onAnswer, onFinish, onTap, onHome, speak }) {
  const [level, setLevel] = useLocalStorage('mathGame_challengeLevel', 'easy');
  const [mode, setMode] = useState(null);
  const [phase, setPhase] = useState('setup'); // 'setup', 'countdown', 'round' or 'done'
  const [outcome, setOutcome] = useState(null);

  const start = (chosenMode) => {
    setMode(chosenMode);
    setPhase('countdown');
  };

  const finish = (score) => {
    setOutcome({ ...score, isRecord: onFinish(mode.id, level, score) });
    setPhase('done');
  };

  const renderSetup = () => (
    <div className="flex-1 w-full flex flex-col justify-evenly gap-2 text-center">
      <div>
        <p className="text-2xl font-bold text-indigo-700">How many in 1 minute?</p>
        <p className="text-sm text-gray-600">Playing as {heroName}. Pick a game to start!</p>
      </div>
      <Segmented options={LEVELS} value={level} onChange={setLevel} />
      <div className="grid grid-cols-2 gap-2.5">
        {CHALLENGE_MODES.map((option) => (
          <button
            key={option.id}
            onClick={() => start(option)}
            className={`bg-gradient-to-br p-2 rounded-3xl shadow-lg active:scale-95 transition border-4 text-white ${option.theme.tile}`}
          >
            <div className="text-3xl">{option.icon}</div>
            <div className="font-bold">{option.label}</div>
            <div className="text-sm">Best: {getBest(option.id, level) ?? '–'}</div>
          </button>
        ))}
      </div>
    </div>
  );

  const renderDone = () => (
    <div className="flex-1 w-full flex flex-col items-center justify-center gap-2 text-center">
      <p className="text-5xl">{outcome.isRecord ? '🏆' : '⏱️'}</p>
      <p className="text-2xl font-bold text-indigo-700">{outcome.isRecord ? 'New best!' : "Time's up!"}</p>
      <p className="text-7xl font-bold text-gray-800">{outcome.correct}</p>
      <p className="text-lg text-gray-600">
        right out of {outcome.attempted} · Best: {getBest(mode.id, level) ?? 0}
      </p>
      <button
        onClick={() => start(mode)}
        className="mt-4 bg-indigo-700 active:bg-indigo-800 text-white px-8 py-3 rounded-full font-bold text-xl"
      >
        Play again
      </button>
      <button onClick={() => setPhase('setup')} className="p-2 text-indigo-700 font-bold underline">
        Pick another game
      </button>
    </div>
  );

  return (
    <Page className="from-indigo-600 to-indigo-800">
      <GameHeader title={phase === 'setup' ? 'Challenge' : mode.label} onHome={onHome}>
        <Pill icon="⏱️" color="purple">1 min</Pill>
      </GameHeader>
      <div className="flex-1 w-full bg-white rounded-3xl shadow-xl p-3 flex flex-col items-center gap-2">
        {phase === 'setup' && renderSetup()}
        {phase === 'countdown' && <Countdown onDone={() => setPhase('round')} />}
        {phase === 'round' && (
          <Round
            {...{ mode, level, onTap, speak }}
            onAnswer={(answer) => onAnswer({ ...answer, mode, level })}
            onFinish={finish}
          />
        )}
        {phase === 'done' && renderDone()}
      </div>
    </Page>
  );
}
