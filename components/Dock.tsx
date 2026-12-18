'use client';

import React, { useState } from 'react';
import {
  AlignLeft,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Headphones,
  Minus,
  PanelRight,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Settings,
  SkipBack,
  SkipForward,
  Timer,
} from 'lucide-react';
import { useHaptics } from '@/hooks/useHaptics';
import { useReaderStore } from '@/store/useReaderStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useSoundStore } from '@/store/useSoundStore';
import { useStatsStore } from '@/store/useStatsStore';
import { toLocalDateKey } from '@/utils/stats';
import { ProgressBar } from './ProgressBar';

interface DockProps {
  onOpenContext: () => void;
  onOpenSound: () => void;
  onOpenSettings: () => void;
  onBookmarkToast: () => void;
}

export function Dock({
  onOpenContext,
  onOpenSound,
  onOpenSettings,
  onBookmarkToast,
}: DockProps) {
  const isPlaying = useReaderStore((s) => s.isPlaying);
  const effectiveWpm = useReaderStore((s) => s.effectiveWpm);
  const sessionPhase = useReaderStore((s) => s.sessionPhase);
  const sessionSecondsLeft = useReaderStore((s) => s.sessionSecondsLeft);
  const togglePlay = useReaderStore((s) => s.togglePlay);
  const restart = useReaderStore((s) => s.restart);
  const jumpWords = useReaderStore((s) => s.jumpWords);
  const jumpSentence = useReaderStore((s) => s.jumpSentence);
  const jumpParagraph = useReaderStore((s) => s.jumpParagraph);
  const syncTimingChanges = useReaderStore((s) => s.syncTimingChanges);
  const bookmarkCurrent = useReaderStore((s) => s.bookmarkCurrent);
  const startFocusSession = useReaderStore((s) => s.startFocusSession);
  const endFocusSession = useReaderStore((s) => s.endFocusSession);

  const wpm = useSettingsStore((s) => s.wpm);
  const rampUpEnabled = useSettingsStore((s) => s.rampUpEnabled);
  const splitContextView = useSettingsStore((s) => s.splitContextView);
  const dailyGoalWords = useSettingsStore((s) => s.dailyGoalWords);
  const setWpm = useSettingsStore((s) => s.setWpm);
  const stepWpm = useSettingsStore((s) => s.stepWpm);
  const updateSetting = useSettingsStore((s) => s.updateSetting);

  const soundPlaying = useSoundStore((s) => s.isPlaying);
  const togglePlaySound = useSoundStore((s) => s.togglePlaySound);

  const dailyStats = useStatsStore((s) => s.dailyStats);
  const todayWords = dailyStats[toLocalDateKey()]?.wordsRead ?? 0;
  const goalPct = Math.min(100, Math.round((todayWords / Math.max(100, dailyGoalWords)) * 100));

  const { vibrate } = useHaptics();
  const [mobileExpanded, setMobileExpanded] = useState(false);

  const handleSetWpm = (val: number) => {
    setWpm(val);
    syncTimingChanges();
  };

  const handleStepWpm = (delta: number) => {
    vibrate(8);
    stepWpm(delta);
    syncTimingChanges();
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="w-full space-y-3">
      {/* Mobile Expandable Glass Sheet Dock (portrait < sm) */}
      <div
        className="sm:hidden rounded-[24px] p-3 backdrop-blur-md theme-transition"
        style={{
          backgroundColor: 'var(--bg-glass)',
          boxShadow: 'var(--stage-shadow)',
        }}
      >
        {/* Drag / tap handle to expand sheet */}
        <button
          type="button"
          onClick={() => setMobileExpanded((v) => !v)}
          aria-expanded={mobileExpanded}
          aria-label="Expand dock controls"
          className="w-full flex items-center justify-center py-1 mb-1"
        >
          <span
            className="w-9 h-1 rounded-full block"
            style={{ backgroundColor: 'var(--guide-color)' }}
          />
          <ChevronUp
            className={`w-3.5 h-3.5 ml-1.5 transition-transform ${
              mobileExpanded ? 'rotate-180' : ''
            }`}
            style={{ color: 'var(--text-muted)' }}
          />
        </button>

        {/* Primary mobile thumb row */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              vibrate(8);
              jumpWords(-10);
            }}
            aria-label="Rewind 10 words"
            className="min-h-[44px] min-w-[44px] rounded-2xl flex items-center justify-center active:scale-[0.96] hover:bg-[var(--bg-subtle)]"
            style={{ color: 'var(--text-secondary)' }}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => handleStepWpm(-25)}
            aria-label="Decrease speed by 25 WPM"
            className="min-h-[44px] px-2.5 rounded-2xl text-xs font-medium tabular-nums active:scale-[0.96] hover:bg-[var(--bg-subtle)]"
            style={{ color: 'var(--text-secondary)' }}
          >
            -25
          </button>

          <button
            type="button"
            onClick={() => {
              vibrate(12);
              togglePlay();
            }}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            data-testid="play-pause-mobile"
            className="w-14 h-14 rounded-full flex items-center justify-center shadow-md active:scale-[0.96] transition-transform"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-contrast)',
            }}
          >
            {isPlaying ? (
              <Pause className="w-6 h-6 fill-current" />
            ) : (
              <Play className="w-6 h-6 fill-current ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => handleStepWpm(25)}
            aria-label="Increase speed by 25 WPM"
            className="min-h-[44px] px-2.5 rounded-2xl text-xs font-medium tabular-nums active:scale-[0.96] hover:bg-[var(--bg-subtle)]"
            style={{ color: 'var(--text-secondary)' }}
          >
            +25
          </button>

          <button
            type="button"
            onClick={() => {
              vibrate(8);
              jumpWords(10);
            }}
            aria-label="Forward 10 words"
            className="min-h-[44px] min-w-[44px] rounded-2xl flex items-center justify-center active:scale-[0.96] hover:bg-[var(--bg-subtle)]"
            style={{ color: 'var(--text-secondary)' }}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Compact WPM + Goal line */}
        <div
          className="flex items-center justify-between px-2 pt-2 text-[11px] tabular-nums"
          style={{ color: 'var(--text-muted)' }}
        >
          <span>{wpm} WPM</span>
          <span>Goal {goalPct}%</span>
        </div>

        {/* Expanded Mobile Bottom Sheet inside Dock */}
        {mobileExpanded && (
          <div className="pt-4 mt-3 border-t space-y-4" style={{ borderColor: 'var(--border-hairline)' }}>
            <ProgressBar />

            <input
              type="range"
              min={100}
              max={1200}
              step={10}
              value={wpm}
              onChange={(e) => handleSetWpm(Number(e.target.value))}
              aria-label="Reading speed slider"
              className="flash-slider w-full"
            />

            <div className="grid grid-cols-4 gap-2">
              <button
                type="button"
                onClick={onOpenSound}
                className="min-h-[44px] rounded-2xl flex flex-col items-center justify-center gap-1 text-[11px] font-medium hover:bg-[var(--bg-subtle)]"
                style={{ color: soundPlaying ? 'var(--accent)' : 'var(--text-secondary)' }}
              >
                <Headphones className="w-4 h-4" />
                <span>Sound</span>
              </button>
              <button
                type="button"
                onClick={onOpenContext}
                className="min-h-[44px] rounded-2xl flex flex-col items-center justify-center gap-1 text-[11px] font-medium hover:bg-[var(--bg-subtle)]"
                style={{ color: 'var(--text-secondary)' }}
              >
                <AlignLeft className="w-4 h-4" />
                <span>Context</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (bookmarkCurrent()) onBookmarkToast();
                }}
                className="min-h-[44px] rounded-2xl flex flex-col items-center justify-center gap-1 text-[11px] font-medium hover:bg-[var(--bg-subtle)]"
                style={{ color: 'var(--text-secondary)' }}
              >
                <Bookmark className="w-4 h-4" />
                <span>Bookmark</span>
              </button>
              <button
                type="button"
                onClick={onOpenSettings}
                className="min-h-[44px] rounded-2xl flex flex-col items-center justify-center gap-1 text-[11px] font-medium hover:bg-[var(--bg-subtle)]"
                style={{ color: 'var(--text-secondary)' }}
              >
                <Settings className="w-4 h-4" />
                <span>Settings</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Desktop / Tablet Controls */}
      <div className="hidden sm:block space-y-4 [@media(max-height:480px)]:space-y-1">
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={restart}
            aria-label="Restart from beginning"
            title="Restart (R)"
            className="min-h-[42px] min-w-[42px] rounded-full flex items-center justify-center active:scale-[0.96] hover:bg-[var(--bg-subtle)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
            style={{ color: 'var(--text-secondary)' }}
          >
            <RotateCcw className="w-[17px] h-[17px]" strokeWidth={1.5} />
          </button>

          <button
            type="button"
            onClick={() => jumpParagraph(-1)}
            aria-label="Previous paragraph"
            title="Previous paragraph"
            className="min-h-[42px] px-2.5 rounded-full text-xs font-medium active:scale-[0.96] hover:bg-[var(--bg-subtle)]"
            style={{ color: 'var(--text-muted)' }}
          >
            ¶-
          </button>

          <button
            type="button"
            onClick={() => jumpSentence(-1)}
            aria-label="Previous sentence"
            title="Previous sentence (Shift + Left)"
            className="min-h-[42px] min-w-[42px] rounded-full flex items-center justify-center active:scale-[0.96] hover:bg-[var(--bg-subtle)]"
            style={{ color: 'var(--text-secondary)' }}
          >
            <SkipBack className="w-[17px] h-[17px]" strokeWidth={1.5} />
          </button>

          <button
            type="button"
            onClick={() => jumpWords(-10)}
            aria-label="Rewind 10 words"
            title="Rewind 10 words (Left arrow)"
            className="min-h-[42px] px-2.5 rounded-full flex items-center justify-center gap-0.5 text-xs font-medium tabular-nums active:scale-[0.96] hover:bg-[var(--bg-subtle)]"
            style={{ color: 'var(--text-secondary)' }}
          >
            <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
            <span>10</span>
          </button>

          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            data-testid="play-pause-btn"
            className="w-16 h-16 [@media(max-height:480px)]:w-11 [@media(max-height:480px)]:h-11 rounded-full flex items-center justify-center shadow-md transition-transform duration-150 active:scale-[0.96] hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-contrast)',
            }}
          >
            {isPlaying ? (
              <Pause className="w-6 h-6 [@media(max-height:480px)]:w-5 [@media(max-height:480px)]:h-5 fill-current" />
            ) : (
              <Play className="w-6 h-6 [@media(max-height:480px)]:w-5 [@media(max-height:480px)]:h-5 fill-current ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => jumpWords(10)}
            aria-label="Forward 10 words"
            title="Forward 10 words (Right arrow)"
            className="min-h-[42px] px-2.5 rounded-full flex items-center justify-center gap-0.5 text-xs font-medium tabular-nums active:scale-[0.96] hover:bg-[var(--bg-subtle)]"
            style={{ color: 'var(--text-secondary)' }}
          >
            <span>10</span>
            <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
          </button>

          <button
            type="button"
            onClick={() => jumpSentence(1)}
            aria-label="Next sentence"
            title="Next sentence (Shift + Right)"
            className="min-h-[42px] min-w-[42px] rounded-full flex items-center justify-center active:scale-[0.96] hover:bg-[var(--bg-subtle)]"
            style={{ color: 'var(--text-secondary)' }}
          >
            <SkipForward className="w-[17px] h-[17px]" strokeWidth={1.5} />
          </button>

          <button
            type="button"
            onClick={() => jumpParagraph(1)}
            aria-label="Next paragraph"
            title="Next paragraph"
            className="min-h-[42px] px-2.5 rounded-full text-xs font-medium active:scale-[0.96] hover:bg-[var(--bg-subtle)]"
            style={{ color: 'var(--text-muted)' }}
          >
            ¶+
          </button>

          <button
            type="button"
            onClick={onOpenContext}
            aria-label="Open paragraph context view"
            title="Context view (C or Esc)"
            className="min-h-[42px] min-w-[42px] rounded-full flex items-center justify-center active:scale-[0.96] hover:bg-[var(--bg-subtle)]"
            style={{ color: 'var(--text-secondary)' }}
          >
            <AlignLeft className="w-[17px] h-[17px]" strokeWidth={1.5} />
          </button>

          <button
            type="button"
            onClick={() => {
              if (bookmarkCurrent()) onBookmarkToast();
            }}
            aria-label="Bookmark current position"
            title="Bookmark (B)"
            className="min-h-[42px] min-w-[42px] rounded-full flex items-center justify-center active:scale-[0.96] hover:bg-[var(--bg-subtle)]"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Bookmark className="w-[17px] h-[17px]" strokeWidth={1.5} />
          </button>

          <button
            type="button"
            onClick={() => updateSetting('splitContextView', !splitContextView)}
            aria-label="Toggle split context view"
            title="Split context view"
            className="hidden lg:flex min-h-[42px] min-w-[42px] rounded-full items-center justify-center active:scale-[0.96] hover:bg-[var(--bg-subtle)]"
            style={{ color: splitContextView ? 'var(--accent)' : 'var(--text-secondary)' }}
          >
            <PanelRight className="w-[17px] h-[17px]" strokeWidth={1.5} />
          </button>
        </div>

        {/* WPM Stepper, Focus Timer, Sound Toggle & Daily Goal Ring */}
        <div
          className="flex [@media(max-height:480px)]:hidden items-center gap-3 px-4 py-2.5 rounded-2xl theme-transition"
          style={{
            backgroundColor: 'var(--bg-surface)',
            boxShadow: 'var(--card-shadow)',
          }}
        >
          <button
            type="button"
            onClick={() => handleStepWpm(-25)}
            aria-label="Decrease speed by 25 WPM"
            className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center active:scale-[0.96] hover:bg-[var(--bg-subtle)]"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Minus className="w-4 h-4" strokeWidth={1.5} />
          </button>

          <div className="flex-1 flex items-center">
            <input
              type="range"
              min={100}
              max={1200}
              step={10}
              value={wpm}
              onChange={(e) => handleSetWpm(Number(e.target.value))}
              aria-label="Reading speed in words per minute"
              className="flash-slider w-full"
            />
          </div>

          <button
            type="button"
            onClick={() => handleStepWpm(25)}
            aria-label="Increase speed by 25 WPM"
            className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center active:scale-[0.96] hover:bg-[var(--bg-subtle)]"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Plus className="w-4 h-4" strokeWidth={1.5} />
          </button>

          <div
            className="min-w-[78px] text-right tabular-nums text-sm font-semibold whitespace-nowrap shrink-0"
            data-testid="wpm-readout"
          >
            <span>{wpm}</span>
            <span className="text-xs font-normal ml-1" style={{ color: 'var(--text-muted)' }}>
              WPM
            </span>
            {rampUpEnabled && isPlaying && effectiveWpm < wpm && (
              <span className="block text-[10px] font-normal" style={{ color: 'var(--text-muted)' }}>
                at {effectiveWpm}
              </span>
            )}
          </div>

          <span className="h-5 w-px" style={{ backgroundColor: 'var(--border-hairline)' }} />

          {/* Focus Session Timer Trigger */}
          <button
            type="button"
            onClick={() => (sessionPhase === 'idle' ? startFocusSession() : endFocusSession())}
            aria-label={sessionPhase === 'idle' ? 'Start focus timer' : 'Stop focus timer'}
            title="Pomodoro focus session"
            className="min-h-[36px] px-2.5 rounded-xl flex items-center gap-1.5 text-xs font-medium tabular-nums hover:bg-[var(--bg-subtle)] whitespace-nowrap shrink-0"
            style={{ color: sessionPhase !== 'idle' ? 'var(--accent)' : 'var(--text-secondary)' }}
          >
            <Timer className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>{sessionPhase === 'idle' ? 'Focus' : formatTimer(sessionSecondsLeft)}</span>
          </button>

          {/* Mini Sound Play/Pause */}
          <button
            type="button"
            onClick={togglePlaySound}
            aria-label={soundPlaying ? 'Pause focus sound' : 'Play focus sound'}
            title="Toggle focus audio (M)"
            className="min-h-[36px] min-w-[36px] rounded-xl flex items-center justify-center hover:bg-[var(--bg-subtle)]"
            style={{ color: soundPlaying ? 'var(--accent)' : 'var(--text-muted)' }}
          >
            <Headphones className="w-4 h-4" strokeWidth={1.5} />
          </button>

          {/* Daily Goal Micro Ring */}
          <div
            title={`Daily goal: ${todayWords.toLocaleString()} / ${dailyGoalWords.toLocaleString()} words (${goalPct}%)`}
            className="flex items-center gap-1.5 text-[11px] tabular-nums shrink-0"
            style={{ color: 'var(--text-muted)' }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              <circle
                cx="12"
                cy="12"
                r="9"
                fill="none"
                stroke="var(--bg-subtle)"
                strokeWidth="2.5"
              />
              <circle
                cx="12"
                cy="12"
                r="9"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray={`${(goalPct / 100) * 56.5} 56.5`}
                transform="rotate(-90 12 12)"
              />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
