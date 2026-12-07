import { useCallback, useEffect } from 'react';
import MatrixRain from './MatrixRain';

// `?konami` tells Play mode to open the Terminal in Matrix mode.
const PLAY_URL = `${import.meta.env.BASE_URL}play/?konami#terminal`;
const DELAY_MS = 5200;

const LINES = ['Wake up, Neo…', 'The Matrix has you…', 'Follow the white rabbit.'];

// Shown after the Konami code on the classic site: digital rain, a few
// lines from the film, then off to the Terminal in Play mode.
const KonamiOverlay = () => {
  const go = useCallback(() => window.location.assign(PLAY_URL), []);

  useEffect(() => {
    const id = setTimeout(go, DELAY_MS);
    // Any key or click skips ahead.
    window.addEventListener('keydown', go);
    return () => {
      clearTimeout(id);
      window.removeEventListener('keydown', go);
    };
  }, [go]);

  return (
    <div className="konami-overlay" role="alert" onClick={go}>
      <MatrixRain />
      <div className="konami-lines">
        {LINES.map((line, i) => (
          <p key={line} className="konami-line" style={{ '--chars': line.length, '--delay': `${0.8 + i * 1.3}s` }}>
            {line}
          </p>
        ))}
        <p className="konami-rabbit" aria-hidden="true">🐇</p>
      </div>
      <p className="konami-skip">Click or press any key to skip</p>
    </div>
  );
};

export default KonamiOverlay;
