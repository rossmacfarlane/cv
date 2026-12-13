import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { unlock } from '../../utils/achievements';
import { feedback } from '../feedback';
import { LAND, MAP_HEIGHT, MAP_WIDTH } from './mapShape';
import { LABELS, LOCH_NESS, STOPS, WHOLE_MAP, boxAround, clusterPins, legPath, stopBox } from './mapData';

const VISITED_KEY = 'play-map-visited';
const HUD_HEIGHT = 52; // the chips along the top
const TWEEN_MS = 700;

const loadVisited = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(VISITED_KEY));
    return Array.isArray(saved) ? saved.filter((id) => STOPS.some((s) => s.id === id)) : [];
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

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * The part of the map to show so `focus` sits in the open space between the
 * chips at the top and the card at the bottom. Returns an SVG viewBox.
 */
const frame = (focus, size, cardHeight, pad) => {
  const top = HUD_HEIGHT;
  const bottom = Math.max(top + 120, size.h - cardHeight);
  const scale = Math.max(
    (focus.x1 - focus.x0) / Math.max(40, size.w - 2 * pad),
    (focus.y1 - focus.y0) / Math.max(40, bottom - top - 2 * pad),
  );
  const w = size.w * scale;
  const h = size.h * scale;
  const open = (bottom - top) * scale; // map units visible between chips and card
  let x = (focus.x0 + focus.x1) / 2 - w / 2;
  let y = (focus.y0 + focus.y1) / 2 - ((top + bottom) / 2) * scale;
  x = w >= MAP_WIDTH ? (MAP_WIDTH - w) / 2 : clamp(x, 0, MAP_WIDTH - w);
  y = open >= MAP_HEIGHT ? (MAP_HEIGHT - open) / 2 - top * scale : clamp(y, -top * scale, MAP_HEIGHT - open - top * scale);
  return { x, y, w, h };
};

const MapApp = ({ openApp }) => {
  const [step, setStep] = useState(-1); // -1 is the intro
  const [focus, setFocus] = useState({ box: WHOLE_MAP, pad: 12 });
  const [visited, setVisited] = useState(loadVisited);
  const [size, setSize] = useState(null);
  const [cardHeight, setCardHeight] = useState(0);
  const [box, setBox] = useState(null);
  const [nessieUp, setNessieUp] = useState(false);
  const [bubble, setBubble] = useState(null);
  const appRef = useRef(null);
  const cardRef = useRef(null);
  const boxRef = useRef(null);

  // Measure the app and the card, so the map can frame things between them.
  useLayoutEffect(() => {
    const app = appRef.current;
    const card = cardRef.current;
    const observer = new ResizeObserver(() => {
      setSize({ w: app.clientWidth, h: app.clientHeight });
      setCardHeight(card.offsetHeight);
    });
    observer.observe(app);
    observer.observe(card);
    return () => observer.disconnect();
  }, []);

  const target = useMemo(
    () => (size ? frame(focus.box, size, cardHeight, focus.pad) : null),
    [focus, size, cardHeight],
  );

  // Glide the camera to the new view.
  useEffect(() => {
    if (!target) return undefined;
    const from = boxRef.current;
    const start = performance.now();
    const jump = !from || reducedMotion();
    let raf;
    const tick = (now) => {
      const t = jump ? 1 : Math.min(1, (now - start) / TWEEN_MS);
      const e = ease(t);
      const next = jump
        ? target
        : {
            x: from.x + (target.x - from.x) * e,
            y: from.y + (target.y - from.y) * e,
            w: from.w + (target.w - from.w) * e,
            h: from.h + (target.h - from.h) * e,
          };
      boxRef.current = next;
      setBox(next);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  const goTo = useCallback(
    (index) => {
      const i = clamp(index, 0, STOPS.length - 1);
      feedback('tap');
      setStep(i);
      setFocus({ box: stopBox(i), pad: 40 });
      const id = STOPS[i].id;
      if (!visited.includes(id)) {
        const next = [...visited, id];
        setVisited(next);
        saveVisited(next);
        if (STOPS.every((s) => next.includes(s.id))) unlock('explorer');
      }
    },
    [visited],
  );

  const showWhole = () => {
    feedback('tap');
    setFocus({ box: WHOLE_MAP, pad: 12 });
  };

  // Arrow keys step along the route.
  useEffect(() => {
    const onKey = (event) => {
      if (event.target.closest?.('input, textarea')) return;
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        goTo(step + 1);
      } else if (event.key === 'ArrowLeft' && step > 0) {
        event.preventDefault();
        goTo(step - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goTo, step]);

  // Nessie comes up for a look every so often.
  useEffect(() => {
    let timer;
    const surface = () => {
      setNessieUp(true);
      timer = setTimeout(dive, 4500);
    };
    const dive = () => {
      setNessieUp(false);
      timer = setTimeout(surface, 8000 + Math.random() * 6000);
    };
    timer = setTimeout(surface, 3000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!bubble) return undefined;
    const timer = setTimeout(() => setBubble(null), 2600);
    return () => clearTimeout(timer);
  }, [bubble]);

  const spotNessie = () => {
    feedback('message');
    unlock('nessie');
    setBubble('🦕 Nessie! Nobody is going to believe this.');
  };

  const scale = box && size ? box.w / size.w : 1;
  const toScreen = ([x, y]) => [(x - (box?.x ?? 0)) / scale, (y - (box?.y ?? 0)) / scale];
  const current = STOPS[step];
  const zoomedOut = scale > 0.6;
  const onScreen = (g) => size && g.sx > -40 && g.sx < size.w + 40 && g.sy > -40 && g.sy < size.h + 40;
  const groups = box ? clusterPins(STOPS, toScreen, zoomedOut ? null : current).filter(onScreen) : [];
  const [nessieX, nessieY] = toScreen(LOCH_NESS.nessie);

  return (
    <div className="map-app" ref={appRef}>
      {box && (
        <svg
          className="map-svg"
          viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <rect className="map-sea" x={-2000} y={-2000} width={MAP_WIDTH + 4000} height={MAP_HEIGHT + 4000} />
          <path className="map-land" d={LAND} vectorEffect="non-scaling-stroke" />
          <line
            className="map-loch"
            x1={LOCH_NESS.from[0]}
            y1={LOCH_NESS.from[1]}
            x2={LOCH_NESS.to[0]}
            y2={LOCH_NESS.to[1]}
            strokeWidth={Math.max(2.2, 3 * scale)}
          />
          {STOPS.slice(0, -1).map((stop, i) => (
            <path
              key={stop.id}
              className={`map-leg ${i < step ? 'travelled' : ''} ${i === step - 1 ? 'latest' : ''}`}
              d={legPath(i)}
              pathLength="1"
              strokeWidth={(i < step ? 3 : 2) * scale}
            />
          ))}
        </svg>
      )}

      {box && (
        <div className="map-overlay">
          {LABELS.map((label) => {
            const [x, y] = toScreen(label.point);
            return (
              <span
                key={label.id}
                className={`map-label ${label.kind} ${zoomedOut ? '' : 'hidden'}`}
                style={{ left: x, top: y }}
                aria-hidden="true"
              >
                {label.text}
              </span>
            );
          })}

          {groups.map((group) => {
            const single = group.members.length === 1;
            const pin = group.members[0];
            const active = group.members.includes(current);
            const seen = group.members.every((m) => visited.includes(m.id));
            // Labels hang to the right, unless they'd run off the edge.
            const labelWidth = single ? 50 + 7.5 * Math.max(pin.title.length, pin.town.length + 7) : 200;
            const side = (single && pin.labelSide) || (group.sx + labelWidth > size.w - 8 ? 'left' : 'right');
            if (single) {
              const index = STOPS.indexOf(pin);
              // Close in, only the stop you're on is named, so labels never pile up.
              const showLabel = !current || active || zoomedOut;
              return (
                <button
                  key={pin.id}
                  type="button"
                  className={`map-pin ${side} ${active ? 'active' : ''} ${seen ? 'seen' : ''}`}
                  style={{ left: group.sx, top: group.sy }}
                  onClick={() => goTo(index)}
                  aria-label={`${pin.title}, ${pin.town}, ${pin.year}`}
                  aria-current={active ? 'step' : undefined}
                >
                  <span className="map-pin-dot">{pin.icon}</span>
                  <span className={`map-pin-label ${showLabel ? '' : 'hidden'}`}>
                    <strong>{pin.title}</strong>
                    <span>
                      {pin.town} · {pin.year}
                    </span>
                  </span>
                </button>
              );
            }
            const towns = [...new Set(group.members.map((m) => m.town))];
            return (
              <button
                key={group.members.map((m) => m.id).join('-')}
                type="button"
                className={`map-pin cluster ${side} ${active ? 'active' : ''} ${seen ? 'seen' : ''}`}
                style={{ left: group.sx, top: group.sy }}
                onClick={() => {
                  feedback('tap');
                  setFocus({ box: boxAround(group.members.map((m) => m.point), 30), pad: 64 });
                }}
                aria-label={`${group.members.length} places around ${towns.join(' and ')}: zoom in`}
              >
                <span className="map-pin-dot">{group.members.length}</span>
                <span className="map-pin-label">
                  <strong>{towns.length > 2 ? 'Central Scotland' : towns.join(' & ')}</strong>
                  <span>{group.members.length} stops · tap to zoom</span>
                </span>
              </button>
            );
          })}

          {nessieUp && (
            <button
              type="button"
              className="map-nessie"
              style={{ left: nessieX, top: nessieY }}
              onClick={spotNessie}
              aria-label="Something in Loch Ness"
            >
              🦕
            </button>
          )}
        </div>
      )}

      <div className="map-hud">
        <span className="map-chip">{current ? `📍 ${current.town} · ${current.year}` : '🗺️ The route so far'}</span>
        <div className="map-hud-right">
          <span className="map-chip">
            {visited.length}/{STOPS.length} stops
          </span>
          <button type="button" className="map-chip map-zoom-out" onClick={showWhole} aria-label="Show the whole map">
            ⤢
          </button>
        </div>
      </div>

      {bubble && (
        <p className="map-bubble" role="status">
          {bubble}
        </p>
      )}

      <section className="map-card" ref={cardRef} aria-live="polite">
        {current ? (
          <>
            <div className="map-card-head">
              <span className="map-card-icon" aria-hidden="true">
                {current.icon}
              </span>
              <div>
                <span className="map-card-year">
                  {current.year} · {current.town}
                </span>
                <h2>{current.title}</h2>
                <p className="map-card-sub">{current.subtitle}</p>
              </div>
            </div>
            <div className="map-card-body">
              {current.text.map((t) => (
                <p key={t}>{t}</p>
              ))}
              {current.app && (
                <button type="button" className="map-card-link" onClick={() => openApp(current.app)}>
                  Open in {current.app === 'school' ? 'School' : 'Career'} →
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="map-card-intro">
            <h2>From uni to now, on a map</h2>
            <p>
              {STOPS.length} stops between {STOPS[0].year} and today. Follow the route, or tap any pin to jump straight
              there.
            </p>
          </div>
        )}

        <nav className="map-nav" aria-label="Route">
          {step < 0 ? (
            <button type="button" className="map-start" onClick={() => goTo(0)}>
              Start the journey →
            </button>
          ) : (
            <>
              <button type="button" className="map-step" onClick={() => goTo(step - 1)} disabled={step === 0} aria-label="Previous stop">
                ‹
              </button>
              <div className="map-dots">
                {STOPS.map((stop, i) => (
                  <button
                    key={stop.id}
                    type="button"
                    className={`map-dot ${i === step ? 'active' : ''} ${visited.includes(stop.id) ? 'seen' : ''}`}
                    onClick={() => goTo(i)}
                    aria-label={`${stop.year}: ${stop.title}`}
                    aria-current={i === step ? 'step' : undefined}
                  />
                ))}
              </div>
              {step < STOPS.length - 1 ? (
                <button type="button" className="map-step" onClick={() => goTo(step + 1)} aria-label="Next stop">
                  ›
                </button>
              ) : (
                <button type="button" className="map-step wide" onClick={showWhole}>
                  Whole route
                </button>
              )}
            </>
          )}
        </nav>
      </section>
    </div>
  );
};

export default MapApp;
