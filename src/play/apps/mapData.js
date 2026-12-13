import { cvData } from '../../data/cvData';
import { formatRange } from '../utils';

// A little, very unofficial map of central Scotland (plus a signpost to
// England). One character per tile:
//   ^ hills   ~ water   . grass   T trees   = road   H bridge
//   # town    h houses  letters: places (see PLACES)
const ROWS = [
  '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
  '^^^~~~~~^^^T^^^^^^^TT^^^^^^^^^^^',
  '^^~~~~~~~^^TT^^^^^^^^^^^^T^^^^~~',
  '^^^~~~~~^^.....TT..^^^^.....^~~~',
  '^^T^^^.......T.........TT...~~~~',
  '^T.....T...........T.......~~~~~',
  '~T...T....=====D...........~~~~~',
  '~~..........=......T.....~~~~~~~',
  '~~~.........=..........~~~~~~~~~',
  '~~~~~~~~~~~~H~H~~~~~~~~~~~~~~~~~',
  '~~~~~~~~~~~~H~H~~~~~~~~~~~~~~~~~',
  '~~hh#.....T.=.=.......#hh#~~~~~~',
  '~~#h#C#...=======###F####.~~~~~~',
  '~~~~~~~~~.=..T..U##h#K##^^..~~~~',
  '~~~##h##..=.....=.E###h###^..~~~',
  '~~..#..T..=....T=.......T....~~~',
  '~~..#..T..=.....=..T.........~~~',
  '~..h#I##..=.....=.....T...T..~~~',
  '~..####===......=..........T.~~~',
  '~.....T.....T...=....T.......~~~',
  '^..T......^^^^..=..^^^^...T..~~~',
  '^^^^..T.^^^^^^^.=.^^^^^^^...^^~~',
  '^^^^^^^^^^^^^^^^A^^^^^^^^^^^^^^^',
  '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
];

export const COLS = ROWS[0].length;
export const ROW_COUNT = ROWS.length;
export const tileAt = (x, y) => ROWS[y]?.[x] ?? '^';

const WALKABLE = new Set(['.', '=', 'H', '#']);
export const isWalkable = (x, y) => WALKABLE.has(tileAt(x, y));

export const START = { x: 14, y: 6 }; // the road outside home

const job = (company) => cvData.experience.find((j) => j.company === company);
const jobCard = (company, icon) => {
  const j = job(company);
  return {
    icon,
    title: j.company,
    subtitle: `${j.position} · ${formatRange(j.startDate, j.endDate)}`,
    text: [j.description],
    app: 'career',
  };
};
const degree = cvData.education[0];

// Each letter on the map. `counts` places count towards visiting them all.
export const PLACES = {
  D: {
    id: 'home',
    counts: true,
    icon: '🏡',
    title: 'Home',
    subtitle: cvData.about.location,
    text: ['Where every commute starts. Head south and over the bridge to Edinburgh.'],
  },
  U: {
    id: 'uni',
    counts: true,
    icon: '🎓',
    title: degree.institution,
    subtitle: `${degree.degree} ${degree.field} · ${formatRange(degree.startDate, degree.endDate)}`,
    text: [degree.description],
    app: 'school',
  },
  E: {
    id: 'early',
    counts: true,
    icon: '🪧',
    title: 'Where it all started',
    subtitle: '2009–2010',
    text: ['MP Locums', 'TomRauch.com'].map((c) => {
      const j = job(c);
      return `${j.position} at ${j.company} (${formatRange(j.startDate, j.endDate)}): ${j.description}`;
    }),
    app: 'career',
  },
  C: { id: 'credosoft', counts: true, ...jobCard('Credosoft', '🏢') },
  I: { id: 'ideagen', counts: true, ...jobCard('Ideagen PLC', '🏭') },
  F: { id: 'fanduel', counts: true, ...jobCard('FanDuel', '🏙️') },
  A: {
    id: 'agria',
    counts: true,
    ...jobCard('Agria Pet Insurance', '🪧'),
    title: `${job('Agria Pet Insurance').location.split(',')[0]}, England ↓`,
    text: [`A long way south: ${job('Agria Pet Insurance').company}. ${job('Agria Pet Insurance').description}`],
  },
  K: {
    id: 'castle',
    icon: '🏰',
    title: 'The castle',
    subtitle: 'Edinburgh',
    text: ['No jobs here, just a very good view and a lot of tourists.'],
  },
};

export const COUNTED_PLACES = Object.values(PLACES).filter((p) => p.counts);

/** What a tile looks like: { kind, emoji } */
export const tileLook = (x, y) => {
  const ch = tileAt(x, y);
  if (PLACES[ch]) return { kind: 'place', emoji: PLACES[ch].icon, place: ch };
  switch (ch) {
    case '^':
      return { kind: 'hill', emoji: (x * 7 + y * 3) % 4 === 0 ? '⛰️' : '' };
    case '~':
      return { kind: 'water', emoji: '' };
    case 'T':
      return { kind: 'tree', emoji: (x + y) % 3 === 0 ? '🌳' : '🌲' };
    case '=':
      return { kind: 'road', emoji: '' };
    case 'H':
      return { kind: 'bridge', emoji: '' };
    case '#':
      return { kind: 'town', emoji: '' };
    case 'h':
      return { kind: 'town', emoji: (x + y) % 2 ? '🏘️' : '🏠' };
    default:
      return { kind: 'grass', emoji: '' };
  }
};

/** Which part of the map you're in, for the label at the top. */
export const regionAt = ({ x, y }) => {
  if (y <= 4) return 'The Highlands';
  if (y <= 8) return 'Fife';
  if (y <= 10) return 'The Firth of Forth';
  if (y >= 20) return 'The Southern Uplands';
  if (x <= 9 && y <= 14) return 'Glasgow';
  if (x <= 9) return 'East Kilbride';
  if (x <= 15 && y <= 14) return 'The M8';
  if (x >= 15 && y <= 15) return 'Edinburgh';
  return 'Central Scotland';
};

// Where Nessie surfaces, now and then.
export const NESSIE = { x: 5, y: 2 };

export const SHEEP_START = [
  { x: 6, y: 5 },
  { x: 22, y: 7 },
  { x: 4, y: 19 },
  { x: 24, y: 18 },
];

const DIRS = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
];

/**
 * Shortest walk from `from` to a tile next to (or on) `goal`, avoiding
 * `blocked` tiles (e.g. sheep). Returns the tiles to step on, in order.
 */
export const findPath = (from, goal, blocked = () => false) => {
  const key = (p) => `${p.x},${p.y}`;
  const goalWalkable = isWalkable(goal.x, goal.y) && !blocked(goal.x, goal.y);
  const isGoal = (p) =>
    goalWalkable ? p.x === goal.x && p.y === goal.y : Math.abs(p.x - goal.x) + Math.abs(p.y - goal.y) === 1;
  if (isGoal(from)) return [];
  const previous = new Map([[key(from), null]]);
  const queue = [from];
  while (queue.length) {
    const current = queue.shift();
    for (const [dx, dy] of DIRS) {
      const next = { x: current.x + dx, y: current.y + dy };
      if (previous.has(key(next)) || !isWalkable(next.x, next.y) || blocked(next.x, next.y)) continue;
      previous.set(key(next), current);
      if (isGoal(next)) {
        const path = [next];
        let step = current;
        while (step && key(step) !== key(from)) {
          path.unshift(step);
          step = previous.get(key(step));
        }
        return path;
      }
      queue.push(next);
    }
  }
  return null;
};
