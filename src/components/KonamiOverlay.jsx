import { useEffect } from 'react';

const PLAY_URL = `${import.meta.env.BASE_URL}play/`;
const DELAY_MS = 1600;

// Shown after the Konami code on the classic site, then off to Play mode.
const KonamiOverlay = () => {
  useEffect(() => {
    const id = setTimeout(() => window.location.assign(PLAY_URL), DELAY_MS);
    return () => clearTimeout(id);
  }, []);

  return (
    <div className="konami-overlay" role="alert">
      <div className="konami-box">
        <p className="konami-emoji" aria-hidden="true">🎮</p>
        <p className="konami-title">Cheat code accepted</p>
        <p className="konami-text">+30 lives. Loading Play mode…</p>
        <div className="konami-bar" aria-hidden="true">
          <span />
        </div>
      </div>
    </div>
  );
};

export default KonamiOverlay;
