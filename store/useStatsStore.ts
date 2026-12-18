'use client';

import { create } from 'zustand';
import {
  computeLongestStreak,
  computeMilestones,
  type DailyStatsMap,
  toLocalDateKey,
} from '@/utils/stats';
import { readStorage, removeStorage, writeStorage } from '@/utils/storage';

export interface CalibrationRecord {
  id: string;
  date: number;
  rawWpm: number;
  comprehensionPct: number;
  recommendedWpm: number;
}

interface PersistedStats {
  dailyStats: DailyStatsMap;
  bestSessionWpm: number;
  calibrationHistory: CalibrationRecord[];
  unlockedMilestoneIds: string[];
}

export interface StatsState extends PersistedStats {
  sessionWordsRead: number;
  sessionSecondsSpent: number;
  toastMilestoneTitle: string | null;
  hydrated: boolean;

  hydrate: () => void;
  recordReadingActivity: (wordsIncrement: number, secondsIncrement: number, currentWpm?: number) => void;
  recordCalibration: (record: Omit<CalibrationRecord, 'id' | 'date'>) => void;
  dismissMilestoneToast: () => void;
  importStats: (data: Partial<PersistedStats>) => void;
  resetAllStats: () => void;
}

const STORAGE_KEY = 'flash_reader_stats_v2';

function persist(state: PersistedStats) {
  writeStorage<PersistedStats>(STORAGE_KEY, {
    dailyStats: state.dailyStats,
    bestSessionWpm: state.bestSessionWpm,
    calibrationHistory: state.calibrationHistory,
    unlockedMilestoneIds: state.unlockedMilestoneIds,
  });
}

export const useStatsStore = create<StatsState>((set, get) => ({
  dailyStats: {},
  bestSessionWpm: 0,
  calibrationHistory: [],
  unlockedMilestoneIds: [],
  sessionWordsRead: 0,
  sessionSecondsSpent: 0,
  toastMilestoneTitle: null,
  hydrated: false,

  hydrate: () => {
    if (get().hydrated) return;
    const saved = readStorage<Partial<PersistedStats> | null>(STORAGE_KEY, null);
    // Migrate dailyStats from v1 library storage if present
    const v1Lib = !saved
      ? readStorage<{ dailyStats?: DailyStatsMap } | null>('flash_reader_library_v1', null)
      : null;

    set({
      dailyStats: saved?.dailyStats ?? v1Lib?.dailyStats ?? {},
      bestSessionWpm: saved?.bestSessionWpm ?? 0,
      calibrationHistory: saved?.calibrationHistory ?? [],
      unlockedMilestoneIds: saved?.unlockedMilestoneIds ?? [],
      hydrated: true,
    });
  },

  recordReadingActivity: (wordsIncrement, secondsIncrement, currentWpm = 0) => {
    if (wordsIncrement <= 0 && secondsIncrement <= 0) return;
    const todayKey = toLocalDateKey();
    const currentDaily = get().dailyStats;
    const prevToday = currentDaily[todayKey] ?? { wordsRead: 0, secondsSpent: 0, peakWpm: 0 };

    const nextDaily: DailyStatsMap = {
      ...currentDaily,
      [todayKey]: {
        wordsRead: prevToday.wordsRead + wordsIncrement,
        secondsSpent: prevToday.secondsSpent + secondsIncrement,
        peakWpm: Math.max(prevToday.peakWpm ?? 0, currentWpm),
      },
    };

    const nextBestWpm = Math.max(get().bestSessionWpm, currentWpm);
    const totalWordsAllTime = Object.values(nextDaily).reduce((acc, d) => acc + d.wordsRead, 0);
    const longestStreak = computeLongestStreak(nextDaily);

    const milestones = computeMilestones({
      totalWordsAllTime,
      longestStreak,
      bestWpm: nextBestWpm,
    });
    const prevUnlocked = new Set(get().unlockedMilestoneIds);
    let newlyUnlockedTitle: string | null = get().toastMilestoneTitle;
    const nextUnlockedIds = [...prevUnlocked];

    for (const m of milestones) {
      if (m.achieved && !prevUnlocked.has(m.id)) {
        nextUnlockedIds.push(m.id);
        newlyUnlockedTitle = m.title;
      }
    }

    const nextState: PersistedStats = {
      dailyStats: nextDaily,
      bestSessionWpm: nextBestWpm,
      calibrationHistory: get().calibrationHistory,
      unlockedMilestoneIds: nextUnlockedIds,
    };

    set({
      ...nextState,
      sessionWordsRead: get().sessionWordsRead + wordsIncrement,
      sessionSecondsSpent: get().sessionSecondsSpent + secondsIncrement,
      toastMilestoneTitle: newlyUnlockedTitle,
    });
    persist(nextState);
  },

  recordCalibration: (record) => {
    const entry: CalibrationRecord = {
      ...record,
      id: `cal_${Date.now()}`,
      date: Date.now(),
    };
    const nextHistory = [entry, ...get().calibrationHistory].slice(0, 20);
    const nextBest = Math.max(get().bestSessionWpm, record.recommendedWpm);
    const nextState: PersistedStats = {
      dailyStats: get().dailyStats,
      bestSessionWpm: nextBest,
      calibrationHistory: nextHistory,
      unlockedMilestoneIds: get().unlockedMilestoneIds,
    };
    set(nextState);
    persist(nextState);
  },

  dismissMilestoneToast: () => set({ toastMilestoneTitle: null }),

  importStats: (data) => {
    const nextState: PersistedStats = {
      dailyStats: data.dailyStats ?? {},
      bestSessionWpm: data.bestSessionWpm ?? 0,
      calibrationHistory: data.calibrationHistory ?? [],
      unlockedMilestoneIds: data.unlockedMilestoneIds ?? [],
    };
    set({ ...nextState, hydrated: true });
    persist(nextState);
  },

  resetAllStats: () => {
    removeStorage(STORAGE_KEY);
    set({
      dailyStats: {},
      bestSessionWpm: 0,
      calibrationHistory: [],
      unlockedMilestoneIds: [],
      sessionWordsRead: 0,
      sessionSecondsSpent: 0,
      toastMilestoneTitle: null,
      hydrated: true,
    });
  },
}));
