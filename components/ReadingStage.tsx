'use client';

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Bookmark, BookOpen, X } from 'lucide-react';
import { computeChunkOrp } from '@/engine/orp';
import { useHaptics } from '@/hooks/useHaptics';
import { useSwipe } from '@/hooks/useSwipe';
import { useReaderStore } from '@/store/useReaderStore';
import { type ReaderFont, useSettingsStore } from '@/store/useSettingsStore';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const FONT_CLASS_MAP: Record<ReaderFont, string> = {
  sans: 'reader-font-sans',
  serif: 'reader-font-serif',
  mono: 'reader-font-mono',
  accessible: 'reader-font-accessible',
  'bangla-sans': 'reader-font-bangla-sans',
  'bangla-serif': 'reader-font-bangla-serif',
};

interface ReadingStageProps {
  isIdleHidden: boolean;
  onWpmSwipeToast?: (wpm: number) => void;
  onBookmarkToast?: () => void;
}

export function ReadingStage({
  isIdleHidden,
  onWpmSwipeToast,
  onBookmarkToast,
}: ReadingStageProps) {
  const tokens = useReaderStore((s) => s.tokens);
  const currentIndex = useReaderStore((s) => s.currentIndex);
  const isPlaying = useReaderStore((s) => s.isPlaying);
  const isFinished = useReaderStore((s) => s.isFinished);
  const togglePlay = useReaderStore((s) => s.togglePlay);
  const jumpWords = useReaderStore((s) => s.jumpWords);
  const syncTimingChanges = useReaderStore((s) => s.syncTimingChanges);
  const bookmarkCurrent = useReaderStore((s) => s.bookmarkCurrent);

  const fontFamily = useSettingsStore((s) => s.fontFamily);
  const fontSize = useSettingsStore((s) => s.fontSize);
  const chunkSize = useSettingsStore((s) => s.chunkSize);
  const fixationGuides = useSettingsStore((s) => s.fixationGuides);
  const fixationHorizontalLine = useSettingsStore((s) => s.fixationHorizontalLine);
  const showOrpHighlight = useSettingsStore((s) => s.showOrpHighlight);
  const ghostWordsEnabled = useSettingsStore((s) => s.ghostWordsEnabled);
  const languageMode = useSettingsStore((s) => s.languageMode);
  const stepWpm = useSettingsStore((s) => s.stepWpm);

  const { vibrate } = useHaptics();

  const [lookupWord, setLookupWord] = useState<string | null>(null);
  const [definition, setDefinition] = useState<string | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressedRef = useRef(false);

  const innerWrapRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLSpanElement>(null);
  const orpRef = useRef<HTMLSpanElement>(null);
  const rightRef = useRef<HTMLSpanElement>(null);

  const { onTouchStart: swipeStart, onTouchEnd: swipeEnd, consumeSwipeFlag } = useSwipe({
    onSwipeLeft: () => {
      vibrate(8);
      jumpWords(10);
    },
    onSwipeRight: () => {
      vibrate(8);
      jumpWords(-10);
    },
    onSwipeUp: () => {
      vibrate(10);
      stepWpm(25);
      syncTimingChanges();
      onWpmSwipeToast?.(useSettingsStore.getState().wpm);
    },
    onSwipeDown: () => {
      vibrate(10);
      stepWpm(-25);
      syncTimingChanges();
      onWpmSwipeToast?.(useSettingsStore.getState().wpm);
    },
  });

  const chunkWords = useMemo(() => {
    if (tokens.length === 0) return [];
    return tokens.slice(currentIndex, currentIndex + chunkSize).map((t) => t.text);
  }, [tokens, currentIndex, chunkSize]);

  const prevGhostWord = currentIndex > 0 ? tokens[currentIndex - 1]?.text ?? '' : '';
  const nextGhostWord =
    currentIndex + chunkSize < tokens.length ? tokens[currentIndex + chunkSize]?.text ?? '' : '';

  const orpParts = useMemo(
    () => computeChunkOrp(chunkWords, languageMode),
    [chunkWords, languageMode]
  );

  const baseFontExpr = `clamp(26px, min(${fontSize}px, ${chunkSize > 1 ? '10vw' : '13.5vw'}, 14dvh), 140px)`;

  const fitWordToStage = useCallback(() => {
    const innerEl = innerWrapRef.current;
    const gridEl = gridRef.current;
    const leftEl = leftRef.current;
    const orpEl = orpRef.current;
    const rightEl = rightRef.current;
    if (!innerEl || !gridEl || !leftEl || !orpEl || !rightEl) return;

    // Reset to target base font size before measuring natural span widths
    gridEl.style.fontSize = baseFontExpr;

    const availableHalf = Math.max(48, innerEl.clientWidth / 2 - 12);
    const orpHalf = orpEl.getBoundingClientRect().width / 2;
    const leftNeeded = leftEl.getBoundingClientRect().width + orpHalf;
    const rightNeeded = rightEl.getBoundingClientRect().width + orpHalf;
    const neededHalf = Math.max(leftNeeded, rightNeeded);

    if (neededHalf > availableHalf) {
      const currentPx = parseFloat(getComputedStyle(gridEl).fontSize) || 48;
      const fittedPx = Math.max(14, Math.floor(currentPx * (availableHalf / neededHalf) * 0.96));
      gridEl.style.fontSize = `${fittedPx}px`;
    }
  }, [baseFontExpr]);

  useIsomorphicLayoutEffect(() => {
    fitWordToStage();
  }, [fitWordToStage, orpParts.left, orpParts.orp, orpParts.right, fontFamily]);

  useEffect(() => {
    const el = innerWrapRef.current;
    if (!el) return;
    let active = true;
    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            fitWordToStage();
          })
        : null;
    observer?.observe(el);
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (active) fitWordToStage();
      });
    }
    return () => {
      active = false;
      observer?.disconnect();
    };
  }, [fitWordToStage]);

  const openWordInspector = async (word: string) => {
    const clean = word.replace(/^[\p{P}\p{S}]+|[\p{P}\p{S}]+$/gu, '').toLowerCase();
    if (!clean) return;
    setLookupWord(clean);
    setDefinition(null);

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setDefinition('Offline — dictionary lookup requires an internet connection.');
      return;
    }

    setLookupLoading(true);
    try {
      const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(clean)}`);
      if (!res.ok) {
        setDefinition('No definition found.');
      } else {
        const data = (await res.json()) as {
          meanings?: { partOfSpeech?: string; definitions?: { definition?: string }[] }[];
        }[];
        const meaning = data?.[0]?.meanings?.[0];
        const text = meaning?.definitions?.[0]?.definition;
        setDefinition(
          text
            ? `${meaning?.partOfSpeech ? `(${meaning.partOfSpeech}) ` : ''}${text}`
            : 'No definition found.'
        );
      }
    } catch {
      setDefinition('Dictionary lookup unavailable.');
    } finally {
      setLookupLoading(false);
    }
  };

  const clearLongPress = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    swipeStart(e);
    longPressedRef.current = false;
    if (!isPlaying && chunkWords[0]) {
      clearLongPress();
      longPressTimerRef.current = setTimeout(() => {
        longPressedRef.current = true;
        vibrate(15);
        void openWordInspector(chunkWords[0]);
      }, 550);
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    clearLongPress();
    swipeEnd(e);
  };

  const handleStageClick = () => {
    if (consumeSwipeFlag() || longPressedRef.current) {
      longPressedRef.current = false;
      return;
    }
    if (lookupWord) {
      setLookupWord(null);
      return;
    }
    vibrate(8);
    togglePlay();
  };

  const effectiveFontClass =
    orpParts.isBangla && fontFamily === 'sans'
      ? FONT_CLASS_MAP['bangla-sans']
      : FONT_CLASS_MAP[fontFamily];

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={isPlaying ? 'Pause reading' : 'Start reading'}
      aria-live="off"
      data-testid="reading-stage"
      onClick={handleStageClick}
      onContextMenu={(e) => {
        if (!isPlaying && chunkWords[0]) {
          e.preventDefault();
          void openWordInspector(chunkWords[0]);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          togglePlay();
        }
      }}
      onTouchStart={handleTouchStart}
      onTouchMove={clearLongPress}
      onTouchEnd={handleTouchEnd}
      className={`relative w-full min-w-0 overflow-hidden flex-1 flex items-center justify-center select-none rounded-[24px] px-4 sm:px-8 py-6 sm:py-12 [@media(max-height:480px)]:py-3 theme-transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
        isIdleHidden ? 'cursor-none' : 'cursor-pointer'
      }`}
      style={{
        backgroundColor: isIdleHidden ? 'transparent' : 'var(--bg-surface)',
        boxShadow: isIdleHidden ? 'none' : 'var(--stage-shadow)',
        minHeight: 'clamp(120px, 34vh, 450px)',
      }}
    >
      {/* Optional faint horizontal guide line across stage */}
      {fixationGuides && fixationHorizontalLine && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 sm:inset-x-16 top-1/2 -translate-y-1/2 h-px"
          style={{ backgroundColor: 'var(--guide-line)' }}
        />
      )}

      {/* Peripheral ghost words (previous / next at 8% opacity) */}
      {ghostWordsEnabled && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-6 sm:inset-x-12 top-1/2 -translate-y-1/2 flex items-center justify-between text-lg sm:text-2xl opacity-[0.08] ${effectiveFontClass}`}
          style={{ color: 'var(--text-primary)' }}
        >
          <span className="truncate max-w-[28%]">{prevGhostWord}</span>
          <span className="truncate max-w-[28%] text-right">{nextGhostWord}</span>
        </div>
      )}

      {/* Fixed-axis ORP Word Display: 1fr auto 1fr places ORP letter dead-center */}
      <div ref={innerWrapRef} className="relative z-10 w-full flex items-center justify-center">
        {fixationGuides && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-full mb-3 sm:mb-4 [@media(max-height:480px)]:mb-1.5 w-[2px] h-4 sm:h-5 [@media(max-height:480px)]:h-2.5 rounded-full theme-transition"
              style={{ backgroundColor: 'var(--guide-color)' }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-full mt-3 sm:mt-4 [@media(max-height:480px)]:mt-1.5 w-[2px] h-4 sm:h-5 [@media(max-height:480px)]:h-2.5 rounded-full theme-transition"
              style={{ backgroundColor: 'var(--guide-color)' }}
            />
          </>
        )}

        <div
          ref={gridRef}
          className={`w-full grid items-baseline ${
            orpParts.isBangla ? 'leading-[1.28] tracking-normal' : 'leading-[1.1] tracking-tight'
          } ${effectiveFontClass}`}
          style={{
            gridTemplateColumns: 'minmax(0, 1fr) auto minmax(0, 1fr)',
            fontSize: baseFontExpr,
          }}
          data-testid="orp-word"
        >
          <span
            ref={leftRef}
            className="justify-self-end text-right whitespace-pre font-medium"
            style={{ color: 'var(--text-primary)' }}
            data-testid="orp-left"
          >
            {orpParts.left}
          </span>
          <span
            ref={orpRef}
            className="justify-self-center text-center whitespace-pre font-semibold"
            style={{
              color: showOrpHighlight ? 'var(--accent)' : 'var(--text-primary)',
            }}
            data-testid="orp-center"
          >
            {orpParts.orp}
          </span>
          <span
            ref={rightRef}
            className="justify-self-start text-left whitespace-pre font-medium"
            style={{ color: 'var(--text-primary)' }}
            data-testid="orp-right"
          >
            {orpParts.right}
          </span>
        </div>
      </div>

      {/* Subtle status cue only when paused/finished and UI chrome is visible */}
      {!isPlaying && !isIdleHidden && !lookupWord && (
        <span
          className="pointer-events-none absolute bottom-4 sm:bottom-5 [@media(max-height:480px)]:hidden left-1/2 -translate-x-1/2 text-xs font-medium tracking-wide opacity-60 whitespace-nowrap"
          style={{ color: 'var(--text-muted)' }}
        >
          {isFinished ? 'Finished · Tap or press Space to replay' : 'Tap stage or press Space'}
        </span>
      )}

      {/* Long-press / right-click word lookup & bookmark card */}
      {lookupWord && !isPlaying && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute bottom-4 inset-x-4 sm:inset-x-auto sm:w-80 rounded-2xl p-4 shadow-xl z-20"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <div className="flex items-center gap-1.5 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              <BookOpen className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
              <span>{lookupWord}</span>
            </div>
            <button
              type="button"
              onClick={() => setLookupWord(null)}
              aria-label="Close word card"
              className="p-1 rounded-lg hover:bg-[var(--bg-subtle)]"
              style={{ color: 'var(--text-muted)' }}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-xs leading-relaxed mb-3" style={{ color: 'var(--text-secondary)' }}>
            {lookupLoading ? 'Looking up definition...' : definition}
          </p>
          <button
            type="button"
            onClick={() => {
              bookmarkCurrent();
              setLookupWord(null);
              onBookmarkToast?.();
            }}
            className="w-full min-h-[36px] rounded-xl text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-contrast)',
            }}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Bookmark this position</span>
          </button>
        </div>
      )}
    </div>
  );
}
