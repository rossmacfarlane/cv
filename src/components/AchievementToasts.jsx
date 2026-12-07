import { useEffect, useState } from 'react';
import { ACHIEVEMENTS, onUnlock, unlockedIds } from '../utils/achievements';
import './achievements.css';

const SHOW_FOR_MS = 4000;

// Pops up "Achievement unlocked" cards. Several in a row queue up.
// Tap a card to dismiss it early.
const AchievementToasts = () => {
  const [queue, setQueue] = useState([]);
  const current = queue[0];

  // Note the count when each one unlocks, so queued pop-ups count up 12/13, 13/13.
  useEffect(() => onUnlock((achievement) => setQueue((q) => [...q, { ...achievement, count: unlockedIds().length }])), []);

  useEffect(() => {
    if (!current) return undefined;
    const id = setTimeout(() => setQueue((q) => q.slice(1)), SHOW_FOR_MS);
    return () => clearTimeout(id);
  }, [current]);

  return (
    <div className="achievement-toasts" aria-live="polite">
      {current && (
        <button type="button" className="achievement-toast" key={current.id} onClick={() => setQueue((q) => q.slice(1))}>
          <span className="achievement-toast-icon" aria-hidden="true">{current.icon}</span>
          <span className="achievement-toast-text">
            <span className="achievement-toast-label">Achievement unlocked</span>
            <strong>{current.title}</strong>
            <span className="achievement-toast-desc">{current.description}</span>
          </span>
          <span className="achievement-toast-count">
            {current.count}/{ACHIEVEMENTS.length}
          </span>
        </button>
      )}
    </div>
  );
};

export default AchievementToasts;
