'use client';

import { useEffect, useRef, useState } from 'react';

export function useIdleHide(isPlaying: boolean, focusModeEnabled: boolean, delayMs = 2000) {
  const active = isPlaying && focusModeEnabled;
  const [isIdle, setIsIdle] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const clear = () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };

    if (!active) {
      clear();
      const resetTimer = setTimeout(() => setIsIdle(false), 0);
      return () => clearTimeout(resetTimer);
    }

    const scheduleIdle = () => {
      clear();
      setIsIdle(false);
      timerRef.current = setTimeout(() => {
        setIsIdle(true);
      }, delayMs);
    };

    const initTimer = setTimeout(scheduleIdle, 0);

    const handleActivity = () => {
      scheduleIdle();
    };

    window.addEventListener('mousemove', handleActivity, { passive: true });
    window.addEventListener('mousedown', handleActivity, { passive: true });
    window.addEventListener('touchstart', handleActivity, { passive: true });
    window.addEventListener('keydown', handleActivity, { passive: true });

    return () => {
      clear();
      clearTimeout(initTimer);
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('mousedown', handleActivity);
      window.removeEventListener('touchstart', handleActivity);
      window.removeEventListener('keydown', handleActivity);
    };
  }, [active, delayMs]);

  return active && isIdle;
}
