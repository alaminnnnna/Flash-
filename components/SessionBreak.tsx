'use client';

import React from 'react';
import { Eye, Play, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useReaderStore } from '@/store/useReaderStore';

export function SessionBreak() {
  const sessionPhase = useReaderStore((s) => s.sessionPhase);
  const sessionSecondsLeft = useReaderStore((s) => s.sessionSecondsLeft);
  const sessionCompletedCount = useReaderStore((s) => s.sessionCompletedCount);
  const resumeAfterBreak = useReaderStore((s) => s.resumeAfterBreak);
  const endFocusSession = useReaderStore((s) => s.endFocusSession);

  const open = sessionPhase === 'break';
  const mins = Math.floor(sessionSecondsLeft / 60);
  const secs = sessionSecondsLeft % 60;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-6 backdrop-blur-md"
          style={{ backgroundColor: 'var(--bg-canvas)' }}
          role="dialog"
          aria-modal="true"
          aria-label="Eye rest break"
        >
          <div className="w-full max-w-md text-center space-y-8">
            <div className="space-y-2">
              <div
                className="inline-flex items-center gap-1.5 text-xs font-medium"
                style={{ color: 'var(--accent)' }}
              >
                <Eye className="w-4 h-4" strokeWidth={1.5} />
                <span>20-20-20 Eye Rest · Session {sessionCompletedCount} complete</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                Rest your eyes
              </h2>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                Look at something at least 20 feet away for 20 seconds and breathe slowly.
              </p>
            </div>

            {/* Breathing Circle */}
            <div className="relative flex items-center justify-center h-48">
              <motion.div
                animate={{ scale: [0.85, 1.18, 0.85] }}
                transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
                className="w-36 h-36 rounded-full flex items-center justify-center"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  boxShadow: 'var(--stage-shadow)',
                }}
              >
                <span
                  className="text-3xl font-semibold tabular-nums"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {mins}:{String(secs).padStart(2, '0')}
                </span>
              </motion.div>
            </div>

            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={resumeAfterBreak}
                className="min-h-[44px] px-5 rounded-2xl text-sm font-semibold inline-flex items-center gap-2 active:scale-[0.96]"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-contrast)',
                }}
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Start next session</span>
              </button>
              <button
                type="button"
                onClick={endFocusSession}
                className="min-h-[44px] px-4 rounded-2xl text-sm font-medium inline-flex items-center gap-1.5 hover:bg-[var(--bg-subtle)]"
                style={{ color: 'var(--text-secondary)' }}
              >
                <X className="w-4 h-4" />
                <span>End</span>
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
