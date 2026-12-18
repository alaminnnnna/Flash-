'use client';

import React, { useMemo } from 'react';
import { Award, Gauge, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useStatsStore } from '@/store/useStatsStore';
import {
  computeDailyStreak,
  computeEffectiveWpm,
  computeLongestStreak,
  computeMilestones,
  formatDuration,
  getHeatmapCells,
  getLastSevenDaysStats,
  toLocalDateKey,
} from '@/utils/stats';

interface StatsViewProps {
  open: boolean;
  onClose: () => void;
  onOpenCalibration?: () => void;
}

export function StatsView({ open, onClose, onOpenCalibration }: StatsViewProps) {
  const dailyStats = useStatsStore((s) => s.dailyStats);
  const sessionWordsRead = useStatsStore((s) => s.sessionWordsRead);
  const sessionSecondsSpent = useStatsStore((s) => s.sessionSecondsSpent);
  const bestSessionWpm = useStatsStore((s) => s.bestSessionWpm);
  const calibrationHistory = useStatsStore((s) => s.calibrationHistory);
  const dailyGoalWords = useSettingsStore((s) => s.dailyGoalWords);

  const todayEntry = dailyStats[toLocalDateKey()] ?? { wordsRead: 0, secondsSpent: 0 };
  const streak = useMemo(() => computeDailyStreak(dailyStats), [dailyStats]);
  const longestStreak = useMemo(() => computeLongestStreak(dailyStats), [dailyStats]);
  const sevenDays = useMemo(() => getLastSevenDaysStats(dailyStats), [dailyStats]);
  const heatmap = useMemo(() => getHeatmapCells(dailyStats, 182), [dailyStats]);

  const totalWordsAllTime = useMemo(
    () => Object.values(dailyStats).reduce((acc, d) => acc + d.wordsRead, 0),
    [dailyStats]
  );

  const milestones = useMemo(
    () =>
      computeMilestones({
        totalWordsAllTime,
        longestStreak,
        bestWpm: bestSessionWpm,
      }),
    [totalWordsAllTime, longestStreak, bestSessionWpm]
  );

  const effectiveWpm = computeEffectiveWpm(sessionWordsRead, sessionSecondsSpent);
  const maxDayWords = Math.max(100, ...sevenDays.map((d) => d.wordsRead));
  const goalPct = Math.min(
    100,
    Math.round((todayEntry.wordsRead / Math.max(100, dailyGoalWords)) * 100)
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/45 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Reading statistics"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 10 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[86dvh] flex flex-col rounded-[24px] overflow-hidden"
            style={{
              backgroundColor: 'var(--bg-surface)',
              boxShadow: 'var(--stage-shadow)',
            }}
          >
            <div
              className="flex items-center justify-between gap-4 px-6 py-4 border-b"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <div>
                <h2 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
                  Reading Stats & Insights
                </h2>
                <p className="text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
                  Today: {todayEntry.wordsRead.toLocaleString()} / {dailyGoalWords.toLocaleString()} words ({goalPct}% goal)
                </p>
              </div>
              <div className="flex items-center gap-2">
                {onOpenCalibration && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenCalibration();
                    }}
                    className="min-h-[36px] px-3 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[var(--bg-subtle)]"
                    style={{ color: 'var(--accent)' }}
                  >
                    <Gauge className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>WPM Test</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close statistics"
                  className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center hover:bg-[var(--bg-subtle)]"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Summary stat cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <StatCard label="Session words" value={sessionWordsRead.toLocaleString()} />
                <StatCard label="Session time" value={formatDuration(sessionSecondsSpent)} />
                <StatCard
                  label="Effective WPM"
                  value={effectiveWpm > 0 ? `${effectiveWpm}` : '—'}
                />
                <StatCard
                  label="Streak / Best"
                  value={`${streak}d · ${longestStreak}d`}
                  accent
                />
              </div>

              {/* 7-day bar chart */}
              <div className="rounded-2xl p-5" style={{ backgroundColor: 'var(--bg-canvas)' }}>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    Last 7 days
                  </span>
                  <span className="text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
                    {sevenDays.reduce((acc, d) => acc + d.wordsRead, 0).toLocaleString()} words total
                  </span>
                </div>

                <div className="grid grid-cols-7 gap-2 items-end h-32 pt-2">
                  {sevenDays.map((day) => {
                    const heightPct =
                      day.wordsRead > 0
                        ? Math.max(8, Math.round((day.wordsRead / maxDayWords) * 100))
                        : 4;
                    return (
                      <div
                        key={day.dateKey}
                        className="h-full flex flex-col items-center justify-end gap-1.5"
                        title={`${day.label}: ${day.wordsRead.toLocaleString()} words · ${day.avgWpm} WPM`}
                      >
                        <div className="w-full flex-1 flex flex-col items-center justify-end gap-1">
                          {day.wordsRead > 0 && (
                            <span className="text-[10px] tabular-nums leading-none" style={{ color: 'var(--text-muted)' }}>
                              {day.wordsRead}
                            </span>
                          )}
                          <div
                            className="w-full max-w-[28px] rounded-t-lg transition-all duration-300"
                            style={{
                              height: `${heightPct}%`,
                              backgroundColor: day.wordsRead > 0 ? 'var(--accent)' : 'var(--bg-subtle)',
                              opacity: day.wordsRead > 0 ? 0.9 : 0.6,
                            }}
                          />
                        </div>
                        <span
                          className="text-[11px] font-medium"
                          style={{
                            color: day.label === 'Today' ? 'var(--text-primary)' : 'var(--text-muted)',
                          }}
                        >
                          {day.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 26-Week Activity Heatmap */}
              <div className="rounded-2xl p-5 space-y-3" style={{ backgroundColor: 'var(--bg-canvas)' }}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    Reading activity (26 weeks)
                  </span>
                  <span className="text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
                    {totalWordsAllTime.toLocaleString()} all-time words
                  </span>
                </div>
                <div className="grid grid-flow-col grid-rows-7 gap-1 overflow-x-auto pb-1">
                  {heatmap.map((cell) => (
                    <div
                      key={cell.dateKey}
                      title={`${cell.dateKey}: ${cell.wordsRead.toLocaleString()} words`}
                      className="w-3 h-3 rounded-[3px]"
                      style={{
                        backgroundColor: cell.level === 0 ? 'var(--bg-subtle)' : 'var(--accent)',
                        opacity:
                          cell.level === 0
                            ? 0.55
                            : cell.level === 1
                            ? 0.3
                            : cell.level === 2
                            ? 0.55
                            : cell.level === 3
                            ? 0.8
                            : 1,
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Milestones */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                  <Award className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>Milestones</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {milestones.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-2xl p-3.5 flex items-start justify-between gap-3"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        opacity: m.achieved ? 1 : 0.55,
                      }}
                    >
                      <div>
                        <div className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                          {m.title}
                        </div>
                        <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                          {m.description}
                        </p>
                      </div>
                      <span
                        className="text-[11px] font-semibold shrink-0"
                        style={{ color: m.achieved ? 'var(--accent)' : 'var(--text-muted)' }}
                      >
                        {m.achieved ? 'Unlocked' : 'Locked'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Calibration History */}
              {calibrationHistory.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                    Calibration history
                  </span>
                  <div className="space-y-1.5">
                    {calibrationHistory.slice(0, 4).map((cal) => (
                      <div
                        key={cal.id}
                        className="flex items-center justify-between text-xs rounded-xl px-3.5 py-2.5 tabular-nums"
                        style={{ backgroundColor: 'var(--bg-canvas)' }}
                      >
                        <span style={{ color: 'var(--text-secondary)' }}>
                          {new Date(cal.date).toLocaleDateString()}
                        </span>
                        <span style={{ color: 'var(--text-primary)' }}>
                          {cal.rawWpm} WPM · {cal.comprehensionPct}% comprehension · Recommended{' '}
                          <strong style={{ color: 'var(--accent)' }}>{cal.recommendedWpm} WPM</strong>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function StatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="rounded-2xl p-3.5 space-y-1" style={{ backgroundColor: 'var(--bg-canvas)' }}>
      <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
        {label}
      </div>
      <div
        className="text-lg font-semibold tabular-nums"
        style={{ color: accent ? 'var(--accent)' : 'var(--text-primary)' }}
      >
        {value}
      </div>
    </div>
  );
}
