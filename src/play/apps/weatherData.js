// The (entirely honest) forecast for the Weather app and the `weather`
// terminal command. Temperatures follow the real monthly averages for Fife;
// the rain is also realistic.

import { cvData } from '../../data/cvData';

export const PLACE = cvData.about.location.split(',')[0];

// Average daytime highs in Fife, January to December.
const MONTHLY_HIGHS = [6, 7, 9, 11, 14, 17, 19, 18, 16, 13, 9, 7];

// Rough sunset times in Dunfermline, January to December.
const SUNSETS = ['16:00', '17:00', '18:10', '20:10', '21:10', '22:00', '21:50', '20:50', '19:30', '18:15', '16:15', '15:40'];

export const CONDITIONS = [
  { name: 'Drizzle', icon: '🌧️' },
  { name: 'Dreich', icon: '☁️', note: 'Scots for grey, damp and miserable.' },
  { name: 'Smirr', icon: '🌧️', note: 'Scots for rain so fine it falls sideways.' },
  { name: 'Light drizzle', icon: '🌧️' },
  { name: 'Horizontal drizzle', icon: '💨' },
  { name: 'Haar', icon: '🌫️', note: 'A cold sea fog off the Forth.' },
];

export const SUN = { name: 'Sunny spell', icon: '☀️', note: 'Expected to last about four minutes. Do not blink.' };

// A small seeded random number generator, so a forecast doesn't change
// every time the app re-renders.
const random = (seed) => {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
};

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/**
 * The forecast from `now`. `seed` reshuffles it (refreshing); `sunny`
 * slips one sunny day into the week.
 */
export const forecast = (now, seed = 0, sunny = false) => {
  const month = now.getMonth();
  const high = MONTHLY_HIGHS[month];
  const rand = random(now.getFullYear() * 400 + month * 32 + now.getDate() + seed * 7919);
  const pick = () => CONDITIONS[Math.floor(rand() * CONDITIONS.length)];

  const hour = now.getHours();
  const tempAt = (h) => Math.round(high - 4 + 4 * Math.sin(((h - 9) / 24) * 2 * Math.PI) + (rand() - 0.5) * 1.5);

  const hourly = Array.from({ length: 12 }, (_, i) => {
    const h = (hour + i) % 24;
    return { label: i === 0 ? 'Now' : String(h).padStart(2, '0'), temp: tempAt(h), ...pick() };
  });

  const days = Array.from({ length: 7 }, (_, i) => {
    const lo = Math.round(high - 6 + (rand() - 0.5) * 3);
    const hi = Math.round(high + (rand() - 0.5) * 3);
    const sun = sunny && i === 3;
    return {
      label: i === 0 ? 'Today' : DAY_NAMES[(now.getDay() + i) % 7],
      lo,
      hi: sun ? hi + 2 : hi,
      ...(sun ? SUN : pick()),
    };
  });

  const current = { ...hourly[0], ...CONDITIONS[(now.getDate() + seed) % CONDITIONS.length], temp: hourly[0].temp };

  return {
    current,
    feelsLike: current.temp - 4,
    high: Math.max(...hourly.map((h) => h.temp)),
    low: Math.min(...hourly.map((h) => h.temp)),
    hourly,
    days,
    sunset: SUNSETS[month],
    summer: month >= 4 && month <= 7,
  };
};
