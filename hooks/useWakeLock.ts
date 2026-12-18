'use client';

import { useEffect } from 'react';

export function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || typeof navigator === 'undefined' || !('wakeLock' in navigator)) {
      return;
    }

    let sentinel: WakeLockSentinel | null = null;
    let cancelled = false;

    const requestLock = async () => {
      try {
        sentinel = await navigator.wakeLock.request('screen');
      } catch {
        // Wake lock can fail on battery saver or unsupported contexts
      }
    };

    void requestLock();

    const handleVisibility = () => {
      if (!cancelled && document.visibilityState === 'visible') {
        void requestLock();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibility);
      if (sentinel) {
        void sentinel.release().catch(() => {});
      }
    };
  }, [active]);
}
