import { useEffect, useState } from 'react';

// Optional sounds and haptics for the phone. Both are off until the visitor
// turns them on in Settings (or with `sound on` / `haptics on` in the Terminal).
// Sounds are made with the Web Audio API, so there are no files to download.

const KEY = 'play-feedback';
const EVENT = 'play-feedback-change';
export const MAX_VOLUME = 10;
const DEFAULTS = { sounds: false, haptics: false, volume: 6 };
const clampVolume = (v) => (Number.isFinite(v) ? Math.min(MAX_VOLUME, Math.max(0, Math.round(v))) : DEFAULTS.volume);
const gainFor = (volume) => 0.3 * (volume / MAX_VOLUME);

/** Websites can only vibrate on some phones (Android, not iPhone). */
export const canVibrate = () => typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';

const load = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return { sounds: saved?.sounds === true, haptics: saved?.haptics === true, volume: clampVolume(saved?.volume) };
  } catch {
    return { ...DEFAULTS };
  }
};

let settings = load();

export const loadFeedback = () => settings;

/** setFeedback({ sounds: true }) */
export const setFeedback = (patch) => {
  settings = { ...settings, ...patch, volume: clampVolume(patch.volume ?? settings.volume) };
  if (master) master.gain.value = gainFor(settings.volume);
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    // Not remembered, but still works for this visit.
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: settings }));
};

export const useFeedback = () => {
  const [value, setValue] = useState(loadFeedback);
  useEffect(() => {
    const onChange = (e) => setValue(e.detail);
    window.addEventListener(EVENT, onChange);
    return () => window.removeEventListener(EVENT, onChange);
  }, []);
  return value;
};

// --- Sounds -----------------------------------------------------------------

let audio = null;
let master = null;

const context = () => {
  if (!audio) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    audio = new Ctx();
    master = audio.createGain();
    master.gain.value = gainFor(settings.volume);
    master.connect(audio.destination);
  }
  if (audio.state === 'suspended') audio.resume().catch(() => {});
  return audio;
};

// One note: a pitch (or a slide between two), shaped so it doesn't click.
const tone = (ctx, { from, to = from, start = 0, length = 0.08, type = 'sine', volume = 1 }) => {
  const t = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, t + length);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(gain).connect(master);
  osc.start(t);
  osc.stop(t + length + 0.02);
};

// A burst of filtered noise, for key clicks and swooshes.
const noise = (ctx, { length = 0.03, from = 4000, to = from, volume = 0.5, q = 1 }) => {
  const t = ctx.currentTime;
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = q;
  filter.frequency.setValueAtTime(from, t);
  if (to !== from) filter.frequency.exponentialRampToValueAtTime(to, t + length);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  src.connect(filter).connect(gain).connect(master);
  src.start(t);
};

// Each sound, with its vibration pattern (milliseconds).
const SOUNDS = {
  tap: { haptic: 8, play: (c) => tone(c, { from: 1400, length: 0.03, volume: 0.35 }) },
  key: { haptic: 0, play: (c) => noise(c, { length: 0.025, from: 3500, volume: 0.35, q: 2 }) },
  enter: { haptic: 10, play: (c) => noise(c, { length: 0.05, from: 1800, volume: 0.5, q: 2 }) },
  unlock: {
    haptic: 15,
    play: (c) => {
      tone(c, { from: 660, length: 0.05, volume: 0.5 });
      tone(c, { from: 990, start: 0.06, length: 0.08, volume: 0.5 });
    },
  },
  open: { haptic: 10, play: (c) => tone(c, { from: 420, to: 840, length: 0.07, volume: 0.45 }) },
  close: { haptic: 10, play: (c) => tone(c, { from: 760, to: 380, length: 0.07, volume: 0.45 }) },
  send: { haptic: 12, play: (c) => noise(c, { length: 0.18, from: 600, to: 4000, volume: 0.6, q: 0.8 }) },
  message: {
    haptic: [12],
    play: (c) => {
      tone(c, { from: 880, length: 0.09, volume: 0.45 });
      tone(c, { from: 1320, start: 0.09, length: 0.16, volume: 0.45 });
    },
  },
  achievement: {
    haptic: [30, 60, 30, 60, 80],
    play: (c) =>
      [523, 659, 784, 1047].forEach((f, i) =>
        tone(c, { from: f, start: i * 0.09, length: i === 3 ? 0.4 : 0.12, type: 'triangle', volume: 0.6 }),
      ),
  },
  lock: { haptic: 12, play: (c) => tone(c, { from: 320, to: 180, length: 0.06, type: 'square', volume: 0.25 }) },
  alarm: {
    haptic: [200, 100, 200, 100, 200],
    play: (c) => [0, 0.25, 0.5].forEach((start) => tone(c, { from: 960, start, length: 0.18, type: 'square', volume: 0.25 })),
  },
  ring: {
    haptic: [400, 200, 400],
    play: (c) =>
      [0, 0.45].forEach((start) => {
        for (let i = 0; i < 8; i += 1) {
          tone(c, { from: i % 2 ? 1180 : 940, start: start + i * 0.045, length: 0.045, volume: 0.3 });
        }
      }),
  },
  eat: { haptic: 15, play: (c) => tone(c, { from: 660, to: 990, length: 0.06, type: 'square', volume: 0.25 }) },
  crash: {
    haptic: [80, 40, 120],
    play: (c) => tone(c, { from: 220, to: 55, length: 0.35, type: 'sawtooth', volume: 0.35 }),
  },
};

let lastPlayed = 0;

/**
 * Play a sound and/or vibration, if the visitor turned them on.
 * `tap` is the default for any button, so it's skipped when a more
 * specific sound has just played for the same click.
 */
export const feedback = (name) => {
  const sound = SOUNDS[name];
  if (!sound || (!settings.sounds && !settings.haptics)) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  const now = performance.now();
  if (name === 'tap' && now - lastPlayed < 120) return;
  lastPlayed = now;

  if (settings.sounds) {
    const ctx = context();
    if (ctx) sound.play(ctx);
  }
  if (settings.haptics && sound.haptic && canVibrate()) {
    try {
      navigator.vibrate(sound.haptic);
    } catch {
      // Some browsers throw if vibration isn't allowed yet.
    }
  }
};
