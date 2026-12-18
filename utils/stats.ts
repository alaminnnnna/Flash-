export interface DailyStatEntry {
  wordsRead: number;
  secondsSpent: number;
  peakWpm?: number;
}

export type DailyStatsMap = Record<string, DailyStatEntry>;

export interface SevenDayPoint {
  dateKey: string;
  label: string;
  wordsRead: number;
  secondsSpent: number;
  avgWpm: number;
}

export interface HeatmapCell {
  dateKey: string;
  wordsRead: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  achieved: boolean;
}

export function toLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function shiftDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  return toLocalDateKey(dt);
}

export function computeDailyStreak(
  dailyStats: DailyStatsMap,
  todayKey: string = toLocalDateKey(),
  minSecondsPerDay = 60
): number {
  const todayEntry = dailyStats[todayKey];
  const todayQualifies = (todayEntry?.secondsSpent ?? 0) >= minSecondsPerDay;

  let cursor = todayQualifies ? todayKey : shiftDateKey(todayKey, -1);
  let streak = 0;

  while (true) {
    const entry = dailyStats[cursor];
    if (!entry || entry.secondsSpent < minSecondsPerDay) {
      break;
    }
    streak += 1;
    cursor = shiftDateKey(cursor, -1);
  }

  return streak;
}

export function computeLongestStreak(
  dailyStats: DailyStatsMap,
  minSecondsPerDay = 60
): number {
  const qualifyingDates = Object.keys(dailyStats)
    .filter((k) => (dailyStats[k]?.secondsSpent ?? 0) >= minSecondsPerDay)
    .sort();

  if (qualifyingDates.length === 0) return 0;

  let longest = 1;
  let current = 1;
  for (let i = 1; i < qualifyingDates.length; i++) {
    if (shiftDateKey(qualifyingDates[i - 1], 1) === qualifyingDates[i]) {
      current += 1;
      if (current > longest) longest = current;
    } else {
      current = 1;
    }
  }
  return longest;
}

const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function getLastSevenDaysStats(
  dailyStats: DailyStatsMap,
  todayKey: string = toLocalDateKey()
): SevenDayPoint[] {
  const points: SevenDayPoint[] = [];
  for (let offset = -6; offset <= 0; offset++) {
    const dateKey = shiftDateKey(todayKey, offset);
    const [y, m, d] = dateKey.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    const entry = dailyStats[dateKey];
    const words = entry?.wordsRead ?? 0;
    const secs = entry?.secondsSpent ?? 0;
    points.push({
      dateKey,
      label: offset === 0 ? 'Today' : WEEKDAY_SHORT[dt.getDay()],
      wordsRead: words,
      secondsSpent: secs,
      avgWpm: computeEffectiveWpm(words, secs),
    });
  }
  return points;
}

/**
 * Generates a 26-week (182-day) or 52-week (364-day) calendar heatmap ending today.
 */
export function getHeatmapCells(
  dailyStats: DailyStatsMap,
  days = 182,
  todayKey: string = toLocalDateKey()
): HeatmapCell[] {
  const cells: HeatmapCell[] = [];
  for (let offset = -(days - 1); offset <= 0; offset++) {
    const dateKey = shiftDateKey(todayKey, offset);
    const wordsRead = dailyStats[dateKey]?.wordsRead ?? 0;
    let level: 0 | 1 | 2 | 3 | 4 = 0;
    if (wordsRead >= 3000) level = 4;
    else if (wordsRead >= 1500) level = 3;
    else if (wordsRead >= 500) level = 2;
    else if (wordsRead > 0) level = 1;
    cells.push({ dateKey, wordsRead, level });
  }
  return cells;
}

export function computeMilestones(params: {
  totalWordsAllTime: number;
  longestStreak: number;
  bestWpm: number;
}): Milestone[] {
  return [
    {
      id: 'words-1k',
      title: 'First 1,000 Words',
      description: 'Complete your first thousand RSVP words.',
      achieved: params.totalWordsAllTime >= 1000,
    },
    {
      id: 'words-10k',
      title: '10k Club',
      description: 'Read 10,000 words total in Flash.',
      achieved: params.totalWordsAllTime >= 10000,
    },
    {
      id: 'streak-7',
      title: '7-Day Focus Streak',
      description: 'Read for at least 1 minute on 7 consecutive days.',
      achieved: params.longestStreak >= 7,
    },
    {
      id: 'wpm-500',
      title: '500 WPM Pace',
      description: 'Sustain or calibrate reading at 500 WPM or faster.',
      achieved: params.bestWpm >= 500,
    },
  ];
}

export function computeEffectiveWpm(wordsRead: number, secondsSpent: number): number {
  if (wordsRead <= 0 || secondsSpent <= 0) return 0;
  return Math.round((wordsRead / secondsSpent) * 60);
}

export function formatDuration(totalSeconds: number): string {
  const clamped = Math.max(0, Math.round(totalSeconds));
  if (clamped < 60) return `${clamped}s`;
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  if (mins < 60) {
    return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
  }
  const hours = Math.floor(mins / 60);
  const remMins = mins % 60;
  return remMins > 0 ? `${hours}h ${remMins}m` : `${hours}h`;
}
