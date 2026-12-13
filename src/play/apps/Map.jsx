import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { unlock } from '../../utils/achievements';
import { feedback } from '../feedback';
import {
  COLS,
  COUNTED_PLACES,
  NESSIE,
  PLACES,
  ROW_COUNT,
  SHEEP_START,
  START,
  findPath,
  isWalkable,
  regionAt,
  tileAt,
  tileLook,
} from './mapData';

const TILE = 40;
const STEP_MS = 130;
const VISITED_KEY = 'play-map-visited';

const KEY_DIRS = {
  ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
  w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
};

const loadVisited = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(VISITED_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

const saveVisited = (ids) => {
  try {
    localStorage.setItem(VISITED_KEY, JSON.stringify(ids));
  } catch {
    // Not remembered; the map still works.
  }
};

// Drawn once: the map doesn't change, only the people (and sheep) on it.
const TILES = Array.from({ length: ROW_COUNT * COLS }, (_, i) => {
  const x = i % COLS;
  const y = Math.floor(i / COLS);
  return { x, y, ...tileLook(x, y) };
});

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const occupied = (list, x, y) => list.some((s) => s.x === x && s.y === y);

const MapApp = ({ openApp }) => {
  const [pos, setPos] = useState(START);
  const [facingLeft, setFacingLeft] = useState(false);
  const [card, setCard] = useState(null);
  const [bubble, setBubble] = useState(null);
  const [visited, setVisited] = useState(loadVisited);
  const [sheep, setSheep] = useState(SHEEP_START);
  const [nessieUp, setNessieUp] = useState(false);
  const [walk, setWalk] = useState(null); // { path, then }
  const [moved, setMoved] = useState(false);
  const [view, setView] = useState({ w: 360, h: 560 });
  const viewportRef = useRef(null);
  const posRef = useRef(START);
  const sheepRef = useRef(SHEEP_START);
  const nessieRef = useRef(false);
  const lastStep = useRef(0);

  // Keep the camera sized to the screen.
  useLayoutEffect(() => {
    const el = viewportRef.current;
    if (!el) return undefined;
    const measure = () => setView({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const say = useCallback((x, y, text) => setBubble({ x, y, text, key: performance.now() }), []);

  const openPlace = useCallback(
    (letter) => {
      const place = PLACES[letter];
      setCard(place);
      feedback('open');
      if (!place.counts || visited.includes(place.id)) return;
      const now = [...visited, place.id];
      setVisited(now);
      saveVisited(now);
      if (now.length >= COUNTED_PLACES.length) unlock('explorer');
    },
    [visited],
  );

  const spotNessie = useCallback(() => {
    say(NESSIE.x, NESSIE.y, 'Nessie! Nobody will believe you.');
    unlock('nessie');
  }, [say]);

  /** Bump into whatever is at (x, y): a place, a sheep, Nessie, or nothing. */
  const bump = useCallback(
    (x, y) => {
      const ch = tileAt(x, y);
      if (PLACES[ch]) openPlace(ch);
      else if (occupied(sheepRef.current, x, y)) {
        say(x, y, 'Baa.');
        feedback('tap');
      } else if (nessieRef.current && x === NESSIE.x && y === NESSIE.y) spotNessie();
    },
    [openPlace, say, spotNessie],
  );

  /** One step. Returns false if something was in the way. */
  const step = useCallback(
    (next) => {
      const from = posRef.current;
      if (next.x !== from.x) setFacingLeft(next.x < from.x);
      if (!isWalkable(next.x, next.y) || occupied(sheepRef.current, next.x, next.y)) {
        bump(next.x, next.y);
        return false;
      }
      posRef.current = next;
      setPos(next);
      setCard(null);
      setMoved(true);
      return true;
    },
    [bump],
  );

  // The walking timer below always calls the latest step and bump.
  const latest = useRef({ step, bump });
  useLayoutEffect(() => {
    latest.current = { step, bump };
  });

  // Walking along a tapped route, one tile at a time.
  useEffect(() => {
    if (!walk) return undefined;
    let i = 0;
    const id = setInterval(() => {
      if (i < walk.path.length) {
        if (!latest.current.step(walk.path[i])) {
          setWalk(null);
          return;
        }
        i += 1;
        return;
      }
      clearInterval(id);
      if (walk.then) latest.current.bump(walk.then.x, walk.then.y);
      setWalk(null);
    }, STEP_MS);
    return () => clearInterval(id);
  }, [walk]);

  // Arrow keys / WASD. Holding a key keeps walking.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && card) {
        e.stopPropagation();
        setCard(null);
        return;
      }
      const dir = KEY_DIRS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
      if (!dir || e.metaKey || e.ctrlKey || e.altKey) return;
      e.preventDefault();
      const now = performance.now();
      if (now - lastStep.current < STEP_MS - 20) return;
      lastStep.current = now;
      setWalk(null);
      const { x, y } = posRef.current;
      step({ x: x + dir[0], y: y + dir[1] });
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [card, step]);

  // Sheep wander about on the grass.
  useEffect(() => {
    const id = setInterval(() => {
      const next = sheepRef.current.map((s) => {
        if (Math.random() < 0.5) return s;
        const [dx, dy] = Object.values(KEY_DIRS)[Math.floor(Math.random() * 4)];
        const to = { x: s.x + dx, y: s.y + dy };
        const free =
          tileAt(to.x, to.y) === '.' &&
          !(to.x === posRef.current.x && to.y === posRef.current.y) &&
          !occupied(sheepRef.current, to.x, to.y);
        return free ? to : s;
      });
      sheepRef.current = next;
      setSheep(next);
    }, 1400);
    return () => clearInterval(id);
  }, []);

  // Nessie surfaces for a few seconds every so often.
  useEffect(() => {
    let timer;
    const cycle = (up) => {
      nessieRef.current = up;
      setNessieUp(up);
      timer = setTimeout(() => cycle(!up), up ? 4000 : 9000 + Math.random() * 6000);
    };
    timer = setTimeout(() => cycle(true), 5000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!bubble) return undefined;
    const id = setTimeout(() => setBubble(null), 1800);
    return () => clearTimeout(id);
  }, [bubble]);

  // Tap or click a tile to walk there (or to whatever is on it).
  const onMapClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) / TILE);
    const y = Math.floor((e.clientY - rect.top) / TILE);
    if (x < 0 || y < 0 || x >= COLS || y >= ROW_COUNT) return;
    if (nessieUp && x === NESSIE.x && y === NESSIE.y) {
      spotNessie();
      return;
    }
    const target = { x, y };
    const sheepHere = occupied(sheepRef.current, x, y);
    const solid = !isWalkable(x, y) || sheepHere;
    const interesting = PLACES[tileAt(x, y)] || sheepHere;
    if (solid && !interesting) return;
    const path = findPath(posRef.current, target, (bx, by) => occupied(sheepRef.current, bx, by) && !(bx === x && by === y));
    if (!path) return;
    setWalk({ path, then: solid ? target : null });
  };

  const dpad = (dx, dy) => {
    setWalk(null);
    const { x, y } = posRef.current;
    step({ x: x + dx, y: y + dy });
  };

  // Camera: keep the walker in the middle, without showing past the edges.
  const camX = clamp(pos.x * TILE + TILE / 2 - view.w / 2, 0, Math.max(0, COLS * TILE - view.w));
  const camY = clamp(pos.y * TILE + TILE / 2 - view.h / 2, 0, Math.max(0, ROW_COUNT * TILE - view.h));
  const at = (p) => ({ transform: `translate(${p.x * TILE}px, ${p.y * TILE}px)` });

  return (
    <div className="map-app">
      <div className="map-viewport" ref={viewportRef}>
        <div
          className="map-world"
          style={{ width: COLS * TILE, height: ROW_COUNT * TILE, transform: `translate(${-camX}px, ${-camY}px)` }}
          onClick={onMapClick}
        >
          {TILES.map((t) => (
            <span
              key={`${t.x},${t.y}`}
              className={`map-tile ${t.kind} ${t.place && visited.includes(PLACES[t.place].id) ? 'visited' : ''}`}
              aria-hidden="true"
            >
              {t.emoji}
            </span>
          ))}
          {sheep.map((s, i) => (
            <span key={i} className="map-sprite sheep" style={at(s)} aria-hidden="true">
              🐑
            </span>
          ))}
          <span className={`map-sprite nessie ${nessieUp ? 'up' : ''}`} style={at(NESSIE)} aria-hidden="true">
            🦕
          </span>
          <span className={`map-sprite walker ${facingLeft ? 'left' : ''}`} style={at(pos)} aria-label="You">
            <span>🧑‍💻</span>
          </span>
          {bubble && (
            <span key={bubble.key} className="map-bubble" style={at(bubble)} role="status">
              {bubble.text}
            </span>
          )}
        </div>
      </div>

      <div className="map-hud">
        <span className="map-chip">📍 {regionAt(pos)}</span>
        <span className="map-chip">
          {visited.length}/{COUNTED_PLACES.length} places
        </span>
      </div>

      {!moved && !card && (
        <p className="map-hint">
          Walk with the arrow keys or WASD, or tap where to go. Bump into a building to look inside.
        </p>
      )}

      <div className="map-dpad" aria-label="Walk">
        <button type="button" className="up" onClick={() => dpad(0, -1)} aria-label="Walk up">▲</button>
        <button type="button" className="left" onClick={() => dpad(-1, 0)} aria-label="Walk left">◀</button>
        <button type="button" className="right" onClick={() => dpad(1, 0)} aria-label="Walk right">▶</button>
        <button type="button" className="down" onClick={() => dpad(0, 1)} aria-label="Walk down">▼</button>
      </div>

      {card && (
        <div className="map-card" role="dialog" aria-label={card.title}>
          <button type="button" className="map-card-close" onClick={() => setCard(null)} aria-label="Close">
            ✕
          </button>
          <div className="map-card-head">
            <span className="map-card-icon" aria-hidden="true">
              {card.icon}
            </span>
            <span>
              <strong>{card.title}</strong>
              <span className="muted">{card.subtitle}</span>
            </span>
          </div>
          {card.text.map((t) => (
            <p key={t}>{t}</p>
          ))}
          {card.app && (
            <button type="button" className="map-card-action" onClick={() => openApp(card.app)}>
              Open in {card.app === 'school' ? 'School' : 'Career'} →
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default MapApp;
