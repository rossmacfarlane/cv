import { unlock } from './achievements';

// When the visitor switches to another tab, the tab title asks them to come
// back. Coming back says thanks and unlocks 👋 Don't go!
const AWAY_TITLE = '👋 Come back soon!';
const BACK_TITLE = '🎉 Welcome back!';
const BACK_FOR_MS = 2500;
const MIN_AWAY_MS = 1000;

export const startComeBack = () => {
  let title = document.title;
  let leftAt = 0;
  let restore = 0;

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearTimeout(restore);
      if (document.title !== BACK_TITLE) title = document.title;
      leftAt = Date.now();
      document.title = AWAY_TITLE;
      return;
    }
    if (!leftAt) return;
    const awayFor = Date.now() - leftAt;
    leftAt = 0;
    if (awayFor < MIN_AWAY_MS) {
      document.title = title;
      return;
    }
    document.title = BACK_TITLE;
    unlock('come-back');
    restore = setTimeout(() => {
      document.title = title;
    }, BACK_FOR_MS);
  });
};
