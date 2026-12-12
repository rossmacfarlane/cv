import { useEffect, useState } from 'react';

// Phone wallpapers: plain CSS backgrounds, so there's nothing to download.
// `secret` ones only appear once the matching achievement is unlocked.

const svg = (markup) => `url("data:image/svg+xml,${encodeURIComponent(markup)}") center / cover no-repeat`;

// Rolling hills at dusk, with a nod to home.
const HIGHLANDS = svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice">
<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e1b4b"/><stop offset=".45" stop-color="#7c3aed"/><stop offset=".7" stop-color="#f472b6"/><stop offset=".85" stop-color="#fdba74"/></linearGradient></defs>
<rect width="390" height="844" fill="url(#s)"/>
<circle cx="270" cy="535" r="46" fill="#fde68a"/>
<path d="M0 560 C70 500 130 520 190 560 S300 520 390 545 V844 H0Z" fill="#5b21b6"/>
<path d="M0 640 C60 590 150 600 210 640 S330 600 390 630 V844 H0Z" fill="#312e81"/>
<path d="M0 720 C90 680 170 700 250 730 S350 700 390 710 V844 H0Z" fill="#1e1b4b"/>
<path d="M0 790 C120 760 260 770 390 785 V844 H0Z" fill="#0f0d2e"/>
</svg>`);

// Scattered stars over a dark sky.
const STARS = [
  [12, 8], [28, 18], [47, 6], [66, 14], [84, 9], [92, 26], [8, 32], [38, 30], [58, 38], [76, 34],
  [18, 48], [52, 52], [88, 46], [30, 62], [70, 60], [10, 74], [44, 70], [82, 72], [24, 86], [62, 84], [94, 90],
]
  .map(([x, y], i) => `radial-gradient(${i % 3 ? 1 : 1.5}px ${i % 3 ? 1 : 1.5}px at ${x}% ${y}%, #fff 98%, transparent)`)
  .join(', ');

export const WALLPAPERS = [
  {
    id: 'aurora',
    name: 'Aurora',
    background:
      'radial-gradient(circle at 15% 10%, #6d28d9 0%, transparent 50%), radial-gradient(circle at 90% 35%, #db2777 0%, transparent 45%), radial-gradient(circle at 30% 95%, #0ea5e9 0%, transparent 50%), #1e1b4b',
  },
  { id: 'highlands', name: 'Highlands', background: HIGHLANDS },
  {
    id: 'sunset',
    name: 'Sunset',
    background:
      'radial-gradient(circle at 50% 75%, #fbbf24 0%, transparent 35%), radial-gradient(circle at 20% 30%, #f43f5e 0%, transparent 55%), radial-gradient(circle at 85% 20%, #a21caf 0%, transparent 50%), #4c0519',
  },
  {
    id: 'ocean',
    name: 'Ocean',
    background:
      'radial-gradient(circle at 80% 15%, #22d3ee 0%, transparent 45%), radial-gradient(circle at 10% 70%, #2563eb 0%, transparent 50%), radial-gradient(circle at 70% 95%, #14b8a6 0%, transparent 45%), #082f49',
  },
  {
    id: 'forest',
    name: 'Forest',
    background:
      'radial-gradient(circle at 25% 15%, #84cc16 0%, transparent 40%), radial-gradient(circle at 85% 55%, #059669 0%, transparent 50%), radial-gradient(circle at 20% 95%, #0f766e 0%, transparent 45%), #052e16',
  },
  { id: 'night', name: 'Night sky', background: `${STARS}, radial-gradient(ellipse at 50% 120%, #312e81 0%, transparent 60%), #05050f` },
  {
    id: 'peach',
    name: 'Peach',
    background:
      'radial-gradient(circle at 80% 10%, #fb923c 0%, transparent 45%), radial-gradient(circle at 15% 55%, #e11d48 0%, transparent 50%), radial-gradient(circle at 75% 90%, #f59e0b 0%, transparent 45%), #7c2d12',
  },
  { id: 'graphite', name: 'Graphite', background: 'linear-gradient(160deg, #3f3f46 0%, #18181b 55%, #09090b 100%)' },
  {
    id: 'matrix',
    name: 'Matrix',
    secret: 'konami',
    background:
      'repeating-linear-gradient(90deg, rgba(0, 255, 65, 0.09) 0 2px, transparent 2px 15px), radial-gradient(ellipse at 50% 30%, #064e1a 0%, #000 70%)',
  },
];

export const DEFAULT_WALLPAPER = WALLPAPERS[0].id;
const KEY = 'play-wallpaper';
const EVENT = 'play-wallpaper-change';

export const findWallpaper = (id) => WALLPAPERS.find((w) => w.id === id) ?? WALLPAPERS[0];

export const loadWallpaper = () => {
  try {
    return findWallpaper(localStorage.getItem(KEY)).id;
  } catch {
    return DEFAULT_WALLPAPER;
  }
};

/** Set (and remember) the wallpaper. Everything using `useWallpaper` updates. */
export const setWallpaper = (id) => {
  const wallpaper = findWallpaper(id);
  try {
    localStorage.setItem(KEY, wallpaper.id);
  } catch {
    // Not remembered, but still changes for this visit.
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: wallpaper.id }));
  return wallpaper;
};

export const useWallpaper = () => {
  const [id, setId] = useState(loadWallpaper);
  useEffect(() => {
    const onChange = (e) => setId(e.detail);
    window.addEventListener(EVENT, onChange);
    return () => window.removeEventListener(EVENT, onChange);
  }, []);
  return findWallpaper(id);
};
