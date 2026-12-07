import { useEffect, useRef } from 'react';

// ↑ ↑ ↓ ↓ ← → ← → B A
const KEYS = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
// Phones: swipe the arrows, then tap twice for B and A.
const TOUCH = [...KEYS.slice(0, 8), 'tap', 'tap'];

const SWIPE_DISTANCE = 40;

const isTyping = (el) => el?.closest?.('input, textarea, select, [contenteditable="true"]');

/**
 * Calls `onCode` when someone enters the Konami code.
 * Set `touch` to also listen for the swipe version on touch screens.
 */
export const useKonami = (onCode, { touch = false } = {}) => {
  // Keep the latest callback without re-adding listeners.
  const callback = useRef(onCode);
  useEffect(() => {
    callback.current = onCode;
  }, [onCode]);

  useEffect(() => {
    let recent = [];
    const push = (input) => {
      recent = [...recent, input].slice(-KEYS.length);
      const matches = (seq) => seq.every((value, i) => recent[i] === value);
      if (recent.length === KEYS.length && (matches(KEYS) || matches(TOUCH))) {
        recent = [];
        callback.current();
      }
    };

    const onKeyDown = (e) => {
      if (isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
      push(e.key.length === 1 ? e.key.toLowerCase() : e.key);
    };

    let start = null;
    const onTouchStart = (e) => {
      const t = e.touches[0];
      start = { x: t.clientX, y: t.clientY };
    };
    const onTouchEnd = (e) => {
      if (!start) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - start.x;
      const dy = t.clientY - start.y;
      start = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_DISTANCE) push('tap');
      else if (Math.abs(dx) > Math.abs(dy)) push(dx > 0 ? 'ArrowRight' : 'ArrowLeft');
      // Swiping up moves your finger up the screen, like pressing ↑.
      else push(dy < 0 ? 'ArrowUp' : 'ArrowDown');
    };

    window.addEventListener('keydown', onKeyDown);
    if (touch) {
      window.addEventListener('touchstart', onTouchStart, { passive: true });
      window.addEventListener('touchend', onTouchEnd, { passive: true });
    }
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [touch]);
};
