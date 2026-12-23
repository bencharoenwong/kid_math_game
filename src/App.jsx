import { useRef, useState } from 'react';
import AnswerLog from './components/AnswerLog';
import Challenge from './components/Challenge';
import CharacterSelect, { CHARACTERS } from './components/CharacterSelect';
import Confetti from './components/Confetti';
import Home from './components/Home';
import ParentDashboard from './components/ParentDashboard';
import Play from './components/Play';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useStats } from './hooks/useStats';
import { MODES } from './modes';
import { playCorrectSound, playStarSound, playTapSound, playWrongSound } from './utils/sounds';

export default function App() {
  const [screen, setScreen] = useState('home'); // 'home', 'character', 'parent', 'log', 'challenge' or a mode id
  const [streak, setStreak] = useState(0);
  const [starBursts, setStarBursts] = useState(0);
  const [soundOn, setSoundOn] = useState(true);
  const [readAloudOn, setReadAloudOn] = useState(false);
  const [characterId, setCharacterId] = useLocalStorage('mathGame_character', 'all');
  const [longAdditionLevel, setLongAdditionLevel] = useLocalStorage('mathGame_longAdditionLevel', 'easy');
  const {
    stats, sessions, answers, getModeStats, recordAttempt, logAnswer, saveSession, getDifficulty,
    getChallengeBest, recordChallenge,
  } = useStats();
  const session = useRef(null);
  const character = CHARACTERS.find(({ id }) => id === characterId) || CHARACTERS[0];

  // Big Addition's level is picked by hand; the others go up with stars
  const levelOf = (modeId) => (modeId === 'longaddition' ? longAdditionLevel : getDifficulty(modeId));

  const playSound = (sound) => {
    if (soundOn) sound();
  };

  const speak = (text) => {
    if (!readAloudOn || !('speechSynthesis' in window)) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1.1;
    speechSynthesis.cancel(); // don't queue up behind older questions
    speechSynthesis.speak(utterance);
  };

  const open = (nextScreen) => {
    if (nextScreen === 'challenge' || MODES.some((mode) => mode.id === nextScreen)) {
      session.current = { problems: 0, correct: 0, modes: [nextScreen], startedAt: Date.now() };
    }
    setScreen(nextScreen);
  };

  const goHome = () => {
    if (session.current) {
      const { startedAt, ...played } = session.current;
      saveSession({ ...played, seconds: Math.floor((Date.now() - startedAt) / 1000) });
      session.current = null;
    }
    setScreen('home');
  };

  /** Count and log one answer from any game or challenge. */
  const saveAnswer = ({ mode, level, question, given, isCorrect, ms, challenge = false }) => {
    session.current.problems += 1;
    if (isCorrect) session.current.correct += 1;
    logAnswer({
      hero: character.id, mode: mode.id, level, question: mode.solution(question), given, ok: isCorrect, ms, challenge,
    });
  };

  const handleAnswer = (answer) => {
    const { isCorrect } = answer;
    const newStreak = isCorrect ? streak + 1 : 0;
    const starEarned = isCorrect && newStreak % 5 === 0;
    setStreak(newStreak);
    saveAnswer(answer);
    recordAttempt(screen, isCorrect, newStreak, starEarned);

    if (starEarned) setStarBursts((n) => n + 1);
    if (!isCorrect) playSound(playWrongSound);
    else playSound(starEarned ? playStarSound : playCorrectSound);
    speak(isCorrect ? 'Cowabunga! Great job!' : 'Not quite!');
  };

  // Challenges have their own records and don't earn stars, because their level is
  // picked by hand: easy rounds would otherwise unlock harder questions
  const handleChallengeAnswer = (answer) => {
    saveAnswer({ ...answer, challenge: true });
    playSound(answer.isCorrect ? playCorrectSound : playWrongSound);
  };

  const handleChallengeFinish = (modeId, level, { correct }) => {
    const isRecord = recordChallenge(character.id, modeId, level, correct);
    if (isRecord) setStarBursts((n) => n + 1);
    playSound(playStarSound);
    return isRecord;
  };

  const renderScreen = () => {
    if (screen === 'character') {
      return (
        <CharacterSelect
          selectedId={characterId}
          onSelect={(id) => { setCharacterId(id); goHome(); }}
          onBack={goHome}
        />
      );
    }
    if (screen === 'parent') {
      return (
        <ParentDashboard
          {...{ stats, sessions, answers, getModeStats, levelOf }}
          onOpenLog={() => setScreen('log')}
          onBack={goHome}
        />
      );
    }
    if (screen === 'log') {
      return <AnswerLog answers={answers} onBack={() => setScreen('parent')} />;
    }
    if (screen === 'challenge') {
      return (
        <Challenge
          heroName={character.name}
          getBest={(modeId, level) => getChallengeBest(character.id, modeId, level)}
          onAnswer={handleChallengeAnswer}
          onFinish={handleChallengeFinish}
          onTap={() => playSound(playTapSound)}
          onHome={goHome}
          speak={speak}
        />
      );
    }
    const mode = MODES.find(({ id }) => id === screen);
    if (mode) {
      return (
        <Play
          mode={mode}
          level={levelOf(mode.id)}
          onLevelChange={setLongAdditionLevel}
          streak={streak}
          totalStars={stats.totalStars}
          onAnswer={(answer) => handleAnswer({ ...answer, mode, level: levelOf(mode.id) })}
          onRetry={(isCorrect) => playSound(isCorrect ? playCorrectSound : playWrongSound)}
          onTap={() => playSound(playTapSound)}
          onHome={goHome}
          speak={speak}
        />
      );
    }
    return (
      <Home
        stats={stats}
        character={character}
        levelOf={levelOf}
        soundOn={soundOn}
        onToggleSound={() => setSoundOn(!soundOn)}
        readAloudOn={readAloudOn}
        onToggleReadAloud={() => setReadAloudOn(!readAloudOn)}
        onOpen={open}
      />
    );
  };

  return (
    <>
      {starBursts > 0 && <Confetti key={starBursts} />}
      {renderScreen()}
    </>
  );
}
