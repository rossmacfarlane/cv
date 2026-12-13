import { unlock } from './achievements';

const CLASS = 'barrel-roll';
const DURATION_MS = 1200;

/**
 * Spin the page once, like Google's old "do a barrel roll" search.
 * Both sites style `html.barrel-roll` in their own CSS. Skipped (but still
 * counted) for people who've asked for less motion.
 * Returns false if the spin was skipped.
 */
export const doBarrelRoll = () => {
  unlock('barrel-roll');
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
  const root = document.documentElement;
  root.classList.remove(CLASS);
  // Read layout so the animation restarts if it's already spinning.
  void root.offsetWidth;
  root.classList.add(CLASS);
  setTimeout(() => root.classList.remove(CLASS), DURATION_MS);
  return true;
};
