import { useRef, useState } from 'react';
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
  const [screen, setScreen] = useState('home'); // 'home', 'character', 'parent' or a mode id
  const [streak, setStreak] = useState(0);
  const [starBursts, setStarBursts] = useState(0);
  const [soundOn, setSoundOn] = useState(true);
  const [readAloudOn, setReadAloudOn] = useState(false);
  const [characterId, setCharacterId] = useLocalStorage('mathGame_character', 'all');
  const [longAdditionLevel, setLongAdditionLevel] = useLocalStorage('mathGame_longAdditionLevel', 'easy');
  const { stats, sessions, getModeStats, recordAttempt, saveSession, getDifficulty } = useStats();
  const session = useRef(null);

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
    if (MODES.some((mode) => mode.id === nextScreen)) {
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

  const handleAnswer = (isCorrect) => {
    const newStreak = isCorrect ? streak + 1 : 0;
    const starEarned = isCorrect && newStreak % 5 === 0;
    setStreak(newStreak);
    session.current.problems += 1;
    if (isCorrect) session.current.correct += 1;
    recordAttempt(screen, isCorrect, newStreak, starEarned);

    if (starEarned) setStarBursts((n) => n + 1);
    if (!isCorrect) playSound(playWrongSound);
    else playSound(starEarned ? playStarSound : playCorrectSound);
    speak(isCorrect ? 'Cowabunga! Great job!' : 'Not quite!');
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
      return <ParentDashboard {...{ stats, sessions, getModeStats, levelOf }} onBack={goHome} />;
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
          onAnswer={handleAnswer}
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
        character={CHARACTERS.find(({ id }) => id === characterId) || CHARACTERS[0]}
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
