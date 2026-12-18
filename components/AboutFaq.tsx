'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { FaqEntry } from '@/lib/seo';

interface AboutFaqProps {
  items: FaqEntry[];
}

export function AboutFaq({ items }: AboutFaqProps) {
  const [filter, setFilter] = useState<'all' | 'rsvp' | 'developer'>('all');
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const visibleItems = items.filter((item) =>
    filter === 'all' ? true : item.topic === filter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2
            className="text-2xl sm:text-3xl font-semibold tracking-tight"
            style={{ textWrap: 'balance', color: 'var(--text-primary)' }}
          >
            Frequently Asked Questions
          </h2>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
            Answers about RSVP speed reading, Optimal Recognition Point alignment, and developer Al A Min.
          </p>
        </div>

        <div
          className="inline-flex items-center gap-1 p-1 rounded-xl"
          style={{ backgroundColor: 'var(--bg-subtle)' }}
          role="group"
          aria-label="Filter FAQ topics"
        >
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'rsvp', label: 'RSVP Reader' },
              { id: 'developer', label: 'Developer' },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setFilter(tab.id);
                  setOpenIndex(0);
                }}
                className="min-h-[34px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0"
                style={{
                  backgroundColor: active ? 'var(--bg-surface)' : 'transparent',
                  color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                  boxShadow: active ? 'var(--card-shadow)' : 'none',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div
        className="rounded-[24px] divide-y overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-surface)',
          boxShadow: 'var(--card-shadow)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        {visibleItems.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={item.question}
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-4 text-left transition-colors hover:bg-[var(--bg-subtle)]"
              >
                <span
                  className="text-sm sm:text-base font-medium leading-snug"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {item.question}
                </span>
                <ChevronDown
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  style={{ color: 'var(--text-muted)' }}
                  strokeWidth={1.5}
                />
              </button>
              {isOpen && (
                <div className="px-5 sm:px-6 pb-5 pt-0.5">
                  <p
                    className="text-sm leading-relaxed max-w-3xl"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {item.answer}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
