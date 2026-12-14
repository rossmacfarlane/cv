// Original tracks for the Music app, written as patterns rather than audio
// files: the engine plays them live with the Web Audio API.
//
// Notes are MIDI numbers (60 = middle C). Patterns are 16 steps per bar
// ('x' plays, 'o' plays softly, anything else rests). Each chord lasts one
// bar and the progression loops. `seed` picks the melody, so a track always
// plays the same tune.

const C = 60;
const chord = (root, ...intervals) => [root, ...intervals.map((i) => root + i)];
const min7 = (root) => chord(root, 3, 7, 10);
const maj7 = (root) => chord(root, 4, 7, 11);
const dom7 = (root) => chord(root, 4, 7, 10);
const minor = (root) => chord(root, 3, 7);
const major = (root) => chord(root, 4, 7);

export const TRACKS = [
  {
    id: 'merge-conflict',
    title: 'Merge Conflict',
    mood: 'Lo-fi · for deep focus',
    emoji: '☕',
    colors: ['#f59e0b', '#7c2d12'],
    bpm: 76,
    bars: 24,
    swing: 0.18,
    crackle: true,
    chords: [min7(C - 10), dom7(C - 5), maj7(C - 12), min7(C - 3)], // Dm7 G7 Cmaj7 Am7
    drums: {
      kick: 'x.........x.....',
      snare: '....x.......x...',
      hat: 'x.o.x.o.x.o.x.oo',
    },
    bass: { wave: 'sine', pattern: 'x.....x...x.....', octave: -24 },
    pad: { wave: 'triangle', cutoff: 1400, level: 0.07 },
    lead: { wave: 'sine', octave: 12, density: 0.35, length: 2, level: 0.09, seed: 11, echo: 0.3 },
  },
  {
    id: 'off-by-one',
    title: 'Off By One',
    mood: 'Chiptune · for fixing bugs',
    emoji: '👾',
    colors: ['#22d3ee', '#4338ca'],
    bpm: 138,
    bars: 32,
    swing: 0,
    chords: [minor(C - 3), major(C - 7), major(C), major(C - 5)], // Am F C G
    drums: {
      kick: 'x...x...x...x...',
      snare: '....x.......x..o',
      hat: '..x...x...x...x.',
    },
    bass: { wave: 'square', pattern: 'x.x.x.x.x.x.x.x.', octave: -24, level: 0.06 },
    arp: { wave: 'square', octave: 12, level: 0.035 },
    lead: { wave: 'square', octave: 24, density: 0.5, length: 1, level: 0.045, seed: 7, echo: 0.15 },
  },
  {
    id: 'green-build',
    title: 'Green Build',
    mood: 'Synthwave · for shipping',
    emoji: '🌆',
    colors: ['#ec4899', '#312e81'],
    bpm: 100,
    bars: 24,
    swing: 0,
    chords: [minor(C - 12), major(C - 4), major(C - 9), major(C - 2)], // Cm Ab Eb Bb
    drums: {
      kick: 'x.......x.......',
      snare: '....x.......x...',
      hat: 'x.x.x.x.x.x.x.x.',
    },
    bass: { wave: 'sawtooth', pattern: 'x.x.x.x.x.x.x.x.', octave: -24, level: 0.07, cutoff: 600 },
    pad: { wave: 'sawtooth', cutoff: 900, level: 0.05 },
    lead: { wave: 'sawtooth', octave: 12, density: 0.3, length: 3, level: 0.05, seed: 23, echo: 0.35, cutoff: 2200 },
  },
  {
    id: 'standup-in-five',
    title: 'Standup in Five',
    mood: 'Upbeat · for Monday mornings',
    emoji: '🌤️',
    colors: ['#a3e635', '#0f766e'],
    bpm: 118,
    bars: 24,
    swing: 0.08,
    chords: [major(C - 7), minor(C - 10), major(C - 2), major(C)], // F Dm Bb C
    drums: {
      kick: 'x.....x...x.....',
      snare: '....x.......x...',
      hat: 'xoxoxoxoxoxoxoxo',
    },
    bass: { wave: 'triangle', pattern: 'x..x..x.x..x..x.', octave: -24, level: 0.1 },
    pad: { wave: 'triangle', cutoff: 2200, level: 0.045 },
    lead: { wave: 'triangle', octave: 12, density: 0.45, length: 1, level: 0.1, seed: 5, echo: 0.2 },
  },
];

/** How long a track lasts, in seconds. */
export const trackLength = (track) => (track.bars * 4 * 60) / track.bpm;
