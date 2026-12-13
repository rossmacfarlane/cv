import { cvData } from '../../data/cvData';
import { formatRange } from '../utils';
import { MAP_HEIGHT, MAP_WIDTH, POINTS } from './mapShape';

const job = (company) => cvData.experience.find((j) => j.company === company);
const year = (date) => date.slice(0, 4);

const jobStop = (id, company, icon) => {
  const j = job(company);
  return {
    id,
    icon,
    year: year(j.startDate),
    title: j.company,
    town: j.location.split(',')[0],
    subtitle: `${j.position} · ${formatRange(j.startDate, j.endDate)}`,
    text: [j.description],
    app: 'career',
  };
};

const degree = cvData.education[0];
const early = ['MP Locums', 'TomRauch.com'].map(job);

// The route, in the order it happened. Each stop is a pin on the map.
export const STOPS = [
  {
    id: 'uni',
    icon: '🎓',
    year: year(degree.startDate),
    title: degree.institution,
    town: 'Edinburgh',
    subtitle: `${degree.degree} ${degree.field} · ${formatRange(degree.startDate, degree.endDate)}`,
    text: [
      degree.description,
      `The first paid work came while still studying: ${early
        .map((j) => `${j.position} at ${j.company} (${formatRange(j.startDate, j.endDate)})`)
        .join(', then ')}.`,
    ],
    app: 'school',
  },
  jobStop('credosoft', 'Credosoft', '🏢'),
  jobStop('agria', 'Agria Pet Insurance', '🐾'),
  jobStop('ideagen', 'Ideagen PLC', '🏭'),
  jobStop('fanduel', 'FanDuel', '🏙️'),
  {
    id: 'home',
    icon: '🏡',
    year: 'Now',
    title: 'Home',
    town: cvData.about.location.split(',')[0],
    subtitle: cvData.about.location,
    text: ['Just over the Forth from Edinburgh. Most of the work happens from here now, with the odd trip over the bridge.'],
  },
].map((stop) => ({ ...stop, point: POINTS[stop.id] }));

export const WHOLE_MAP = { x0: 0, y0: 0, x1: MAP_WIDTH, y1: MAP_HEIGHT };

/** The smallest box around some points, at least `min` units across. */
export const boxAround = (points, min = 0) => {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const grow = (lo, hi) => {
    const extra = Math.max(0, min - (hi - lo)) / 2;
    return [lo - extra, hi + extra];
  };
  const [x0, x1] = grow(Math.min(...xs), Math.max(...xs));
  const [y0, y1] = grow(Math.min(...ys), Math.max(...ys));
  return { x0, y0, x1, y1 };
};

/**
 * What to frame for a stop: close in on it, and keep the stop before in view
 * too when it's a long way off, so you can see the journey.
 */
export const stopBox = (index) => {
  const here = STOPS[index].point;
  const before = STOPS[index - 1]?.point;
  const far = before && Math.hypot(here[0] - before[0], here[1] - before[1]) > 100;
  return boxAround(far ? [here, before] : [here], 30);
};

/**
 * The route from one stop to the next, as a gentle curve. Every leg bends
 * the same way round, so a trip out and back takes two different lines.
 */
export const legPath = (index) => {
  const [ax, ay] = STOPS[index].point;
  const [bx, by] = STOPS[index + 1].point;
  const length = Math.hypot(bx - ax, by - ay);
  const bend = Math.min(0.25 * length, 45);
  const cx = (ax + bx) / 2 + (-(by - ay) / length) * bend;
  const cy = (ay + by) / 2 + ((bx - ax) / length) * bend;
  return `M${ax} ${ay}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${bx} ${by}`;
};

/**
 * Pins that would sit on top of each other on screen share one bubble. The
 * `keep` pin (the stop you're on) always stands on its own.
 */
export const clusterPins = (pins, toScreen, keep, gap = 40) => {
  const groups = [];
  for (const pin of pins) {
    if (pin === keep) continue;
    const [sx, sy] = toScreen(pin.point);
    const near = groups.find((g) => Math.hypot(g.sx - sx, g.sy - sy) < gap);
    if (near) {
      near.members.push(pin);
    } else {
      groups.push({ sx, sy, members: [pin] });
    }
  }
  if (keep) {
    const [sx, sy] = toScreen(keep.point);
    groups.push({ sx, sy, members: [keep] });
  }
  return groups;
};

export const LABELS = [
  { id: 'scotland', text: 'SCOTLAND', kind: 'country' },
  { id: 'england', text: 'ENGLAND', kind: 'country' },
  { id: 'wales', text: 'WALES', kind: 'country' },
  { id: 'ireland', text: 'IRELAND', kind: 'country' },
  { id: 'northSea', text: 'North Sea', kind: 'sea' },
].map((label) => ({ ...label, point: POINTS[label.id] }));

export const LOCH_NESS = { from: POINTS.nessieS, to: POINTS.nessieN, nessie: POINTS.nessie };
