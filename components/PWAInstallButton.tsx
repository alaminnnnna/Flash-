'use client';

import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '@/hooks/usePWAInstall';

export function PWAInstallButton({ compact = false }: { compact?: boolean }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIosGuide, setShowIosGuide] = useState(false);

  if (isInstalled) return null;
  if (!isInstallable && !isIOS) return null;

  const handleClick = async () => {
    if (isIOS && !isInstallable) {
      setShowIosGuide(true);
    } else {
      await install();
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => void handleClick()}
        aria-label="Install Flash app"
        className={
          compact
            ? 'min-h-[38px] px-2.5 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[var(--bg-subtle)] transition-colors whitespace-nowrap shrink-0'
            : 'min-h-[40px] px-3 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 hover:bg-[var(--bg-subtle)] transition-colors whitespace-nowrap shrink-0'
        }
        style={{ color: 'var(--text-secondary)' }}
      >
        <Download className="w-3.5 h-3.5" strokeWidth={1.5} />
        <span className={compact ? 'hidden md:inline' : ''}>Install</span>
      </button>

      {showIosGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/45 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Install Flash on iOS"
          onClick={() => setShowIosGuide(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-[24px] p-5 space-y-3"
            style={{
              backgroundColor: 'var(--bg-surface)',
              boxShadow: 'var(--stage-shadow)',
            }}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                Install Flash on iPhone / iPad
              </h3>
              <button
                type="button"
                onClick={() => setShowIosGuide(false)}
                aria-label="Close install instructions"
                className="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)]"
                style={{ color: 'var(--text-muted)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Tap <Share className="inline w-3.5 h-3.5 mx-0.5 align-text-bottom" /> in Safari&apos;s
              toolbar, then select <strong>Add to Home Screen</strong> to use Flash full-screen offline.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
