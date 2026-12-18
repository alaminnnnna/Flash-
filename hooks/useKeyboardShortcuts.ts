'use client';

import { useEffect } from 'react';

interface ShortcutHandlers {
  enabled: boolean;
  onTogglePlay: () => void;
  onJumpWords: (delta: number) => void;
  onJumpSentence: (dir: -1 | 1) => void;
  onStepWpm: (delta: number) => void;
  onRestart: () => void;
  onToggleContext: () => void;
  onToggleFullscreen: () => void;
  onCycleTheme: () => void;
  onToggleMuteSound: () => void;
  onToggleSoundPanel: () => void;
  onBookmark: () => void;
  onToggleCommandPalette: () => void;
  onToggleHelp: () => void;
  onEscapeModal?: () => boolean;
}

export function useKeyboardShortcuts({
  enabled,
  onTogglePlay,
  onJumpWords,
  onJumpSentence,
  onStepWpm,
  onRestart,
  onToggleContext,
  onToggleFullscreen,
  onCycleTheme,
  onToggleMuteSound,
  onToggleSoundPanel,
  onBookmark,
  onToggleCommandPalette,
  onToggleHelp,
  onEscapeModal,
}: ShortcutHandlers) {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl/Cmd+K always toggles Command Palette
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onToggleCommandPalette();
        return;
      }

      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        if (onEscapeModal && onEscapeModal()) {
          e.preventDefault();
          return;
        }
        if (!isEditable) {
          e.preventDefault();
          onToggleContext();
        }
        return;
      }

      if (isEditable || e.metaKey || e.ctrlKey || e.altKey) {
        return;
      }

      switch (e.code) {
        case 'Space':
          e.preventDefault();
          onTogglePlay();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          if (e.shiftKey) {
            onJumpSentence(-1);
          } else {
            onJumpWords(-10);
          }
          break;
        case 'ArrowRight':
          e.preventDefault();
          if (e.shiftKey) {
            onJumpSentence(1);
          } else {
            onJumpWords(10);
          }
          break;
        case 'ArrowUp':
          e.preventDefault();
          onStepWpm(25);
          break;
        case 'ArrowDown':
          e.preventDefault();
          onStepWpm(-25);
          break;
        case 'KeyR':
          e.preventDefault();
          onRestart();
          break;
        case 'KeyC':
          e.preventDefault();
          onToggleContext();
          break;
        case 'KeyF':
          e.preventDefault();
          onToggleFullscreen();
          break;
        case 'KeyT':
          e.preventDefault();
          onCycleTheme();
          break;
        case 'KeyM':
          e.preventDefault();
          onToggleMuteSound();
          break;
        case 'KeyS':
          e.preventDefault();
          onToggleSoundPanel();
          break;
        case 'KeyB':
          e.preventDefault();
          onBookmark();
          break;
        default:
          if (e.key === '?') {
            e.preventDefault();
            onToggleHelp();
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    enabled,
    onTogglePlay,
    onJumpWords,
    onJumpSentence,
    onStepWpm,
    onRestart,
    onToggleContext,
    onToggleFullscreen,
    onCycleTheme,
    onToggleMuteSound,
    onToggleSoundPanel,
    onBookmark,
    onToggleCommandPalette,
    onToggleHelp,
    onEscapeModal,
  ]);
}
