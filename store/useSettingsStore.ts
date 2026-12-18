'use client';

import { create } from 'zustand';
import type { LanguageMode } from '@/engine/orp';
import { DEFAULT_MULTIPLIERS, type PauseMultipliers } from '@/engine/timing';
import { readStorage, removeStorage, writeStorage } from '@/utils/storage';

export type ReaderTheme = 'light' | 'dark' | 'sepia' | 'amoled' | 'auto';
export type ReaderFont =
  | 'sans'
  | 'serif'
  | 'mono'
  | 'accessible'
  | 'bangla-sans'
  | 'bangla-serif';
export type UiLanguage = 'en' | 'bn';

export interface AccentOption {
  id: string;
  label: string;
  hex: string;
}

export const ACCENT_OPTIONS: AccentOption[] = [
  { id: 'coral', label: 'Coral', hex: '#E5484D' },
  { id: 'cobalt', label: 'Cobalt', hex: '#2563EB' },
  { id: 'emerald', label: 'Emerald', hex: '#059669' },
  { id: 'amber', label: 'Amber', hex: '#D97706' },
  { id: 'violet', label: 'Violet', hex: '#7C3AED' },
  { id: 'teal', label: 'Teal', hex: '#0D9488' },
];

export const THEME_ORDER: ReaderTheme[] = ['light', 'sepia', 'dark', 'amoled', 'auto'];

export interface SettingsValues {
  // Reading
  wpm: number;
  smartPause: boolean;
  multipliers: PauseMultipliers;
  rampUpEnabled: boolean;
  rampUpDurationSec: number;
  speedTrainerEnabled: boolean;
  speedTrainerCapWpm: number;
  adaptiveEnabled: boolean;
  chunkSize: 1 | 2 | 3;
  ghostWordsEnabled: boolean;

  // Display
  theme: ReaderTheme;
  accentColor: string;
  fontFamily: ReaderFont;
  fontSize: number;
  showOrpHighlight: boolean;
  fixationGuides: boolean;
  fixationHorizontalLine: boolean;
  zenMode: boolean;
  blueLightFilter: number; // 0..0.4
  brightnessDimmer: number; // 0..0.5
  splitContextView: boolean;

  // Focus
  focusMode: boolean;
  autoHideDelayMs: number;
  focusDurationMin: number;
  breakDurationMin: number;
  dailyGoalWords: number;
  wakeLockEnabled: boolean;
  hapticsEnabled: boolean;
  dndReminderDismissed: boolean;

  // Language & Input
  uiLanguage: UiLanguage;
  languageMode: LanguageMode;
  enableUrlImport: boolean;
}

export interface SettingsState extends SettingsValues {
  hydrated: boolean;
  hydrate: () => void;
  setWpm: (wpm: number) => void;
  stepWpm: (delta: number) => void;
  updateSetting: <K extends keyof SettingsValues>(key: K, value: SettingsValues[K]) => void;
  updateMultiplier: <K extends keyof PauseMultipliers>(key: K, value: number) => void;
  cycleTheme: () => void;
  importSettings: (partial: Partial<SettingsValues>) => void;
  resetSettings: () => void;
}

const STORAGE_KEY = 'flash_reader_settings_v2';

export const DEFAULT_SETTINGS: SettingsValues = {
  wpm: 300,
  smartPause: true,
  multipliers: { ...DEFAULT_MULTIPLIERS },
  rampUpEnabled: false,
  rampUpDurationSec: 30,
  speedTrainerEnabled: false,
  speedTrainerCapWpm: 700,
  adaptiveEnabled: false,
  chunkSize: 1,
  ghostWordsEnabled: false,

  theme: 'auto',
  accentColor: '#E5484D',
  fontFamily: 'sans',
  fontSize: 72,
  showOrpHighlight: true,
  fixationGuides: true,
  fixationHorizontalLine: false,
  zenMode: false,
  blueLightFilter: 0,
  brightnessDimmer: 0,
  splitContextView: false,

  focusMode: true,
  autoHideDelayMs: 2000,
  focusDurationMin: 25,
  breakDurationMin: 5,
  dailyGoalWords: 1500,
  wakeLockEnabled: true,
  hapticsEnabled: true,
  dndReminderDismissed: false,

  uiLanguage: 'en',
  languageMode: 'auto',
  enableUrlImport: false,
};

function extractSnapshot(state: SettingsState): SettingsValues {
  const out = {} as SettingsValues;
  (Object.keys(DEFAULT_SETTINGS) as (keyof SettingsValues)[]).forEach((k) => {
    (out as unknown as Record<string, unknown>)[k] = state[k];
  });
  return out;
}

function persist(state: SettingsState) {
  writeStorage(STORAGE_KEY, extractSnapshot(state));
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  ...DEFAULT_SETTINGS,
  hydrated: false,

  hydrate: () => {
    if (get().hydrated) return;
    const saved = readStorage<Partial<SettingsValues> | null>(STORAGE_KEY, null);
    // Fallback to v1 settings if migrating
    const v1Saved = !saved
      ? readStorage<Partial<SettingsValues> | null>('flash_reader_settings_v1', null)
      : null;
    const mergedSource = saved ?? v1Saved ?? {};
    set({
      ...DEFAULT_SETTINGS,
      ...mergedSource,
      multipliers: {
        ...DEFAULT_MULTIPLIERS,
        ...(mergedSource.multipliers ?? {}),
      },
      hydrated: true,
    });
  },

  setWpm: (wpm) => {
    const clamped = Math.max(100, Math.min(1200, Math.round(wpm)));
    set({ wpm: clamped });
    persist(get());
  },

  stepWpm: (delta) => {
    const next = Math.max(100, Math.min(1200, get().wpm + delta));
    set({ wpm: next });
    persist(get());
  },

  updateSetting: (key, value) => {
    set({ [key]: value } as Partial<SettingsState>);
    persist(get());
  },

  updateMultiplier: (key, value) => {
    const clamped = Math.max(1, Math.min(5, Number(value.toFixed(1))));
    const next = { ...get().multipliers, [key]: clamped };
    set({ multipliers: next });
    persist(get());
  },

  cycleTheme: () => {
    const current = get().theme;
    const idx = THEME_ORDER.indexOf(current);
    const next = THEME_ORDER[(idx + 1) % THEME_ORDER.length];
    set({ theme: next });
    persist(get());
  },

  importSettings: (partial) => {
    set({
      ...DEFAULT_SETTINGS,
      ...partial,
      multipliers: {
        ...DEFAULT_MULTIPLIERS,
        ...(partial.multipliers ?? {}),
      },
      hydrated: true,
    });
    persist(get());
  },

  resetSettings: () => {
    removeStorage(STORAGE_KEY);
    removeStorage('flash_reader_settings_v1');
    set({ ...DEFAULT_SETTINGS, hydrated: true });
  },
}));
