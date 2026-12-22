import { useCallback, useEffect, useRef, useState } from 'react';

export const FOCUS_SECONDS = 25 * 60;
export const BREAK_SECONDS = 5 * 60;
const lengthOf = (mode) => (mode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS);

/**
 * Pomodoro-style timer: 25-minute focus, 5-minute break.
 * Time is measured against a target timestamp, so it stays accurate even if the tab is throttled.
 * The interval is always cleared when the timer pauses, finishes or the component unmounts.
 */
export default function useFocusTimer({ onFinish } = {}) {
  const [mode, setMode] = useState('focus');
  const [remaining, setRemaining] = useState(FOCUS_SECONDS);
  const [running, setRunning] = useState(false);
  const [rounds, setRounds] = useState(0);

  const targetRef = useRef(0);
  const modeRef = useRef(mode);
  const finishRef = useRef(onFinish);
  modeRef.current = mode;
  finishRef.current = onFinish;

  useEffect(() => {
    if (!running) return undefined;

    targetRef.current = Date.now() + remaining * 1000;
    const id = setInterval(() => {
      const left = Math.max(0, Math.ceil((targetRef.current - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) {
        clearInterval(id);
        setRunning(false);
        if (modeRef.current === 'focus') setRounds((r) => r + 1);
        if (finishRef.current) finishRef.current(modeRef.current);
      }
    }, 250);

    return () => clearInterval(id);
    // `remaining` is intentionally not a dependency: the target time is fixed when the timer starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const start = useCallback(() => setRunning(true), []);
  const pause = useCallback(() => setRunning(false), []);
  const reset = useCallback(() => {
    setRunning(false);
    setRemaining(lengthOf(modeRef.current));
  }, []);
  const switchMode = useCallback((next) => {
    setRunning(false);
    setMode(next);
    setRemaining(lengthOf(next));
  }, []);

  const total = lengthOf(mode);
  return { mode, remaining, running, rounds, total, progress: 1 - remaining / total, start, pause, reset, switchMode };
}
