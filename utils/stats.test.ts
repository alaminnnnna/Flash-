import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDailyStreak,
  computeEffectiveWpm,
  formatDuration,
  getLastSevenDaysStats,
} from './stats';

test('computeDailyStreak counts consecutive days with >= 60s reading', () => {
  const stats = {
    '2026-12-18': { wordsRead: 500, secondsSpent: 90 },
    '2026-12-17': { wordsRead: 400, secondsSpent: 65 },
    '2026-12-16': { wordsRead: 350, secondsSpent: 60 },
    '2026-12-15': { wordsRead: 100, secondsSpent: 30 }, // below 60s breaks streak
  };
  assert.equal(computeDailyStreak(stats, '2026-12-18'), 3);
});

test('computeDailyStreak preserves active streak from yesterday if today has not hit 60s yet', () => {
  const stats = {
    '2026-12-18': { wordsRead: 50, secondsSpent: 12 },
    '2026-12-17': { wordsRead: 400, secondsSpent: 120 },
    '2026-12-16': { wordsRead: 300, secondsSpent: 75 },
  };
  assert.equal(computeDailyStreak(stats, '2026-12-18'), 2);
});

test('getLastSevenDaysStats returns 7 chronological entries ending Today', () => {
  const points = getLastSevenDaysStats(
    {
      '2026-12-18': { wordsRead: 600, secondsSpent: 120 },
      '2026-12-14': { wordsRead: 300, secondsSpent: 60 },
    },
    '2026-12-18'
  );
  assert.equal(points.length, 7);
  assert.equal(points[0].dateKey, '2026-12-12');
  assert.equal(points[6].dateKey, '2026-12-18');
  assert.equal(points[6].label, 'Today');
  assert.equal(points[6].wordsRead, 600);
  assert.equal(points[2].wordsRead, 300);
});

test('computeEffectiveWpm and formatDuration compute cleanly', () => {
  assert.equal(computeEffectiveWpm(300, 60), 300);
  assert.equal(computeEffectiveWpm(150, 30), 300);
  assert.equal(computeEffectiveWpm(0, 10), 0);
  assert.equal(formatDuration(45), '45s');
  assert.equal(formatDuration(125), '2m 5s');
  assert.equal(formatDuration(3660), '1h 1m');
});
