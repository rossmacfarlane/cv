import { useCallback, useEffect, useRef, useState } from 'react';
import { unlock } from '../../utils/achievements';
import { createPlayer } from '../music/engine';
import PICKS from '../music/picks';
import { TRACKS, trackLength } from '../music/tracks';
import { prefersReducedMotion } from '../utils';

const VOLUME_KEY = 'play-music-volume';
const PLAYED_KEY = 'play-music-played';
const MAX_VOLUME = 10;

const readJson = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

const writeJson = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Not remembered; still works for this visit.
  }
};

const clock = (seconds) => {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

const cover = (track) => ({ background: `linear-gradient(135deg, ${track.colors[0]}, ${track.colors[1]})` });

const Music = () => {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [volume, setVolume] = useState(() => {
    const saved = readJson(VOLUME_KEY, 7);
    return Number.isFinite(saved) ? Math.min(MAX_VOLUME, Math.max(0, saved)) : 7;
  });
  const [unsupported, setUnsupported] = useState(false);
  const player = useRef(null);
  const resumeStep = useRef(0);
  const canvas = useRef(null);
  const track = TRACKS[index];
  const length = trackLength(track);

  const ensurePlayer = () => {
    if (!player.current) {
      player.current = createPlayer();
      if (!player.current) {
        setUnsupported(true);
        return null;
      }
      player.current.setVolume((volume / MAX_VOLUME) * 1.3);
    }
    return player.current;
  };

  const markPlayed = (id) => {
    const played = new Set(readJson(PLAYED_KEY, []));
    played.add(id);
    writeJson(PLAYED_KEY, [...played]);
    if (TRACKS.every((t) => played.has(t.id))) unlock('dj');
  };

  const start = (i, fromStep = 0) => {
    const p = ensurePlayer();
    if (!p) return;
    setIndex(i);
    setElapsed((fromStep * 60) / TRACKS[i].bpm / 4);
    p.play(TRACKS[i], fromStep);
    setPlaying(true);
    markPlayed(TRACKS[i].id);
  };

  const pause = () => {
    resumeStep.current = player.current?.pause() ?? 0;
    setPlaying(false);
  };

  const toggle = () => (playing ? pause() : start(index, resumeStep.current));

  const skip = (by) => {
    const next = (index + by + TRACKS.length) % TRACKS.length;
    resumeStep.current = 0;
    if (playing) {
      start(next);
    } else {
      setIndex(next);
      setElapsed(0);
    }
  };

  // Restart the current track if you go back near its start, like a real player.
  const back = () => {
    if (elapsed > 3) {
      resumeStep.current = 0;
      if (playing) start(index);
      else setElapsed(0);
    } else {
      skip(-1);
    }
  };

  const seek = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const fraction = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const step = Math.floor(fraction * track.bars * 16);
    resumeStep.current = step;
    if (playing) start(index, step);
    else setElapsed((step * 60) / track.bpm / 4);
  };

  const onSeekKey = (event) => {
    const by = { ArrowRight: 16, ArrowLeft: -16 }[event.key];
    if (!by) return;
    event.preventDefault();
    const current = Math.round((elapsed * track.bpm * 4) / 60);
    const step = Math.min(track.bars * 16 - 1, Math.max(0, current + by));
    resumeStep.current = step;
    if (playing) start(index, step);
    else setElapsed((step * 60) / track.bpm / 4);
  };

  const changeVolume = (value) => {
    setVolume(value);
    writeJson(VOLUME_KEY, value);
    player.current?.setVolume((value / MAX_VOLUME) * 1.3);
  };

  // While playing: move the progress bar, draw the visualiser, and move on
  // to the next track at the end.
  const latest = useRef(null);
  useEffect(() => {
    latest.current = { index, length, next: () => start((index + 1) % TRACKS.length) };
  });
  const draw = useCallback(() => {
    const el = canvas.current;
    const p = player.current;
    if (!el || !p || prefersReducedMotion()) return;
    const g = el.getContext('2d');
    const bins = new Uint8Array(p.analyser.frequencyBinCount);
    p.analyser.getByteFrequencyData(bins);
    const bars = 16;
    const w = el.width / bars;
    g.clearRect(0, 0, el.width, el.height);
    g.fillStyle = getComputedStyle(el).color;
    for (let i = 0; i < bars; i += 1) {
      const v = bins[Math.min(bins.length - 1, Math.floor((i / bars) * bins.length * 0.8))] / 255;
      const h = Math.max(2, v * el.height);
      g.fillRect(i * w + 1, el.height - h, w - 3, h);
    }
  }, []);

  useEffect(() => {
    if (!playing) return undefined;
    let raf;
    const frame = () => {
      const p = player.current;
      const now = p.position();
      if (now >= latest.current.length) {
        latest.current.next();
        return;
      }
      setElapsed(now);
      draw();
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [playing, index, draw]);

  // Stop the music when the app closes.
  useEffect(() => () => player.current?.close(), []);

  // Lock screen and headphone controls, where the browser supports them.
  useEffect(() => {
    const session = navigator.mediaSession;
    if (!session || !playing) return undefined;
    session.metadata = new window.MediaMetadata({ title: track.title, artist: 'Play mode FM', album: track.mood });
    return () => {
      session.metadata = null;
    };
  }, [playing, track]);

  const progress = Math.min(1, elapsed / length);

  return (
    <div className="music-app">
      <div className="music-now">
        <div className={`music-cover ${playing ? 'playing' : ''}`} style={cover(track)} aria-hidden="true">
          <span>{track.emoji}</span>
          <canvas ref={canvas} className="music-viz" width="240" height="70" />
        </div>

        <div className="music-meta">
          <h2>{track.title}</h2>
          <p>{track.mood}</p>
        </div>

        <div
          className="music-progress"
          role="slider"
          tabIndex={0}
          aria-label="Position in track"
          aria-valuemin={0}
          aria-valuemax={Math.round(length)}
          aria-valuenow={Math.round(elapsed)}
          aria-valuetext={`${clock(elapsed)} of ${clock(length)}`}
          onClick={seek}
          onKeyDown={onSeekKey}
        >
          <span className="music-progress-fill" style={{ width: `${progress * 100}%` }} />
        </div>
        <div className="music-times">
          <span>{clock(elapsed)}</span>
          <span>-{clock(length - elapsed)}</span>
        </div>

        <div className="music-controls">
          <button type="button" onClick={back} aria-label="Previous track">
            ⏮
          </button>
          <button type="button" className="music-play" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>
            {playing ? '⏸' : '▶'}
          </button>
          <button type="button" onClick={() => skip(1)} aria-label="Next track">
            ⏭
          </button>
        </div>

        <label className="music-volume">
          <span aria-hidden="true">🔈</span>
          <input
            type="range"
            min="0"
            max={MAX_VOLUME}
            value={volume}
            onChange={(e) => changeVolume(Number(e.target.value))}
            aria-label="Volume"
          />
          <span aria-hidden="true">🔊</span>
        </label>

        {unsupported && <p className="music-note">This browser can't make sounds, sorry.</p>}
      </div>

      <section className="music-list" aria-label="Tracks">
        <h3>Play mode FM</h3>
        <p className="music-note">Original tracks, made live in your browser as you listen. No files, no adverts.</p>
        <ol>
          {TRACKS.map((t, i) => (
            <li key={t.id}>
              <button
                type="button"
                className={i === index ? 'current' : ''}
                aria-current={i === index ? 'true' : undefined}
                onClick={() => {
                  resumeStep.current = 0;
                  start(i);
                }}
              >
                <span className="music-mini" style={cover(t)} aria-hidden="true">
                  {i === index && playing ? <span className="music-eq" /> : t.emoji}
                </span>
                <span className="music-row">
                  <strong>{t.title}</strong>
                  <span>{t.mood}</span>
                </span>
                <span className="music-len">{clock(trackLength(t))}</span>
              </button>
            </li>
          ))}
        </ol>

        {PICKS.length > 0 && (
          <>
            <h3>On repeat while coding</h3>
            <ul className="music-picks">
              {PICKS.map((pick) => (
                <li key={`${pick.artist}-${pick.title}`}>
                  <strong>{pick.title}</strong> · {pick.artist}
                  {pick.note && <span className="music-note"> {pick.note}</span>}
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
};

export default Music;
