'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { computeOrp } from '@/engine/orp';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
const DEMO_WORDS = ['comprehension', 'focus', 'rhythm', 'বিশ্ববিদ্যালয়', 'clarity'];

export function AboutOrpDemo() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const currentWord = DEMO_WORDS[selectedIdx] ?? DEMO_WORDS[0];
  const parts = computeOrp(currentWord);

  const stageRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLSpanElement>(null);
  const orpRef = useRef<HTMLSpanElement>(null);
  const rightRef = useRef<HTMLSpanElement>(null);

  const fitDemoWord = useCallback(() => {
    const stageEl = stageRef.current;
    const gridEl = gridRef.current;
    const leftEl = leftRef.current;
    const orpEl = orpRef.current;
    const rightEl = rightRef.current;
    if (!stageEl || !gridEl || !leftEl || !orpEl || !rightEl) return;

    const basePx = window.innerWidth >= 640 ? 34 : 28;
    gridEl.style.fontSize = `${basePx}px`;

    const availableHalf = Math.max(40, stageEl.clientWidth / 2 - 12);
    const orpHalf = orpEl.getBoundingClientRect().width / 2;
    const leftReach = leftEl.getBoundingClientRect().width + orpHalf;
    const rightReach = rightEl.getBoundingClientRect().width + orpHalf;
    const neededHalf = Math.max(leftReach, rightReach);

    if (neededHalf > availableHalf && neededHalf > 0) {
      const scaled = Math.max(16, Math.floor(basePx * (availableHalf / neededHalf) * 0.96));
      gridEl.style.fontSize = `${scaled}px`;
    }
  }, []);

  useIsomorphicLayoutEffect(() => {
    fitDemoWord();
  }, [fitDemoWord, currentWord]);

  useIsomorphicLayoutEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;
    const ro = new ResizeObserver(() => fitDemoWord());
    ro.observe(stageEl);
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      void document.fonts.ready.then(() => fitDemoWord());
    }
    return () => ro.disconnect();
  }, [fitDemoWord]);

  return (
    <div
      className="rounded-[24px] p-6 sm:p-8 flex flex-col justify-between gap-6 theme-transition"
      style={{
        backgroundColor: 'var(--bg-surface)',
        boxShadow: 'var(--stage-shadow)',
      }}
    >
      <div className="flex items-center justify-between gap-3 text-xs" style={{ color: 'var(--text-muted)' }}>
        <span className="font-medium">Fixed-Axis ORP Alignment</span>
        <span className="tabular-nums">Focal lock · 0px drift</span>
      </div>

      <div
        ref={stageRef}
        className="relative py-8 flex flex-col items-center justify-center select-none overflow-hidden min-w-0"
      >
        <div
          aria-hidden="true"
          className="w-[2px] h-4 mb-2"
          style={{ backgroundColor: 'var(--guide-color)' }}
        />

        <div
          ref={gridRef}
          className={`w-full grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-baseline font-semibold ${
            parts.isBangla ? 'leading-[1.28] tracking-normal' : 'leading-[1.1] tracking-tight'
          }`}
          style={{ color: 'var(--text-primary)', fontSize: '32px' }}
        >
          <span ref={leftRef} className="text-right whitespace-pre">
            {parts.left}
          </span>
          <span ref={orpRef} className="text-center" style={{ color: 'var(--accent)' }}>
            {parts.orp}
          </span>
          <span ref={rightRef} className="text-left whitespace-pre">
            {parts.right}
          </span>
        </div>

        <div
          aria-hidden="true"
          className="w-[2px] h-4 mt-2"
          style={{ backgroundColor: 'var(--guide-color)' }}
        />
      </div>

      <div className="space-y-2.5">
        <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          Select any sample word to watch how the Optimal Recognition Point stays locked on the center axis:
        </p>
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Sample ORP words">
          {DEMO_WORDS.map((word, idx) => {
            const active = idx === selectedIdx;
            return (
              <button
                key={word}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className="min-h-[34px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0"
                style={{
                  backgroundColor: active ? 'var(--accent)' : 'var(--bg-subtle)',
                  color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                }}
              >
                {word}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
