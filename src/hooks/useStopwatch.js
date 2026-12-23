import { useEffect, useMemo } from 'react';

function createStopwatch() {
  let banked = 0;
  let startedAt = null;
  const pause = () => {
    if (startedAt !== null) banked += performance.now() - startedAt;
    startedAt = null;
  };
  const resume = () => {
    if (startedAt === null) startedAt = performance.now();
  };
  return {
    pause,
    resume,
    restart: () => {
      banked = 0;
      startedAt = document.hidden ? null : performance.now();
    },
    elapsedMs: () => Math.round(banked + (startedAt === null ? 0 : performance.now() - startedAt)),
  };
}

/** A stopwatch that pauses while the app is in the background or the phone is locked. */
export function useStopwatch() {
  const stopwatch = useMemo(createStopwatch, []);
  useEffect(() => {
    const onChange = () => (document.hidden ? stopwatch.pause() : stopwatch.resume());
    document.addEventListener('visibilitychange', onChange);
    return () => document.removeEventListener('visibilitychange', onChange);
  }, [stopwatch]);
  return stopwatch;
}
