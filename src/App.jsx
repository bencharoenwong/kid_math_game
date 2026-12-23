import { useEffect, useRef, useState } from 'react';
import AnswerLog from './components/AnswerLog';
import Challenge from './components/Challenge';
import CharacterSelect, { CHARACTERS } from './components/CharacterSelect';
import Confetti from './components/Confetti';
import Home from './components/Home';
import NumberTrail from './components/NumberTrail';
import ParentDashboard from './components/ParentDashboard';
import Play from './components/Play';
import TrailWalk from './components/TrailWalk';
import { useLocalStorage } from './hooks/useLocalStorage';
import { STAR_EVERY, getChallengeBest, getLevel, useStats } from './hooks/useStats';
import { stepIndex } from './data/trail';
import { MODES, TRAIL } from './modes';
import { playCorrectSound, playStarSound, playTapSound, playWrongSound } from './utils/sounds';

/** The step in a screen name like 'trail:add-5', or null. */
const trailStepOf = (screen) => {
  const id = screen.startsWith('trail:') ? screen.slice('trail:'.length) : null;
  return stepIndex(id) >= 0 ? id : null;
};

export default function App() {
  const [screen, setScreen] = useState('home'); // 'home', 'character', 'parent', 'log', 'challenge', 'trail', 'trail:<step>' or a mode id
  const [streak, setStreak] = useState(0);
  const [walkNumber, setWalkNumber] = useState(0);
  const [starBursts, setStarBursts] = useState(0);
  const [soundOn, setSoundOn] = useLocalStorage('mathGame_soundOn', true);
  const [readAloudOn, setReadAloudOn] = useLocalStorage('mathGame_readAloudOn', false);
  const [characterId, setCharacterId] = useLocalStorage('mathGame_character', 'all');
  const {
    heroes, answers, progressOf, saveSettings, recordAttempt, logAnswer, recordChallenge, recordWalk, saveSession, restore,
  } = useStats();
  const session = useRef(null);
  const isGoingBack = useRef(false);
  const character = CHARACTERS.find(({ id }) => id === characterId) || CHARACTERS[0];

  const progress = progressOf(character.id);
  const { stats } = progress;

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

  /** Finish any game being played, then show another screen. */
  const show = (nextScreen) => {
    if (session.current) {
      const { startedAt, ...played } = session.current;
      saveSession(character.id, { ...played, seconds: Math.floor((Date.now() - startedAt) / 1000) });
      session.current = null;
    }
    if (nextScreen === 'challenge' || MODES.some((mode) => mode.id === nextScreen)) {
      session.current = { problems: 0, correct: 0, modes: [nextScreen], startedAt: Date.now() };
    } else if (trailStepOf(nextScreen)) {
      session.current = { problems: 0, correct: 0, modes: [TRAIL.id], startedAt: Date.now() };
    }
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    setScreen(nextScreen);
  };

  // Screens go in the browser history so the phone's own Back button leaves a
  // game instead of closing the app
  const open = (nextScreen) => {
    history.pushState({ screen: nextScreen }, '');
    show(nextScreen);
  };

  /** Show a screen in place of this one, so Back skips this one. */
  const openInstead = (nextScreen) => {
    history.replaceState({ screen: nextScreen }, '');
    show(nextScreen);
  };

  const goBack = () => {
    if (isGoingBack.current) return; // a double tap would go back twice
    isGoingBack.current = true;
    history.back();
  };

  useEffect(() => {
    const onPopState = (event) => {
      isGoingBack.current = false;
      show(event.state?.screen ?? 'home');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  });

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
    const starEarned = isCorrect && newStreak % STAR_EVERY === 0;
    setStreak(newStreak);
    saveAnswer(answer);
    recordAttempt(character.id, answer.mode.id, isCorrect, newStreak, starEarned);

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
          starsOf={(id) => progressOf(id).stats.totalStars}
          onSelect={(id) => {
            if (id !== characterId) setStreak(0);
            setCharacterId(id);
            goBack();
          }}
          onBack={goBack}
        />
      );
    }
    if (screen === 'parent') {
      return (
        <ParentDashboard
          {...{ heroes, answers, progressOf }}
          currentHeroId={character.id}
          onStartLevelChange={(heroId, startLevel) => saveSettings(heroId, { startLevel })}
          onRestore={(backup) => {
            restore(backup);
            setCharacterId(backup.heroId);
            setStreak(0);
          }}
          onOpenLog={() => open('log')}
          onBack={goBack}
        />
      );
    }
    if (screen === 'log') {
      return <AnswerLog answers={answers} onBack={goBack} />;
    }
    if (screen === 'challenge') {
      return (
        <Challenge
          heroName={character.name}
          level={progress.challengeLevel}
          onLevelChange={(challengeLevel) => saveSettings(character.id, { challengeLevel })}
          getBest={(modeId, level) => getChallengeBest(progress, modeId, level)}
          onAnswer={handleChallengeAnswer}
          onFinish={handleChallengeFinish}
          onTap={() => playSound(playTapSound)}
          onHome={goBack}
          speak={speak}
        />
      );
    }
    if (screen === TRAIL.id) {
      return <NumberTrail progress={progress} onOpenStep={(id) => open(`trail:${id}`)} onHome={goBack} />;
    }
    const stepId = trailStepOf(screen);
    if (stepId) {
      return (
        <TrailWalk
          key={`${stepId}:${walkNumber}`}
          stepId={stepId}
          progress={progress}
          streak={streak}
          onAnswer={(answer) => handleAnswer({ ...answer, mode: TRAIL, level: stepId })}
          onRetry={(isCorrect) => playSound(isCorrect ? playCorrectSound : playWrongSound)}
          onTap={() => playSound(playTapSound)}
          onScore={(score) => recordWalk(character.id, stepId, score)}
          onFinish={() => playSound(playStarSound)}
          onAgain={() => setWalkNumber(walkNumber + 1)}
          onOpenStep={(id) => openInstead(`trail:${id}`)}
          onBack={goBack}
          speak={speak}
        />
      );
    }
    const mode = MODES.find(({ id }) => id === screen);
    if (mode) {
      return (
        <Play
          mode={mode}
          level={getLevel(progress, mode.id)}
          onLevelChange={(longAdditionLevel) => saveSettings(character.id, { longAdditionLevel })}
          streak={streak}
          totalStars={stats.totalStars}
          onAnswer={(answer) => handleAnswer({ ...answer, mode, level: getLevel(progress, mode.id) })}
          onRetry={(isCorrect) => playSound(isCorrect ? playCorrectSound : playWrongSound)}
          onTap={() => playSound(playTapSound)}
          onHome={goBack}
          speak={speak}
        />
      );
    }
    return (
      <Home
        stats={stats}
        character={character}
        levelOf={(modeId) => getLevel(progress, modeId)}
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
