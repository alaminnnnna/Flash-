'use client';

import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-40 rounded-2xl px-3.5 py-2 text-xs font-medium inline-flex items-center gap-2 pointer-events-none"
      style={{
        backgroundColor: 'var(--bg-surface)',
        color: 'var(--text-secondary)',
        boxShadow: 'var(--card-shadow)',
      }}
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} style={{ color: 'var(--accent)' }} />
      <span>Offline mode · Reading & sound ready</span>
    </div>
  );
}
