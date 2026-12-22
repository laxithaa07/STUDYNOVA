import { useEffect, useState } from 'react';

/**
 * Returns the current Date and re-renders every `intervalMs` so reminder labels stay fresh.
 * The interval is cleared on unmount, and the clock refreshes when the tab becomes visible again.
 */
export default function useNow(intervalMs = 30000) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const tick = () => setNow(new Date());
    const id = setInterval(tick, intervalMs);
    const onVisible = () => {
      if (document.visibilityState === 'visible') tick();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [intervalMs]);

  return now;
}
