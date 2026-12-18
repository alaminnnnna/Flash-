'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useReaderStore } from '@/store/useReaderStore';

interface ContextViewProps {
  open: boolean;
  onClose: () => void;
}

export function ContextView({ open, onClose }: ContextViewProps) {
  const tokens = useReaderStore((s) => s.tokens);
  const paragraphs = useReaderStore((s) => s.paragraphs);
  const currentIndex = useReaderStore((s) => s.currentIndex);
  const title = useReaderStore((s) => s.title);
  const seekTo = useReaderStore((s) => s.seekTo);

  const [expandAll, setExpandAll] = useState(false);
  const activeWordRef = useRef<HTMLButtonElement>(null);

  const currentParagraphIndex = tokens[currentIndex]?.paragraphIndex ?? 0;

  const handleClose = () => {
    setExpandAll(false);
    onClose();
  };

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      activeWordRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }, 60);
    return () => clearTimeout(timer);
  }, [open]);

  const visibleParagraphs = useMemo(() => {
    if (expandAll || paragraphs.length <= 12) {
      return paragraphs;
    }
    const start = Math.max(0, currentParagraphIndex - 4);
    const end = Math.min(paragraphs.length, currentParagraphIndex + 5);
    return paragraphs.slice(start, end);
  }, [paragraphs, currentParagraphIndex, expandAll]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/50 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Paragraph context view"
          onClick={handleClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 8 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[82dvh] flex flex-col rounded-3xl overflow-hidden"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-hairline)',
              boxShadow: 'var(--stage-shadow)',
            }}
          >
            <div
              className="flex items-center justify-between gap-4 px-5 sm:px-6 py-4 border-b"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <div className="min-w-0">
                <h2
                  className="text-base font-semibold truncate"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {title || 'Reading Context'}
                </h2>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  Click any word to jump there
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close context view"
                className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center hover:bg-[var(--bg-subtle)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                style={{ color: 'var(--text-secondary)' }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-5 leading-relaxed text-base sm:text-[17px]">
              {!expandAll && paragraphs.length > 12 && currentParagraphIndex > 4 && (
                <button
                  type="button"
                  onClick={() => setExpandAll(true)}
                  className="text-xs font-medium underline underline-offset-4"
                  style={{ color: 'var(--accent)' }}
                >
                  Load all {paragraphs.length} paragraphs
                </button>
              )}

              {visibleParagraphs.map((para) => {
                const paraTokens = tokens.slice(para.startToken, para.endToken + 1);
                return (
                  <p key={para.index} className="leading-8">
                    {paraTokens.map((tok) => {
                      const isCurrent = tok.index === currentIndex;
                      return (
                        <React.Fragment key={tok.index}>
                          <button
                            ref={isCurrent ? activeWordRef : undefined}
                            type="button"
                            onClick={() => {
                              seekTo(tok.index);
                              handleClose();
                            }}
                            className={`inline py-0.5 text-left transition-colors hover:bg-[var(--bg-subtle)] focus-visible:outline-2 focus-visible:outline-[var(--accent)] ${
                              isCurrent ? 'font-semibold rounded-md px-1.5' : 'rounded-sm px-0.5'
                            }`}
                            style={
                              isCurrent
                                ? {
                                    backgroundColor: 'var(--accent)',
                                    color: 'var(--accent-contrast)',
                                  }
                                : { color: 'var(--text-primary)' }
                            }
                          >
                            {tok.text}
                          </button>{' '}
                        </React.Fragment>
                      );
                    })}
                  </p>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
