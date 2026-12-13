import { useRef, useState } from 'react';
import { cvData } from '../data/cvData';
import { getAssetUrl } from '../utils/logoUtils';
import { formatLongDate, formatTime } from './useClock';
import { feedback } from './feedback';

const UNLOCK_DISTANCE = 80;

// Swipe up (or tap, or press Enter) to unlock.
const LockScreen = ({ now, onUnlock }) => {
  const [offset, setOffset] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const start = useRef(null);

  const unlock = () => {
    if (leaving) return;
    setLeaving(true);
    feedback('unlock');
    setTimeout(onUnlock, 280);
  };

  const onPointerDown = (e) => {
    start.current = e.clientY;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e) => {
    if (start.current === null) return;
    setOffset(Math.min(0, e.clientY - start.current));
  };
  const onPointerUp = (e) => {
    if (start.current === null) return;
    const moved = e.clientY - start.current;
    start.current = null;
    // A short tap counts as unlock too, so it works with a mouse.
    if (moved < -UNLOCK_DISTANCE || Math.abs(moved) < 6) unlock();
    else setOffset(0);
  };

  const photo = getAssetUrl(cvData.about.profilePicture);

  return (
    <div
      className={`lock-screen ${leaving ? 'leaving' : ''}`}
      style={offset ? { transform: `translateY(${offset}px)`, transition: 'none' } : undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        start.current = null;
        setOffset(0);
      }}
      role="button"
      tabIndex={0}
      aria-label="Unlock the phone"
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && unlock()}
    >
      <div className="lock-clock">
        <p className="lock-date">{formatLongDate(now)}</p>
        <p className="lock-time">{formatTime(now)}</p>
      </div>

      <div className="notification">
        {photo && <img src={photo} alt="" className="notification-avatar" />}
        <div className="notification-text">
          <p className="notification-head">
            <strong>{cvData.about.name.split(' ')[0]}</strong>
            <span>now</span>
          </p>
          <p>Hey 👋 Unlock to see my CV. It&apos;s more fun in here.</p>
        </div>
      </div>

      <p className="lock-hint">Swipe up or tap to unlock</p>
    </div>
  );
};

export default LockScreen;
