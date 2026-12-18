'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  BarChart3,
  Bookmark,
  BookMarked,
  FilePlus2,
  Gauge,
  Headphones,
  Info,
  Palette,
  Play,
  Search,
  Settings,
  Sparkles,
  Timer,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useLibraryStore } from '@/store/useLibraryStore';
import { useReaderStore } from '@/store/useReaderStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useSoundStore } from '@/store/useSoundStore';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onOpenLibrary: () => void;
  onOpenStats: () => void;
  onOpenSound: () => void;
  onOpenSettings: () => void;
  onOpenCalibration: () => void;
  onComposeNew: () => void;
  onBookmarkToast: () => void;
}

interface PaletteItem {
  id: string;
  label: string;
  group: 'Actions' | 'Documents' | 'Settings';
  hint?: string;
  icon: React.ReactNode;
  run: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onOpenLibrary,
  onOpenStats,
  onOpenSound,
  onOpenSettings,
  onOpenCalibration,
  onComposeNew,
  onBookmarkToast,
}: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const documents = useLibraryStore((s) => s.documents);
  const totalWords = useReaderStore((s) => s.totalWords);
  const isPlaying = useReaderStore((s) => s.isPlaying);
  const togglePlay = useReaderStore((s) => s.togglePlay);
  const loadDocument = useReaderStore((s) => s.loadDocument);
  const bookmarkCurrent = useReaderStore((s) => s.bookmarkCurrent);
  const startFocusSession = useReaderStore((s) => s.startFocusSession);

  const cycleTheme = useSettingsStore((s) => s.cycleTheme);
  const theme = useSettingsStore((s) => s.theme);
  const zenMode = useSettingsStore((s) => s.zenMode);
  const ghostWordsEnabled = useSettingsStore((s) => s.ghostWordsEnabled);
  const splitContextView = useSettingsStore((s) => s.splitContextView);
  const updateSetting = useSettingsStore((s) => s.updateSetting);

  const soundPlaying = useSoundStore((s) => s.isPlaying);
  const togglePlaySound = useSoundStore((s) => s.togglePlaySound);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => {
      setQuery('');
      setActiveIdx(0);
      inputRef.current?.focus();
    }, 30);
    return () => clearTimeout(t);
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const actions: PaletteItem[] = [
      ...(totalWords > 0
        ? [
            {
              id: 'act-play',
              label: isPlaying ? 'Pause reading' : 'Start reading',
              group: 'Actions' as const,
              hint: 'Space',
              icon: <Play className="w-4 h-4" strokeWidth={1.5} />,
              run: () => togglePlay(),
            },
            {
              id: 'act-bookmark',
              label: 'Bookmark current position',
              group: 'Actions' as const,
              hint: 'B',
              icon: <Bookmark className="w-4 h-4" strokeWidth={1.5} />,
              run: () => {
                if (bookmarkCurrent()) onBookmarkToast();
              },
            },
          ]
        : []),
      {
        id: 'act-sound-toggle',
        label: soundPlaying ? 'Pause Focus Audio' : 'Play Focus Audio',
        group: 'Actions',
        hint: 'M',
        icon: <Headphones className="w-4 h-4" strokeWidth={1.5} />,
        run: () => togglePlaySound(),
      },
      {
        id: 'act-sound-panel',
        label: 'Open Focus Sound Studio',
        group: 'Actions',
        hint: 'S',
        icon: <Headphones className="w-4 h-4" strokeWidth={1.5} />,
        run: onOpenSound,
      },
      {
        id: 'act-pomodoro',
        label: 'Start Pomodoro focus session',
        group: 'Actions',
        icon: <Timer className="w-4 h-4" strokeWidth={1.5} />,
        run: () => startFocusSession(),
      },
      {
        id: 'act-wpm-test',
        label: 'Take WPM calibration test',
        group: 'Actions',
        icon: <Gauge className="w-4 h-4" strokeWidth={1.5} />,
        run: onOpenCalibration,
      },
      {
        id: 'act-new',
        label: 'New text / upload file',
        group: 'Actions',
        icon: <FilePlus2 className="w-4 h-4" strokeWidth={1.5} />,
        run: onComposeNew,
      },
      {
        id: 'act-library',
        label: 'Open Library',
        group: 'Actions',
        icon: <BookMarked className="w-4 h-4" strokeWidth={1.5} />,
        run: onOpenLibrary,
      },
      {
        id: 'act-stats',
        label: 'Open Reading Stats & Heatmap',
        group: 'Actions',
        icon: <BarChart3 className="w-4 h-4" strokeWidth={1.5} />,
        run: onOpenStats,
      },
      {
        id: 'act-settings',
        label: 'Open Settings',
        group: 'Actions',
        icon: <Settings className="w-4 h-4" strokeWidth={1.5} />,
        run: onOpenSettings,
      },
      {
        id: 'act-about',
        label: 'About Flash & Developer (Al A Min)',
        group: 'Actions',
        icon: <Info className="w-4 h-4" strokeWidth={1.5} />,
        run: () => router.push('/'),
      },
    ];

    const settingsItems: PaletteItem[] = [
      {
        id: 'set-theme',
        label: `Cycle theme (current: ${theme})`,
        group: 'Settings',
        hint: 'T',
        icon: <Palette className="w-4 h-4" strokeWidth={1.5} />,
        run: () => cycleTheme(),
      },
      {
        id: 'set-zen',
        label: `${zenMode ? 'Disable' : 'Enable'} Zen vignette mode`,
        group: 'Settings',
        icon: <Sparkles className="w-4 h-4" strokeWidth={1.5} />,
        run: () => updateSetting('zenMode', !zenMode),
      },
      {
        id: 'set-ghost',
        label: `${ghostWordsEnabled ? 'Hide' : 'Show'} peripheral ghost words`,
        group: 'Settings',
        icon: <Sparkles className="w-4 h-4" strokeWidth={1.5} />,
        run: () => updateSetting('ghostWordsEnabled', !ghostWordsEnabled),
      },
      {
        id: 'set-split',
        label: `${splitContextView ? 'Close' : 'Open'} split live context panel`,
        group: 'Settings',
        icon: <Sparkles className="w-4 h-4" strokeWidth={1.5} />,
        run: () => updateSetting('splitContextView', !splitContextView),
      },
    ];

    const docItems: PaletteItem[] = documents.slice(0, 12).map((doc) => ({
      id: `doc-${doc.id}`,
      label: doc.title,
      group: 'Documents',
      hint: `${doc.totalWords.toLocaleString()} words`,
      icon: <BookMarked className="w-4 h-4" strokeWidth={1.5} />,
      run: () => {
        loadDocument({
          docId: doc.id,
          title: doc.title,
          text: doc.text,
          startIndex: doc.currentIndex,
        });
      },
    }));

    return [...actions, ...settingsItems, ...docItems];
  }, [
    totalWords,
    isPlaying,
    soundPlaying,
    theme,
    zenMode,
    ghostWordsEnabled,
    splitContextView,
    documents,
    togglePlay,
    bookmarkCurrent,
    onBookmarkToast,
    togglePlaySound,
    onOpenSound,
    startFocusSession,
    onOpenCalibration,
    onComposeNew,
    onOpenLibrary,
    onOpenStats,
    onOpenSettings,
    router,
    cycleTheme,
    updateSetting,
    loadDocument,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) => i.label.toLowerCase().includes(q) || i.group.toLowerCase().includes(q)
    );
  }, [items, query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => Math.min(filtered.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && filtered[activeIdx]) {
      e.preventDefault();
      filtered[activeIdx].run();
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] p-4 bg-black/45 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -8 }}
            transition={{ duration: 0.15 }}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={handleKeyDown}
            className="w-full max-w-lg rounded-[24px] overflow-hidden"
            style={{
              backgroundColor: 'var(--bg-surface)',
              boxShadow: 'var(--stage-shadow)',
            }}
          >
            <div
              className="flex items-center gap-3 px-4 py-3.5 border-b"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIdx(0);
                }}
                placeholder="Search actions, documents, or settings..."
                aria-label="Search commands"
                className="flex-1 bg-transparent text-sm outline-none"
                style={{ color: 'var(--text-primary)' }}
              />
              <kbd
                className="text-[11px] px-1.5 py-0.5 rounded-md font-mono"
                style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-muted)' }}
              >
                ESC
              </kbd>
            </div>

            <div className="max-h-[55dvh] overflow-y-auto p-2 space-y-1">
              {filtered.length === 0 ? (
                <p className="py-8 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
                  No matching commands
                </p>
              ) : (
                filtered.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      item.run();
                      onClose();
                    }}
                    onMouseEnter={() => setActiveIdx(idx)}
                    className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left text-sm transition-colors"
                    style={{
                      backgroundColor: idx === activeIdx ? 'var(--bg-subtle)' : 'transparent',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span style={{ color: 'var(--text-muted)' }}>{item.icon}</span>
                      <span className="truncate">{item.label}</span>
                    </div>
                    <span
                      className="text-[11px] shrink-0"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {item.hint ?? item.group}
                    </span>
                  </button>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
