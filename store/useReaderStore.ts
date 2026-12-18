'use client';

import { create } from 'zustand';
import { focusAudioEngine } from '@/audio/audioEngine';
import { RsvpPlayer } from '@/engine/player';
import { calculateStepDelayMs, getEffectiveWpm } from '@/engine/timing';
import {
  type ChapterMarker,
  type ParagraphInfo,
  type Token,
  tokenizeText,
} from '@/engine/tokenizer';
import { useLibraryStore } from './useLibraryStore';
import { useSettingsStore } from './useSettingsStore';
import { useSoundStore } from './useSoundStore';
import { useStatsStore } from './useStatsStore';

export type FocusSessionPhase = 'idle' | 'focus' | 'break';

export interface ReaderState {
  docId: string | null;
  title: string;
  rawText: string;
  tokens: Token[];
  paragraphs: ParagraphInfo[];
  sentenceStarts: number[];
  paragraphStarts: number[];
  chapterMarkers: ChapterMarker[];
  totalWords: number;
  currentIndex: number;
  isPlaying: boolean;
  isFinished: boolean;
  effectiveWpm: number;
  adaptivePenaltySteps: number;
  resumeCandidate: {
    docId: string;
    title: string;
    currentIndex: number;
    totalWords: number;
    text: string;
  } | null;

  // Focus Session (Pomodoro)
  sessionPhase: FocusSessionPhase;
  sessionSecondsLeft: number;
  sessionCompletedCount: number;

  loadDocument: (params: {
    text: string;
    title?: string;
    docId?: string;
    startIndex?: number;
    autoPlay?: boolean;
  }) => boolean;
  restoreSavedSession: () => void;
  dismissResumeBanner: () => void;
  clearDocument: () => void;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  restart: () => void;
  seekTo: (index: number) => void;
  jumpWords: (delta: number) => void;
  jumpSentence: (direction: -1 | 1) => void;
  jumpParagraph: (direction: -1 | 1) => void;
  syncTimingChanges: () => void;
  bookmarkCurrent: (note?: string) => boolean;

  // Focus Session Controls
  startFocusSession: () => void;
  tickFocusSession: () => void;
  skipToBreak: () => void;
  endFocusSession: () => void;
  resumeAfterBreak: () => void;
}

let playerInstance: RsvpPlayer | null = null;
let lastActivityFlushAt = 0;
let pendingWords = 0;
let pendingSeconds = 0;
let recentRewindTimestamps: number[] = [];

function flushActivity(force = false) {
  if (pendingWords <= 0 && pendingSeconds <= 0) return;
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (!force && now - lastActivityFlushAt < 1000) return;
  const words = pendingWords;
  const secs = pendingSeconds;
  pendingWords = 0;
  pendingSeconds = 0;
  lastActivityFlushAt = now;
  const currentWpm = useReaderStore.getState().effectiveWpm;
  useStatsStore.getState().recordReadingActivity(words, secs, currentWpm);
}

function getCurrentDelayAndWpm(
  tokens: Token[],
  index: number,
  elapsedMs: number,
  penaltySteps: number
) {
  const settings = useSettingsStore.getState();
  const chunkTokens = tokens.slice(index, index + settings.chunkSize);
  const timingOpts = {
    targetWpm: settings.wpm,
    smartPause: settings.smartPause,
    multipliers: settings.multipliers,
    rampUpEnabled: settings.rampUpEnabled,
    rampUpDurationSec: settings.rampUpDurationSec,
    elapsedPlaybackMs: elapsedMs,
    chunkSize: settings.chunkSize,
    speedTrainerEnabled: settings.speedTrainerEnabled,
    speedTrainerCapWpm: settings.speedTrainerCapWpm,
    adaptiveEnabled: settings.adaptiveEnabled,
    adaptivePenaltySteps: penaltySteps,
  };
  const delayMs = calculateStepDelayMs(chunkTokens, timingOpts);
  const effectiveWpm = Math.round(
    getEffectiveWpm(
      settings.wpm,
      settings.rampUpEnabled,
      settings.rampUpDurationSec,
      elapsedMs,
      {
        speedTrainerEnabled: settings.speedTrainerEnabled,
        speedTrainerCapWpm: settings.speedTrainerCapWpm,
        adaptiveEnabled: settings.adaptiveEnabled,
        adaptivePenaltySteps: penaltySteps,
      }
    )
  );
  return { delayMs, effectiveWpm };
}

function ensurePlayer(): RsvpPlayer {
  if (playerInstance) return playerInstance;

  playerInstance = new RsvpPlayer({
    onStep: () => {
      const state = useReaderStore.getState();
      const settings = useSettingsStore.getState();
      if (!state.isPlaying || state.tokens.length === 0) {
        return null;
      }

      const elapsedMs = playerInstance?.getElapsedMs() ?? 0;
      const prevChunk = state.tokens.slice(
        state.currentIndex,
        state.currentIndex + settings.chunkSize
      );
      const prevDelaySec =
        calculateStepDelayMs(prevChunk, {
          targetWpm: settings.wpm,
          smartPause: settings.smartPause,
          multipliers: settings.multipliers,
          rampUpEnabled: settings.rampUpEnabled,
          rampUpDurationSec: settings.rampUpDurationSec,
          elapsedPlaybackMs: elapsedMs,
          chunkSize: settings.chunkSize,
          speedTrainerEnabled: settings.speedTrainerEnabled,
          speedTrainerCapWpm: settings.speedTrainerCapWpm,
          adaptiveEnabled: settings.adaptiveEnabled,
          adaptivePenaltySteps: state.adaptivePenaltySteps,
        }) / 1000;

      pendingWords += Math.max(1, prevChunk.length);
      pendingSeconds += prevDelaySec;
      flushActivity(false);

      const nextIndex = state.currentIndex + settings.chunkSize;
      if (nextIndex >= state.totalWords) {
        const lastIdx = Math.max(0, state.totalWords - 1);
        useReaderStore.setState({
          currentIndex: lastIdx,
          isPlaying: false,
          isFinished: true,
        });
        if (state.docId) {
          useLibraryStore.getState().updateProgress(state.docId, lastIdx);
        }
        flushActivity(true);

        const sound = useSoundStore.getState();
        if (sound.sleepTimerMode === 'end_of_doc' && sound.isPlaying) {
          focusAudioEngine.fadeOutAndStop(10);
          setTimeout(() => {
            useSoundStore.setState({ isPlaying: false, sleepTimerMode: 0 });
          }, 10000);
        } else if (sound.autoSyncWithReading && sound.isPlaying) {
          sound.pauseSound();
        }
        if (sound.chimeEnabled) {
          focusAudioEngine.playChime();
        }
        return null;
      }

      // Gently decay adaptive penalty every 35 words of smooth forward reading
      let nextPenalty = state.adaptivePenaltySteps;
      if (nextPenalty > 0 && nextIndex % 35 === 0) {
        nextPenalty -= 1;
      }

      const { delayMs, effectiveWpm } = getCurrentDelayAndWpm(
        state.tokens,
        nextIndex,
        elapsedMs,
        nextPenalty
      );

      useReaderStore.setState({
        currentIndex: nextIndex,
        effectiveWpm,
        adaptivePenaltySteps: nextPenalty,
        isFinished: false,
      });

      if (state.docId && nextIndex % 5 === 0) {
        useLibraryStore.getState().updateProgress(state.docId, nextIndex);
      }

      return delayMs;
    },
    onComplete: () => {
      flushActivity(true);
    },
  });

  return playerInstance;
}

export const useReaderStore = create<ReaderState>((set, get) => ({
  docId: null,
  title: '',
  rawText: '',
  tokens: [],
  paragraphs: [],
  sentenceStarts: [],
  paragraphStarts: [],
  chapterMarkers: [],
  totalWords: 0,
  currentIndex: 0,
  isPlaying: false,
  isFinished: false,
  effectiveWpm: 300,
  adaptivePenaltySteps: 0,
  resumeCandidate: null,

  sessionPhase: 'idle',
  sessionSecondsLeft: 25 * 60,
  sessionCompletedCount: 0,

  loadDocument: ({ text, title, docId, startIndex = 0, autoPlay = false }) => {
    const player = ensurePlayer();
    player.pause();
    player.resetElapsed();
    flushActivity(true);

    const parsed = tokenizeText(text);
    if (parsed.totalWords === 0) return false;

    const clampedIndex = Math.max(0, Math.min(parsed.totalWords - 1, startIndex));
    const savedDoc = useLibraryStore.getState().upsertDocument({
      id: docId,
      title,
      text,
      currentIndex: clampedIndex,
      totalWords: parsed.totalWords,
    });

    const settings = useSettingsStore.getState();
    if (savedDoc.wpmOverride) {
      settings.setWpm(savedDoc.wpmOverride);
    }

    set({
      docId: savedDoc.id,
      title: savedDoc.title,
      rawText: text,
      tokens: parsed.tokens,
      paragraphs: parsed.paragraphs,
      sentenceStarts: parsed.sentenceStarts,
      paragraphStarts: parsed.paragraphStarts,
      chapterMarkers: parsed.chapterMarkers,
      totalWords: parsed.totalWords,
      currentIndex: clampedIndex,
      isPlaying: false,
      isFinished: false,
      effectiveWpm: savedDoc.wpmOverride ?? settings.wpm,
      adaptivePenaltySteps: 0,
      resumeCandidate: null,
    });

    if (autoPlay) get().play();
    return true;
  },

  restoreSavedSession: () => {
    const lib = useLibraryStore.getState();
    if (!lib.activeDocId) return;
    const activeDoc = lib.documents.find((d) => d.id === lib.activeDocId);
    if (!activeDoc || !activeDoc.text.trim()) return;

    const parsed = tokenizeText(activeDoc.text);
    if (parsed.totalWords === 0) return;

    const clampedIndex = Math.max(0, Math.min(parsed.totalWords - 1, activeDoc.currentIndex));
    const settings = useSettingsStore.getState();

    set({
      docId: activeDoc.id,
      title: activeDoc.title,
      rawText: activeDoc.text,
      tokens: parsed.tokens,
      paragraphs: parsed.paragraphs,
      sentenceStarts: parsed.sentenceStarts,
      paragraphStarts: parsed.paragraphStarts,
      chapterMarkers: parsed.chapterMarkers,
      totalWords: parsed.totalWords,
      currentIndex: clampedIndex,
      isPlaying: false,
      isFinished: clampedIndex >= parsed.totalWords - 1,
      effectiveWpm: activeDoc.wpmOverride ?? settings.wpm,
      adaptivePenaltySteps: 0,
      resumeCandidate:
        clampedIndex > 0 && clampedIndex < parsed.totalWords - 1
          ? {
              docId: activeDoc.id,
              title: activeDoc.title,
              currentIndex: clampedIndex,
              totalWords: parsed.totalWords,
              text: activeDoc.text,
            }
          : null,
    });
  },

  dismissResumeBanner: () => set({ resumeCandidate: null }),

  clearDocument: () => {
    const player = ensurePlayer();
    player.pause();
    player.resetElapsed();
    flushActivity(true);
    useLibraryStore.getState().setActiveDocId(null);
    set({
      docId: null,
      title: '',
      rawText: '',
      tokens: [],
      paragraphs: [],
      sentenceStarts: [],
      paragraphStarts: [],
      chapterMarkers: [],
      totalWords: 0,
      currentIndex: 0,
      isPlaying: false,
      isFinished: false,
      resumeCandidate: null,
    });
  },

  play: () => {
    const state = get();
    if (state.totalWords === 0 || state.isPlaying) return;

    const player = ensurePlayer();
    let startIdx = state.currentIndex;
    if (state.isFinished || startIdx >= state.totalWords - 1) {
      startIdx = 0;
      player.resetElapsed();
    }

    const elapsed = player.getElapsedMs();
    const { delayMs, effectiveWpm } = getCurrentDelayAndWpm(
      state.tokens,
      startIdx,
      elapsed,
      state.adaptivePenaltySteps
    );

    lastActivityFlushAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
    set({
      currentIndex: startIdx,
      isPlaying: true,
      isFinished: false,
      effectiveWpm,
      resumeCandidate: null,
    });

    const sound = useSoundStore.getState();
    sound.setDuckingState(false);
    if (sound.autoSyncWithReading && sound.layers.length > 0 && !sound.isPlaying) {
      sound.playSound();
    }

    player.start(delayMs);
  },

  pause: () => {
    const state = get();
    if (!state.isPlaying) return;
    ensurePlayer().pause();
    flushActivity(true);
    if (state.docId) {
      useLibraryStore.getState().updateProgress(state.docId, state.currentIndex);
    }
    set({ isPlaying: false });

    const sound = useSoundStore.getState();
    if (sound.autoSyncWithReading && sound.isPlaying) {
      sound.pauseSound();
    } else if (sound.duckOnPause) {
      sound.setDuckingState(true);
    }
  },

  togglePlay: () => {
    if (get().isPlaying) {
      get().pause();
    } else {
      get().play();
    }
  },

  restart: () => {
    const state = get();
    if (state.totalWords === 0) return;
    const wasPlaying = state.isPlaying;
    const player = ensurePlayer();
    player.pause();
    player.resetElapsed();
    flushActivity(true);

    set({
      currentIndex: 0,
      isPlaying: false,
      isFinished: false,
      adaptivePenaltySteps: 0,
      effectiveWpm: useSettingsStore.getState().wpm,
    });
    if (state.docId) {
      useLibraryStore.getState().updateProgress(state.docId, 0);
    }
    if (wasPlaying) get().play();
  },

  seekTo: (index) => {
    const state = get();
    if (state.totalWords === 0) return;
    const clamped = Math.max(0, Math.min(state.totalWords - 1, Math.round(index)));
    set({
      currentIndex: clamped,
      isFinished: clamped >= state.totalWords - 1 && !state.isPlaying,
      resumeCandidate: null,
    });
    if (state.docId) {
      useLibraryStore.getState().updateProgress(state.docId, clamped);
    }
    if (state.isPlaying) {
      const player = ensurePlayer();
      const { delayMs, effectiveWpm } = getCurrentDelayAndWpm(
        state.tokens,
        clamped,
        player.getElapsedMs(),
        state.adaptivePenaltySteps
      );
      set({ effectiveWpm });
      player.reschedule(delayMs);
    }
  },

  jumpWords: (delta) => {
    const state = get();
    if (state.totalWords === 0) return;
    if (delta < 0 && useSettingsStore.getState().adaptiveEnabled) {
      const now = Date.now();
      recentRewindTimestamps = recentRewindTimestamps.filter((ts) => now - ts < 30000);
      recentRewindTimestamps.push(now);
      if (recentRewindTimestamps.length >= 2) {
        set({ adaptivePenaltySteps: Math.min(4, state.adaptivePenaltySteps + 1) });
      }
    }
    get().seekTo(state.currentIndex + delta);
  },

  jumpSentence: (direction) => {
    const state = get();
    if (state.sentenceStarts.length === 0) return;
    const current = state.currentIndex;

    if (direction === -1) {
      let target = 0;
      for (let i = state.sentenceStarts.length - 1; i >= 0; i--) {
        if (state.sentenceStarts[i] < current - 1) {
          target = state.sentenceStarts[i];
          break;
        }
      }
      get().seekTo(target);
    } else {
      let target = state.totalWords - 1;
      for (let i = 0; i < state.sentenceStarts.length; i++) {
        if (state.sentenceStarts[i] > current) {
          target = state.sentenceStarts[i];
          break;
        }
      }
      get().seekTo(target);
    }
  },

  jumpParagraph: (direction) => {
    const state = get();
    if (state.paragraphStarts.length === 0) return;
    const current = state.currentIndex;
    if (direction === -1) {
      let target = 0;
      for (let i = state.paragraphStarts.length - 1; i >= 0; i--) {
        if (state.paragraphStarts[i] < current - 1) {
          target = state.paragraphStarts[i];
          break;
        }
      }
      get().seekTo(target);
    } else {
      let target = state.totalWords - 1;
      for (let i = 0; i < state.paragraphStarts.length; i++) {
        if (state.paragraphStarts[i] > current) {
          target = state.paragraphStarts[i];
          break;
        }
      }
      get().seekTo(target);
    }
  },

  syncTimingChanges: () => {
    const state = get();
    const settings = useSettingsStore.getState();
    if (!state.isPlaying) {
      set({ effectiveWpm: settings.wpm });
      return;
    }
    const player = ensurePlayer();
    const { delayMs, effectiveWpm } = getCurrentDelayAndWpm(
      state.tokens,
      state.currentIndex,
      player.getElapsedMs(),
      state.adaptivePenaltySteps
    );
    set({ effectiveWpm });
    player.reschedule(delayMs);
  },

  bookmarkCurrent: (note = '') => {
    const state = get();
    if (!state.docId || state.tokens.length === 0) return false;
    const start = Math.max(0, state.currentIndex - 2);
    const end = Math.min(state.tokens.length, state.currentIndex + 6);
    const snippet = state.tokens
      .slice(start, end)
      .map((t) => t.text)
      .join(' ');
    useLibraryStore.getState().addBookmark(state.docId, {
      tokenIndex: state.currentIndex,
      snippet,
      note: note.trim(),
    });
    return true;
  },

  startFocusSession: () => {
    const settings = useSettingsStore.getState();
    set({
      sessionPhase: 'focus',
      sessionSecondsLeft: settings.focusDurationMin * 60,
    });
    if (get().totalWords > 0 && !get().isPlaying) {
      get().play();
    }
  },

  tickFocusSession: () => {
    const state = get();
    if (state.sessionPhase === 'idle') return;
    if (state.sessionSecondsLeft > 1) {
      set({ sessionSecondsLeft: state.sessionSecondsLeft - 1 });
      return;
    }

    const settings = useSettingsStore.getState();
    const sound = useSoundStore.getState();
    if (sound.chimeEnabled) {
      focusAudioEngine.playChime();
    }

    if (state.sessionPhase === 'focus') {
      get().pause();
      set({
        sessionPhase: 'break',
        sessionSecondsLeft: settings.breakDurationMin * 60,
        sessionCompletedCount: state.sessionCompletedCount + 1,
      });
    } else {
      set({
        sessionPhase: 'idle',
        sessionSecondsLeft: settings.focusDurationMin * 60,
      });
    }
  },

  skipToBreak: () => {
    const settings = useSettingsStore.getState();
    get().pause();
    if (useSoundStore.getState().chimeEnabled) {
      focusAudioEngine.playChime();
    }
    set({
      sessionPhase: 'break',
      sessionSecondsLeft: settings.breakDurationMin * 60,
    });
  },

  endFocusSession: () => {
    const settings = useSettingsStore.getState();
    set({
      sessionPhase: 'idle',
      sessionSecondsLeft: settings.focusDurationMin * 60,
    });
  },

  resumeAfterBreak: () => {
    const settings = useSettingsStore.getState();
    set({
      sessionPhase: 'focus',
      sessionSecondsLeft: settings.focusDurationMin * 60,
    });
    if (get().totalWords > 0) {
      get().play();
    }
  },
}));
