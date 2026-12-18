'use client';

import { useRef } from 'react';

interface SwipeOptions {
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  thresholdPx?: number;
}

export function useSwipe({
  onSwipeLeft,
  onSwipeRight,
  onSwipeUp,
  onSwipeDown,
  thresholdPx = 44,
}: SwipeOptions) {
  const startXRef = useRef<number | null>(null);
  const startYRef = useRef<number | null>(null);
  const swipedRef = useRef(false);

  const onTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    startXRef.current = e.touches[0].clientX;
    startYRef.current = e.touches[0].clientY;
    swipedRef.current = false;
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (startXRef.current === null || startYRef.current === null) return;
    const touch = e.changedTouches[0];
    if (!touch) return;

    const dx = touch.clientX - startXRef.current;
    const dy = touch.clientY - startYRef.current;
    startXRef.current = null;
    startYRef.current = null;

    if (Math.abs(dx) >= thresholdPx && Math.abs(dx) > Math.abs(dy) * 1.25) {
      swipedRef.current = true;
      if (dx < 0) onSwipeLeft();
      else onSwipeRight();
      return;
    }

    if (Math.abs(dy) >= thresholdPx && Math.abs(dy) > Math.abs(dx) * 1.25) {
      swipedRef.current = true;
      if (dy < 0) onSwipeUp?.();
      else onSwipeDown?.();
    }
  };

  const consumeSwipeFlag = () => {
    if (swipedRef.current) {
      swipedRef.current = false;
      return true;
    }
    return false;
  };

  return { onTouchStart, onTouchEnd, consumeSwipeFlag };
}
