'use client';

import { useCallback } from 'react';
import { useSettingsStore } from '@/store/useSettingsStore';

export function useHaptics() {
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);

  const vibrate = useCallback(
    (pattern: number | number[] = 10) => {
      if (!hapticsEnabled || typeof navigator === 'undefined' || !('vibrate' in navigator)) {
        return;
      }
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignore unsupported environments
      }
    },
    [hapticsEnabled]
  );

  return { vibrate };
}
