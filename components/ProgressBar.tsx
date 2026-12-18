'use client';

import React, { useRef, useState } from 'react';
import { estimateRemainingSeconds } from '@/engine/timing';
import { useReaderStore } from '@/store/useReaderStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { formatDuration } from '@/utils/stats';

interface ProgressBarProps {
  hairlineOnly?: boolean;
}

export function ProgressBar({ hairlineOnly = false }: ProgressBarProps) {
  const currentIndex = useReaderStore((s) => s.currentIndex);
  const totalWords = useReaderStore((s) => s.totalWords);
  const chapterMarkers = useReaderStore((s) => s.chapterMarkers);
  const seekTo = useReaderStore((s) => s.seekTo);
  const wpm = useSettingsStore((s) => s.wpm);

  const trackRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const wordsRead = totalWords > 0 ? Math.min(totalWords, currentIndex + 1) : 0;
  const percent =
    totalWords > 1 ? Math.round((currentIndex / (totalWords - 1)) * 100) : totalWords === 1 ? 100 : 0;
  const remainingWords = Math.max(0, totalWords - wordsRead);
  const remainingSeconds = estimateRemainingSeconds(remainingWords, wpm);

  if (hairlineOnly) {
    return (
      <div
        aria-hidden="true"
        className="fixed bottom-0 inset-x-0 h-[2px] z-30 pointer-events-none"
        style={{ backgroundColor: 'var(--bg-subtle)' }}
      >
        <div
          className="h-full transition-[width] duration-150"
          style={{ width: `${percent}%`, backgroundColor: 'var(--accent)', opacity: 0.7 }}
        />
      </div>
    );
  }

  const seekFromClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el || totalWords <= 1) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    seekTo(Math.round(ratio * (totalWords - 1)));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (totalWords <= 1) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    seekFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    seekFromClientX(e.clientX);
  };

  const handlePointerUp = () => setIsDragging(false);

  return (
    <div className="w-full space-y-1.5">
      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label="Reading progress"
        aria-valuemin={0}
        aria-valuemax={Math.max(1, totalWords - 1)}
        aria-valuenow={currentIndex}
        aria-valuetext={`${percent}% complete, word ${wordsRead} of ${totalWords}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') {
            e.preventDefault();
            seekTo(currentIndex - 5);
          } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            seekTo(currentIndex + 5);
          }
        }}
        className="group relative h-6 flex items-center cursor-pointer touch-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded-full"
      >
        <div
          className="relative w-full h-1.5 rounded-full overflow-hidden"
          style={{ backgroundColor: 'var(--bg-subtle)' }}
        >
          <div
            className="h-full rounded-full transition-[width] duration-100 ease-out"
            style={{
              width: `${percent}%`,
              backgroundColor: 'var(--accent)',
            }}
          />
          {/* Chapter markers along track */}
          {totalWords > 1 &&
            chapterMarkers.slice(0, 24).map((ch) => {
              const leftPct = (ch.tokenIndex / (totalWords - 1)) * 100;
              return (
                <span
                  key={ch.tokenIndex}
                  title={ch.label}
                  className="absolute top-0 bottom-0 w-0.5 opacity-60"
                  style={{ left: `${leftPct}%`, backgroundColor: 'var(--text-muted)' }}
                />
              );
            })}
        </div>

        <div
          className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full shadow-sm transition-transform duration-150 ${
            isDragging ? 'scale-125' : 'scale-0 group-hover:scale-100 group-focus-visible:scale-100'
          }`}
          style={{
            left: `${percent}%`,
            backgroundColor: 'var(--accent)',
          }}
        />
      </div>

      <div
        className="flex items-center justify-between text-xs tabular-nums"
        style={{ color: 'var(--text-muted)' }}
      >
        <div className="flex items-center gap-2">
          <span data-testid="progress-percent">{percent}%</span>
          <span aria-hidden="true">·</span>
          <span data-testid="progress-words">
            {wordsRead.toLocaleString()} / {totalWords.toLocaleString()} words
          </span>
        </div>
        <span>{remainingWords === 0 ? 'Done' : `${formatDuration(remainingSeconds)} left`}</span>
      </div>
    </div>
  );
}
