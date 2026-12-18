'use client';

import React, { useMemo } from 'react';
import { X } from 'lucide-react';
import { useReaderStore } from '@/store/useReaderStore';
import { useSettingsStore } from '@/store/useSettingsStore';

export function SplitContextPanel() {
  const tokens = useReaderStore((s) => s.tokens);
  const paragraphs = useReaderStore((s) => s.paragraphs);
  const currentIndex = useReaderStore((s) => s.currentIndex);
  const seekTo = useReaderStore((s) => s.seekTo);
  const updateSetting = useSettingsStore((s) => s.updateSetting);

  const currentParagraphIndex = tokens[currentIndex]?.paragraphIndex ?? 0;

  const visibleParagraphs = useMemo(() => {
    if (paragraphs.length <= 10) return paragraphs;
    const start = Math.max(0, currentParagraphIndex - 2);
    const end = Math.min(paragraphs.length, currentParagraphIndex + 4);
    return paragraphs.slice(start, end);
  }, [paragraphs, currentParagraphIndex]);

  return (
    <aside
      aria-label="Live context panel"
      className="hidden lg:flex flex-col w-80 xl:w-96 rounded-[24px] overflow-hidden shrink-0 max-h-[420px] xl:max-h-[450px]"
      style={{
        backgroundColor: 'var(--bg-surface)',
        boxShadow: 'var(--stage-shadow)',
      }}
    >
      <div
        className="flex items-center justify-between px-4 py-3 border-b"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
          Live Context
        </span>
        <button
          type="button"
          onClick={() => updateSetting('splitContextView', false)}
          aria-label="Close live context panel"
          className="p-1 rounded-lg hover:bg-[var(--bg-subtle)]"
          style={{ color: 'var(--text-muted)' }}
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-sm leading-7">
        {visibleParagraphs.map((para) => {
          const paraTokens = tokens.slice(para.startToken, para.endToken + 1);
          return (
            <p key={para.index}>
              {paraTokens.map((tok) => {
                const isCurrent = tok.index === currentIndex;
                return (
                  <React.Fragment key={tok.index}>
                    <button
                      type="button"
                      onClick={() => seekTo(tok.index)}
                      className={`inline rounded-sm px-0.5 text-left transition-colors hover:bg-[var(--bg-subtle)] ${
                        isCurrent ? 'font-semibold px-1 rounded-md' : ''
                      }`}
                      style={
                        isCurrent
                          ? { backgroundColor: 'var(--accent)', color: 'var(--accent-contrast)' }
                          : { color: 'var(--text-secondary)' }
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
    </aside>
  );
}
