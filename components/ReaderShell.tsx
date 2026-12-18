'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Award,
  BarChart3,
  Bookmark,
  BookMarked,
  Command,
  FilePlus2,
  Headphones,
  Info,
  Keyboard,
  Maximize2,
  PanelLeft,
  Settings,
  X,
} from 'lucide-react';
import { useIdleHide } from '@/hooks/useIdleHide';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { useWakeLock } from '@/hooks/useWakeLock';
import { useReaderStore } from '@/store/useReaderStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useSoundStore } from '@/store/useSoundStore';
import { useStatsStore } from '@/store/useStatsStore';
import { CommandPalette } from './CommandPalette';
import { ContextView } from './ContextView';
import { Dock } from './Dock';
import { Library } from './Library';
import { OfflineIndicator } from './OfflineIndicator';
import { ProgressBar } from './ProgressBar';
import { PWAInstallButton } from './PWAInstallButton';
import { ReadingStage } from './ReadingStage';
import { SessionBreak } from './SessionBreak';
import { SettingsPanel } from './SettingsPanel';
import { ShortcutsModal } from './ShortcutsModal';
import { SoundPanel } from './SoundPanel';
import { SplitContextPanel } from './SplitContextPanel';
import { StatsView } from './StatsView';
import { TextInput } from './TextInput';
import { WpmCalibrationModal } from './WpmCalibrationModal';

export function ReaderShell() {
  const totalWords = useReaderStore((s) => s.totalWords);
  const title = useReaderStore((s) => s.title);
  const isPlaying = useReaderStore((s) => s.isPlaying);
  const resumeCandidate = useReaderStore((s) => s.resumeCandidate);
  const sessionPhase = useReaderStore((s) => s.sessionPhase);
  const togglePlay = useReaderStore((s) => s.togglePlay);
  const pause = useReaderStore((s) => s.pause);
  const play = useReaderStore((s) => s.play);
  const restart = useReaderStore((s) => s.restart);
  const jumpWords = useReaderStore((s) => s.jumpWords);
  const jumpSentence = useReaderStore((s) => s.jumpSentence);
  const syncTimingChanges = useReaderStore((s) => s.syncTimingChanges);
  const dismissResumeBanner = useReaderStore((s) => s.dismissResumeBanner);
  const bookmarkCurrent = useReaderStore((s) => s.bookmarkCurrent);
  const loadDocument = useReaderStore((s) => s.loadDocument);
  const tickFocusSession = useReaderStore((s) => s.tickFocusSession);

  const focusMode = useSettingsStore((s) => s.focusMode);
  const autoHideDelayMs = useSettingsStore((s) => s.autoHideDelayMs);
  const zenMode = useSettingsStore((s) => s.zenMode);
  const blueLightFilter = useSettingsStore((s) => s.blueLightFilter);
  const brightnessDimmer = useSettingsStore((s) => s.brightnessDimmer);
  const wakeLockEnabled = useSettingsStore((s) => s.wakeLockEnabled);
  const splitContextView = useSettingsStore((s) => s.splitContextView);
  const dndReminderDismissed = useSettingsStore((s) => s.dndReminderDismissed);
  const uiLanguage = useSettingsStore((s) => s.uiLanguage);
  const stepWpm = useSettingsStore((s) => s.stepWpm);
  const cycleTheme = useSettingsStore((s) => s.cycleTheme);
  const updateSetting = useSettingsStore((s) => s.updateSetting);

  const soundPlaying = useSoundStore((s) => s.isPlaying);
  const togglePlaySound = useSoundStore((s) => s.togglePlaySound);

  const toastMilestoneTitle = useStatsStore((s) => s.toastMilestoneTitle);
  const dismissMilestoneToast = useStatsStore((s) => s.dismissMilestoneToast);

  const [composing, setComposing] = useState(false);
  const [railExpanded, setRailExpanded] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [soundOpen, setSoundOpen] = useState(false);
  const [contextOpen, setContextOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [calibrationOpen, setCalibrationOpen] = useState(false);

  const [wpmSwipeBadge, setWpmSwipeBadge] = useState<number | null>(null);
  const [bookmarkSavedToast, setBookmarkSavedToast] = useState(false);
  const swipeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bookmarkTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hasDocument = totalWords > 0 && !composing;
  const anyModalOpen =
    settingsOpen ||
    libraryOpen ||
    statsOpen ||
    soundOpen ||
    contextOpen ||
    shortcutsOpen ||
    paletteOpen ||
    calibrationOpen ||
    sessionPhase === 'break';

  const isIdleHidden = useIdleHide(
    isPlaying && hasDocument && !anyModalOpen,
    focusMode,
    autoHideDelayMs
  );

  // Keep screen awake during active RSVP playback when enabled
  useWakeLock(isPlaying && hasDocument && wakeLockEnabled);

  // Pomodoro 1-second timer tick
  useEffect(() => {
    if (sessionPhase === 'idle') return;
    const id = setInterval(() => {
      tickFocusSession();
    }, 1000);
    return () => clearInterval(id);
  }, [sessionPhase, tickFocusSession]);

  // Handle PWA Web Share Target parameters (?title=&text=&url=)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const sharedText = params.get('text')?.trim() ?? '';
    const sharedUrl = params.get('url')?.trim() ?? '';
    const sharedTitle = params.get('title')?.trim() ?? '';
    const combined = [sharedText, sharedUrl].filter(Boolean).join('\n\n');
    if (!combined) return;

    const timer = setTimeout(() => {
      loadDocument({
        title: sharedTitle || 'Shared text',
        text: combined,
      });
      setComposing(false);
      window.history.replaceState({}, '', window.location.pathname);
    }, 0);
    return () => clearTimeout(timer);
  }, [loadDocument]);

  // Auto-dismiss milestone toast after 4.5s
  useEffect(() => {
    if (!toastMilestoneTitle) return;
    const t = setTimeout(() => dismissMilestoneToast(), 4500);
    return () => clearTimeout(t);
  }, [toastMilestoneTitle, dismissMilestoneToast]);

  const showWpmToast = useCallback((nextWpm: number) => {
    setWpmSwipeBadge(nextWpm);
    if (swipeTimerRef.current) clearTimeout(swipeTimerRef.current);
    swipeTimerRef.current = setTimeout(() => setWpmSwipeBadge(null), 1400);
  }, []);

  const showBookmarkToast = useCallback(() => {
    setBookmarkSavedToast(true);
    if (bookmarkTimerRef.current) clearTimeout(bookmarkTimerRef.current);
    bookmarkTimerRef.current = setTimeout(() => setBookmarkSavedToast(false), 1800);
  }, []);

  const handleOpenContext = useCallback(() => {
    if (!hasDocument) return;
    pause();
    setContextOpen(true);
  }, [hasDocument, pause]);

  const handleToggleFullscreen = useCallback(() => {
    if (typeof document === 'undefined') return;
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  const handleEscapeModal = useCallback(() => {
    if (paletteOpen) {
      setPaletteOpen(false);
      return true;
    }
    if (calibrationOpen) {
      setCalibrationOpen(false);
      return true;
    }
    if (soundOpen) {
      setSoundOpen(false);
      return true;
    }
    if (shortcutsOpen) {
      setShortcutsOpen(false);
      return true;
    }
    if (settingsOpen) {
      setSettingsOpen(false);
      return true;
    }
    if (libraryOpen) {
      setLibraryOpen(false);
      return true;
    }
    if (statsOpen) {
      setStatsOpen(false);
      return true;
    }
    if (contextOpen) {
      setContextOpen(false);
      return true;
    }
    return false;
  }, [
    paletteOpen,
    calibrationOpen,
    soundOpen,
    shortcutsOpen,
    settingsOpen,
    libraryOpen,
    statsOpen,
    contextOpen,
  ]);

  useKeyboardShortcuts({
    enabled: true,
    onTogglePlay: () => {
      if (hasDocument && !anyModalOpen) togglePlay();
    },
    onJumpWords: (d) => {
      if (hasDocument && !anyModalOpen) jumpWords(d);
    },
    onJumpSentence: (dir) => {
      if (hasDocument && !anyModalOpen) jumpSentence(dir);
    },
    onStepWpm: (delta) => {
      if (!anyModalOpen) {
        stepWpm(delta);
        syncTimingChanges();
      }
    },
    onRestart: () => {
      if (hasDocument && !anyModalOpen) restart();
    },
    onToggleContext: () => {
      if (contextOpen) {
        setContextOpen(false);
      } else if (hasDocument && !anyModalOpen) {
        handleOpenContext();
      }
    },
    onToggleFullscreen: handleToggleFullscreen,
    onCycleTheme: cycleTheme,
    onToggleMuteSound: () => togglePlaySound(),
    onToggleSoundPanel: () => setSoundOpen((prev) => !prev),
    onBookmark: () => {
      if (hasDocument && !anyModalOpen && bookmarkCurrent()) {
        showBookmarkToast();
      }
    },
    onToggleCommandPalette: () => setPaletteOpen((prev) => !prev),
    onToggleHelp: () => setShortcutsOpen((prev) => !prev),
    onEscapeModal: handleEscapeModal,
  });

  const labels =
    uiLanguage === 'bn'
      ? {
          newText: 'নতুন লেখা',
          library: 'লাইব্রেরি',
          stats: 'পরিসংখ্যান',
          sound: 'সাউন্ড',
          settings: 'সেটিংস',
          about: 'সম্পর্কে',
          search: 'কমান্ড...',
        }
      : {
          newText: 'New text',
          library: 'Library',
          stats: 'Stats',
          sound: 'Sound',
          settings: 'Settings',
          about: 'About',
          search: 'Search...',
        };

  const chromeFadeClass = `transition-opacity duration-300 ${
    isIdleHidden ? 'opacity-0 pointer-events-none' : 'opacity-100'
  }`;

  return (
    <div
      className={`min-h-dvh flex ${isIdleHidden ? 'cursor-none' : ''}`}
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      {/* Collapsible Desktop Left Rail (md+) */}
      <aside
        aria-label="Workspace rail"
        className={`hidden md:flex flex-col justify-between py-5 px-2.5 border-r shrink-0 transition-[width,opacity] duration-250 ${
          railExpanded ? 'w-48' : 'w-16'
        } ${chromeFadeClass}`}
        style={{
          borderColor: 'var(--border-hairline)',
          backgroundColor: 'var(--bg-canvas)',
        }}
      >
        <div className="space-y-1.5">
          <div className="flex items-center justify-between px-1.5 mb-4">
            {railExpanded && (
              <button
                type="button"
                onClick={() => {
                  pause();
                  setComposing(false);
                }}
                className="text-lg font-semibold tracking-tight"
                style={{ color: 'var(--text-primary)' }}
              >
                Fl<span style={{ color: 'var(--accent)' }}>a</span>sh
              </button>
            )}
            <button
              type="button"
              onClick={() => setRailExpanded((v) => !v)}
              aria-label={railExpanded ? 'Collapse navigation rail' : 'Expand navigation rail'}
              title="Toggle rail"
              className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center hover:bg-[var(--bg-subtle)] mx-auto"
              style={{ color: 'var(--text-muted)' }}
            >
              <PanelLeft className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>

          <RailButton
            icon={<BookMarked className="w-4 h-4" strokeWidth={1.5} />}
            label={labels.library}
            expanded={railExpanded}
            active={libraryOpen}
            onClick={() => {
              pause();
              setLibraryOpen(true);
            }}
          />
          <RailButton
            icon={<BarChart3 className="w-4 h-4" strokeWidth={1.5} />}
            label={labels.stats}
            expanded={railExpanded}
            active={statsOpen}
            onClick={() => {
              pause();
              setStatsOpen(true);
            }}
          />
          <RailButton
            icon={<Headphones className="w-4 h-4" strokeWidth={1.5} />}
            label={labels.sound}
            expanded={railExpanded}
            active={soundOpen || soundPlaying}
            onClick={() => setSoundOpen(true)}
          />
          <RailButton
            icon={<Settings className="w-4 h-4" strokeWidth={1.5} />}
            label={labels.settings}
            expanded={railExpanded}
            active={settingsOpen}
            onClick={() => {
              pause();
              setSettingsOpen(true);
            }}
          />
        </div>

        <div className="space-y-1.5">
          <RailButton
            icon={<Command className="w-4 h-4" strokeWidth={1.5} />}
            label={`${labels.search} ⌘K`}
            expanded={railExpanded}
            onClick={() => setPaletteOpen(true)}
          />
          <RailButton
            icon={<Keyboard className="w-4 h-4" strokeWidth={1.5} />}
            label="Shortcuts"
            expanded={railExpanded}
            onClick={() => setShortcutsOpen(true)}
          />
          <Link
            href="/"
            onClick={() => pause()}
            aria-label={`${labels.about} & Developer`}
            title={`${labels.about} Flash & Developer`}
            className={`w-full min-h-[40px] px-2.5 rounded-xl flex items-center gap-2.5 text-xs font-medium transition-colors hover:bg-[var(--bg-subtle)] ${
              railExpanded ? 'justify-start' : 'justify-center'
            }`}
            style={{ color: 'var(--text-secondary)' }}
          >
            <span className="shrink-0">
              <Info className="w-4 h-4" strokeWidth={1.5} />
            </span>
            {railExpanded && <span className="truncate">{labels.about}</span>}
          </Link>
        </div>
      </aside>

      {/* Main Content Container */}
      <div className="flex-1 min-w-0 flex flex-col justify-between px-4 sm:px-8 py-4 sm:py-5 [@media(max-height:480px)]:py-2 max-w-6xl mx-auto">
        {/* Minimal 3-Zone Header */}
        <header className={`flex items-center justify-between gap-3 ${chromeFadeClass}`}>
          <button
            type="button"
            onClick={() => {
              pause();
              setComposing(false);
            }}
            className="text-lg font-semibold tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--accent)] rounded-lg px-1"
            style={{ color: 'var(--text-primary)' }}
          >
            Fl<span style={{ color: 'var(--accent)' }}>a</span>sh
          </button>

          {/* Compact mobile nav / desktop document actions */}
          <nav className="flex items-center gap-1" aria-label="Quick navigation">
            {hasDocument && (
              <button
                type="button"
                onClick={() => {
                  pause();
                  setComposing(true);
                }}
                aria-label={labels.newText}
                className="min-h-[40px] px-2.5 sm:px-3 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 hover:bg-[var(--bg-subtle)] transition-colors whitespace-nowrap shrink-0"
                style={{ color: 'var(--text-secondary)' }}
              >
                <FilePlus2 className="w-4 h-4" strokeWidth={1.5} />
                <span className="hidden sm:inline">{labels.newText}</span>
              </button>
            )}

            {/* Mobile-only Library / Stats triggers (desktop uses left rail) */}
            <button
              type="button"
              onClick={() => {
                pause();
                setLibraryOpen(true);
              }}
              aria-label={labels.library}
              className="md:hidden min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center hover:bg-[var(--bg-subtle)]"
              style={{ color: 'var(--text-secondary)' }}
            >
              <BookMarked className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => {
                pause();
                setStatsOpen(true);
              }}
              aria-label={labels.stats}
              className="md:hidden min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center hover:bg-[var(--bg-subtle)]"
              style={{ color: 'var(--text-secondary)' }}
            >
              <BarChart3 className="w-4 h-4" strokeWidth={1.5} />
            </button>

            <Link
              href="/"
              onClick={() => pause()}
              aria-label={labels.about}
              title="About Flash & Developer (Al A Min)"
              className="min-h-[40px] min-w-[40px] sm:min-w-0 sm:px-2.5 rounded-xl inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-medium hover:bg-[var(--bg-subtle)] transition-colors whitespace-nowrap shrink-0"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Info className="w-4 h-4" strokeWidth={1.5} />
              <span className="hidden sm:inline">{labels.about}</span>
            </Link>
          </nav>

          <div className="flex items-center gap-1 shrink-0">
            <PWAInstallButton compact />

            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open command palette"
              title="Command Palette (Ctrl/Cmd+K)"
              className="hidden sm:inline-flex min-h-[38px] px-2.5 rounded-xl items-center gap-1.5 text-xs hover:bg-[var(--bg-subtle)] transition-colors"
              style={{ color: 'var(--text-muted)' }}
            >
              <Command className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span className="hidden lg:inline">⌘K</span>
            </button>

            <button
              type="button"
              onClick={() => setSoundOpen(true)}
              aria-label="Open Focus Sound Studio"
              title="Focus Sound Studio (S)"
              className="min-h-[40px] px-2.5 rounded-xl inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium hover:bg-[var(--bg-subtle)] transition-colors whitespace-nowrap shrink-0"
              style={{ color: soundPlaying ? 'var(--accent)' : 'var(--text-secondary)' }}
            >
              <Headphones className="w-4 h-4" strokeWidth={1.5} />
              <span className="hidden sm:inline">{labels.sound}</span>
            </button>

            <button
              type="button"
              onClick={handleToggleFullscreen}
              aria-label="Toggle fullscreen"
              title="Fullscreen (F)"
              className="hidden sm:inline-flex min-h-[40px] min-w-[40px] rounded-xl items-center justify-center hover:bg-[var(--bg-subtle)] transition-colors"
              style={{ color: 'var(--text-muted)' }}
            >
              <Maximize2 className="w-4 h-4" strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onClick={() => {
                pause();
                setSettingsOpen(true);
              }}
              aria-label={labels.settings}
              className="min-h-[40px] px-2.5 sm:px-3 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 hover:bg-[var(--bg-subtle)] transition-colors whitespace-nowrap shrink-0"
              style={{ color: 'var(--text-primary)' }}
            >
              <Settings className="w-4 h-4" strokeWidth={1.5} />
              <span className="hidden sm:inline">{labels.settings}</span>
            </button>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 flex flex-col justify-center py-3 sm:py-5 [@media(max-height:480px)]:py-1.5">
          {!hasDocument ? (
            <TextInput
              onLoaded={() => setComposing(false)}
              showCancel={totalWords > 0 && composing}
              onCancel={() => setComposing(false)}
              onOpenCalibration={() => setCalibrationOpen(true)}
            />
          ) : (
            <div className="flex-1 flex flex-col justify-between gap-4 sm:gap-6 [@media(max-height:480px)]:gap-2">
              {/* One-time DND Reminder on First Focus Session */}
              {sessionPhase === 'focus' && !dndReminderDismissed && !isIdleHidden && (
                <div
                  className="flex items-center justify-between gap-3 px-4 py-2 rounded-2xl text-xs"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    boxShadow: 'var(--card-shadow)',
                  }}
                >
                  <span style={{ color: 'var(--text-secondary)' }}>
                    Deep focus active — consider enabling Do Not Disturb on your device for uninterrupted flow.
                  </span>
                  <button
                    type="button"
                    onClick={() => updateSetting('dndReminderDismissed', true)}
                    className="px-2.5 py-1 rounded-lg font-medium shrink-0 hover:bg-[var(--bg-subtle)]"
                    style={{ color: 'var(--accent)' }}
                  >
                    Got it
                  </button>
                </div>
              )}

              {/* Resume Banner or Document Title */}
              {resumeCandidate && !isPlaying ? (
                <div
                  className={`flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-2xl text-xs sm:text-sm ${chromeFadeClass}`}
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    boxShadow: 'var(--card-shadow)',
                  }}
                >
                  <span style={{ color: 'var(--text-secondary)' }}>
                    Resume <strong style={{ color: 'var(--text-primary)' }}>{resumeCandidate.title}</strong> at word{' '}
                    <span className="tabular-nums">
                      {(resumeCandidate.currentIndex + 1).toLocaleString()}
                    </span>{' '}
                    of{' '}
                    <span className="tabular-nums">
                      {resumeCandidate.totalWords.toLocaleString()}
                    </span>
                    ?
                  </span>
                  <div className="flex items-center gap-2 ml-auto">
                    <button
                      type="button"
                      onClick={() => play()}
                      className="min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap"
                      style={{
                        backgroundColor: 'var(--accent)',
                        color: 'var(--accent-contrast)',
                      }}
                    >
                      Resume
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        restart();
                        dismissResumeBanner();
                      }}
                      className="min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-medium hover:bg-[var(--bg-subtle)] whitespace-nowrap"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Restart
                    </button>
                    <button
                      type="button"
                      onClick={dismissResumeBanner}
                      aria-label="Dismiss resume prompt"
                      className="min-h-[34px] min-w-[34px] rounded-lg flex items-center justify-center hover:bg-[var(--bg-subtle)]"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  className={`text-center text-xs font-medium truncate px-4 ${chromeFadeClass}`}
                  style={{ color: 'var(--text-muted)' }}
                >
                  {title}
                </div>
              )}

              {/* Centerpiece Reading Stage + Optional Desktop Split Context */}
              <div className="flex-1 flex items-center justify-center gap-6 min-h-0">
                <ReadingStage
                  isIdleHidden={isIdleHidden}
                  onWpmSwipeToast={showWpmToast}
                  onBookmarkToast={showBookmarkToast}
                />
                {splitContextView && !isIdleHidden && <SplitContextPanel />}
              </div>

              {/* Bottom Progress + Responsive Dock */}
              <div className={`w-full max-w-2xl mx-auto space-y-3 ${chromeFadeClass}`}>
                <div className="hidden sm:block">
                  <ProgressBar />
                </div>
                <Dock
                  onOpenContext={handleOpenContext}
                  onOpenSound={() => setSoundOpen(true)}
                  onOpenSettings={() => {
                    pause();
                    setSettingsOpen(true);
                  }}
                  onBookmarkToast={showBookmarkToast}
                />
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Hairline progress bar in Focus Mode (hidden in Zen Mode) */}
      {isIdleHidden && hasDocument && !zenMode && <ProgressBar hairlineOnly />}

      {/* Zen Mode Vignette Overlay */}
      {zenMode && isIdleHidden && hasDocument && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-20 transition-opacity duration-500"
          style={{
            background:
              'radial-gradient(circle at center, transparent 42%, rgba(0, 0, 0, 0.45) 100%)',
          }}
        />
      )}

      {/* Blue-light Warm Filter Overlay */}
      {blueLightFilter > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-40"
          style={{
            backgroundColor: `rgba(255, 166, 62, ${blueLightFilter})`,
            mixBlendMode: 'multiply',
          }}
        />
      )}

      {/* Brightness Dimmer Overlay */}
      {brightnessDimmer > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-40"
          style={{
            backgroundColor: `rgba(0, 0, 0, ${brightnessDimmer})`,
          }}
        />
      )}

      {/* Micro Toasts */}
      {wpmSwipeBadge !== null && (
        <div
          role="status"
          className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-1.5 rounded-full text-xs font-semibold tabular-nums"
          style={{
            backgroundColor: 'var(--bg-surface)',
            color: 'var(--text-primary)',
            boxShadow: 'var(--stage-shadow)',
          }}
        >
          {wpmSwipeBadge} WPM
        </div>
      )}

      {bookmarkSavedToast && (
        <div
          role="status"
          className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-1.5 rounded-full text-xs font-medium inline-flex items-center gap-1.5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            color: 'var(--accent)',
            boxShadow: 'var(--stage-shadow)',
          }}
        >
          <Bookmark className="w-3.5 h-3.5" />
          <span>Bookmark saved</span>
        </div>
      )}

      {toastMilestoneTitle && (
        <div
          role="status"
          className="fixed bottom-24 sm:bottom-6 right-4 sm:right-6 z-50 flex items-center gap-2.5 px-4 py-2.5 rounded-2xl text-xs font-medium"
          style={{
            backgroundColor: 'var(--bg-surface)',
            color: 'var(--text-primary)',
            boxShadow: 'var(--stage-shadow)',
          }}
        >
          <Award className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
          <span>Milestone unlocked: {toastMilestoneTitle}</span>
          <button
            type="button"
            onClick={dismissMilestoneToast}
            aria-label="Dismiss milestone notification"
            className="p-0.5 rounded hover:bg-[var(--bg-subtle)]"
            style={{ color: 'var(--text-muted)' }}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <OfflineIndicator />

      {/* Modals & Drawers */}
      <SessionBreak />
      <SoundPanel open={soundOpen} onClose={() => setSoundOpen(false)} />
      <ContextView open={contextOpen} onClose={() => setContextOpen(false)} />
      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <Library
        open={libraryOpen}
        onClose={() => setLibraryOpen(false)}
        onComposeNew={() => setComposing(true)}
      />
      <StatsView open={statsOpen} onClose={() => setStatsOpen(false)} />
      <ShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
      <WpmCalibrationModal open={calibrationOpen} onClose={() => setCalibrationOpen(false)} />
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onOpenLibrary={() => {
          pause();
          setLibraryOpen(true);
        }}
        onOpenStats={() => {
          pause();
          setStatsOpen(true);
        }}
        onOpenSound={() => setSoundOpen(true)}
        onOpenSettings={() => {
          pause();
          setSettingsOpen(true);
        }}
        onOpenCalibration={() => setCalibrationOpen(true)}
        onComposeNew={() => {
          pause();
          setComposing(true);
        }}
        onBookmarkToast={showBookmarkToast}
      />
    </div>
  );
}

function RailButton({
  icon,
  label,
  expanded,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  expanded: boolean;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`w-full min-h-[40px] px-2.5 rounded-xl flex items-center gap-2.5 text-xs font-medium transition-colors hover:bg-[var(--bg-subtle)] ${
        expanded ? 'justify-start' : 'justify-center'
      }`}
      style={{
        color: active ? 'var(--accent)' : 'var(--text-secondary)',
      }}
    >
      <span className="shrink-0">{icon}</span>
      {expanded && <span className="truncate">{label}</span>}
    </button>
  );
}
