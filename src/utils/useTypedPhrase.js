import { useEffect, useRef } from 'react';

const isTyping = (el) => el?.closest?.('input, textarea, select, [contenteditable="true"]');

/**
 * Calls `onPhrase(phrase)` when someone types one of `phrases` anywhere on the
 * page (not in a text box). Spaces and capitals don't matter, so "Do a barrel
 * roll" and "doabarrelroll" both count.
 */
export const useTypedPhrase = (phrases, onPhrase) => {
  const callback = useRef(onPhrase);
  useEffect(() => {
    callback.current = onPhrase;
  }, [onPhrase]);

  const key = phrases.join('|');
  useEffect(() => {
    const wanted = key.split('|').map((p) => ({ phrase: p, letters: p.toLowerCase().replace(/[^a-z0-9]/g, '') }));
    const longest = Math.max(...wanted.map((w) => w.letters.length));
    let typed = '';

    const onKeyDown = (e) => {
      if (isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1) return;
      const char = e.key.toLowerCase();
      if (!/[a-z0-9]/.test(char)) return;
      typed = (typed + char).slice(-longest);
      const match = wanted.find((w) => typed.endsWith(w.letters));
      if (match) {
        typed = '';
        callback.current(match.phrase);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [key]);
};
