'use client';

import { useEffect } from 'react';
import { useLibraryStore } from '@/store/useLibraryStore';
import { useReaderStore } from '@/store/useReaderStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useSoundStore } from '@/store/useSoundStore';
import { useStatsStore } from '@/store/useStatsStore';

export function ThemeAndHydrationSync() {
  const theme = useSettingsStore((s) => s.theme);
  const accentColor = useSettingsStore((s) => s.accentColor);
  const hydrateSettings = useSettingsStore((s) => s.hydrate);
  const hydrateLibrary = useLibraryStore((s) => s.hydrate);
  const hydrateStats = useStatsStore((s) => s.hydrate);
  const hydrateSound = useSoundStore((s) => s.hydrate);
  const restoreSavedSession = useReaderStore((s) => s.restoreSavedSession);

  useEffect(() => {
    hydrateSettings();
    hydrateLibrary();
    hydrateStats();
    hydrateSound();
    restoreSavedSession();

    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      if (process.env.NODE_ENV === 'production') {
        navigator.serviceWorker.register('/sw.js').catch(() => {
          // Service worker registration skipped in restricted preview contexts
        });
      } else {
        navigator.serviceWorker.getRegistrations().then((regs) => {
          regs.forEach((reg) => {
            void reg.unregister();
          });
        }).catch(() => {});
        if ('caches' in window) {
          caches.keys().then((keys) => {
            keys.forEach((k) => {
              void caches.delete(k);
            });
          }).catch(() => {});
        }
      }
    }
  }, [hydrateSettings, hydrateLibrary, hydrateStats, hydrateSound, restoreSavedSession]);

  useEffect(() => {
    const resolveTheme = () => {
      if (theme === 'auto') {
        const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
        return prefersDark ? 'dark' : 'light';
      }
      return theme;
    };

    const apply = () => {
      const resolved = resolveTheme();
      document.documentElement.setAttribute('data-theme', resolved);
      document.documentElement.style.setProperty('--accent', accentColor);
    };

    apply();

    if (theme === 'auto' && window.matchMedia) {
      const mql = window.matchMedia('(prefers-color-scheme: dark)');
      mql.addEventListener('change', apply);
      return () => mql.removeEventListener('change', apply);
    }
  }, [theme, accentColor]);

  return null;
}
