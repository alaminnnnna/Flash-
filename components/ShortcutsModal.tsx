'use client';

import React from 'react';
import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface ShortcutsModalProps {
  open: boolean;
  onClose: () => void;
}

const SHORTCUTS: { keys: string; action: string }[] = [
  { keys: 'Space', action: 'Play or pause' },
  { keys: '← / →', action: 'Rewind or forward 10 words' },
  { keys: 'Shift + ← / →', action: 'Previous or next sentence' },
  { keys: '↑ / ↓', action: 'Adjust speed ±25 WPM' },
  { keys: 'R', action: 'Restart document' },
  { keys: 'C or Esc', action: 'Open paragraph context view' },
  { keys: 'B', action: 'Bookmark current position' },
  { keys: 'S', action: 'Open Focus Sound Studio' },
  { keys: 'M', action: 'Mute or pause Focus Audio' },
  { keys: 'F', action: 'Toggle fullscreen' },
  { keys: 'T', action: 'Cycle color theme' },
  { keys: 'Ctrl / Cmd + K', action: 'Open Command Palette' },
  { keys: '?', action: 'Show or hide this help' },
];

export function ShortcutsModal({ open, onClose }: ShortcutsModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Keyboard shortcuts"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 8 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[24px] overflow-hidden"
            style={{
              backgroundColor: 'var(--bg-surface)',
              boxShadow: 'var(--stage-shadow)',
            }}
          >
            <div
              className="flex items-center justify-between px-6 py-4 border-b"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <h2 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
                Keyboard Shortcuts
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close shortcuts help"
                className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center hover:bg-[var(--bg-subtle)] transition-colors"
                style={{ color: 'var(--text-secondary)' }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-2.5 max-h-[70dvh] overflow-y-auto">
              {SHORTCUTS.map((item) => (
                <div key={item.keys} className="flex items-center justify-between gap-4 text-sm">
                  <span style={{ color: 'var(--text-secondary)' }}>{item.action}</span>
                  <kbd
                    className="px-2.5 py-1 rounded-lg text-xs font-mono font-medium whitespace-nowrap"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {item.keys}
                  </kbd>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
