// A tiny sequencer for the Music app. It plays the patterns in tracks.js with
// synthesised drums, bass, chords and melody, scheduling notes slightly ahead
// of time so playback stays steady even when the page is busy.

const LOOKAHEAD_S = 0.15;
const TICK_MS = 25;

const mtof = (note) => 440 * 2 ** ((note - 69) / 12);

// A small seeded random generator, so each track's melody is always the same.
const random = (seed) => {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
};

const hit = (pattern, step) => {
  const c = pattern?.[step % 16];
  if (c === 'x') return 1;
  if (c === 'o') return 0.45;
  return 0;
};

/**
 * The melody for a bar: which steps play, and which note. It repeats every
 * four bars, with a variation on every other phrase, so it sounds like a tune
 * rather than noise.
 */
const melodyFor = (track, bar) => {
  const { lead } = track;
  const phraseBar = bar % 4;
  const variation = Math.floor(bar / 4) % 2;
  const rand = random(lead.seed * 1000 + phraseBar * 10 + variation);
  const tones = track.chords[bar % track.chords.length];
  const notes = [];
  for (let step = 0; step < 16; step += 2) {
    if (rand() < lead.density) {
      const tone = tones[Math.floor(rand() * tones.length)];
      notes.push({ step, note: tone + lead.octave + (rand() < 0.25 ? 12 : 0) });
    }
  }
  return notes;
};

export const createPlayer = () => {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;

  const ctx = new Ctx();
  const master = ctx.createGain();
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 64;
  master.connect(analyser);
  analyser.connect(ctx.destination);

  // A shared echo for the melody.
  const echo = ctx.createDelay(1);
  const echoBack = ctx.createGain();
  echoBack.gain.value = 0.35;
  echo.connect(echoBack);
  echoBack.connect(echo);
  echo.connect(master);

  // White noise for drums and crackle, made once.
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;

  let track = null;
  let step = 0;
  let nextTime = 0;
  let timer = null;
  let crackle = null;
  let volume = 0.8;

  const envelope = (gain, time, level, attack, hold) => {
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(Math.max(level, 0.0002), time + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + attack + hold);
  };

  const tone = (time, freq, { wave = 'sine', level = 0.1, attack = 0.005, hold = 0.2, cutoff, send = 0 }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.value = freq;
    let out = osc;
    if (cutoff) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = cutoff;
      osc.connect(filter);
      out = filter;
    }
    out.connect(gain);
    gain.connect(master);
    if (send) {
      const wet = ctx.createGain();
      wet.gain.value = send;
      gain.connect(wet);
      wet.connect(echo);
    }
    envelope(gain, time, level, attack, hold);
    osc.start(time);
    osc.stop(time + attack + hold + 0.05);
  };

  const noiseHit = (time, { type, freq, level, hold }) => {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;
    const gain = ctx.createGain();
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    envelope(gain, time, level, 0.002, hold);
    src.start(time, Math.random() * 0.5);
    src.stop(time + hold + 0.05);
  };

  const kick = (time, level) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.setValueAtTime(130, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.14);
    osc.connect(gain);
    gain.connect(master);
    envelope(gain, time, 0.55 * level, 0.003, 0.3);
    osc.start(time);
    osc.stop(time + 0.4);
  };

  const snare = (time, level) => {
    noiseHit(time, { type: 'bandpass', freq: 1800, level: 0.22 * level, hold: 0.16 });
    tone(time, 190, { wave: 'triangle', level: 0.12 * level, hold: 0.08 });
  };

  const hat = (time, level) => noiseHit(time, { type: 'highpass', freq: 7500, level: 0.07 * level, hold: 0.035 });

  const scheduleStep = (s, time) => {
    const bar = Math.floor(s / 16);
    const inBar = s % 16;
    const sixteenth = 60 / track.bpm / 4;
    const chordNotes = track.chords[bar % track.chords.length];
    const intro = bar < 2;
    const outro = bar >= track.bars - 2;

    // Drums come in after the intro and drop out for the last bars.
    if (!intro && !outro) {
      const k = hit(track.drums.kick, inBar);
      const sn = hit(track.drums.snare, inBar);
      if (k) kick(time, k);
      if (sn) snare(time, sn);
    }
    const h = hit(track.drums.hat, inBar);
    if (h && !outro) hat(time, h);

    // Chords: one long note per bar.
    if (track.pad && inBar === 0) {
      chordNotes.forEach((note) =>
        tone(time, mtof(note), {
          wave: track.pad.wave,
          level: track.pad.level,
          attack: 0.12,
          hold: sixteenth * 16 - 0.1,
          cutoff: track.pad.cutoff,
        }),
      );
    }

    // Bass on the chord's root.
    const b = !intro && hit(track.bass.pattern, inBar);
    if (b) {
      tone(time, mtof(chordNotes[0] + track.bass.octave + 12), {
        wave: track.bass.wave,
        level: (track.bass.level ?? 0.16) * b,
        hold: sixteenth * 1.6,
        cutoff: track.bass.cutoff ?? 900,
      });
    }

    // Arpeggio up the chord on every sixteenth.
    if (track.arp && !outro) {
      const note = chordNotes[inBar % chordNotes.length] + track.arp.octave;
      tone(time, mtof(note), { wave: track.arp.wave, level: track.arp.level, hold: sixteenth * 0.8 });
    }

    // The tune, from bar 4 until the outro.
    if (bar >= 4 && !outro) {
      const { lead } = track;
      melodyFor(track, bar)
        .filter((n) => n.step === inBar)
        .forEach((n) =>
          tone(time, mtof(n.note), {
            wave: lead.wave,
            level: lead.level,
            attack: 0.01,
            hold: sixteenth * lead.length * 2,
            cutoff: lead.cutoff,
            send: lead.echo,
          }),
        );
    }
  };

  const tick = () => {
    const total = track.bars * 16;
    while (nextTime < ctx.currentTime + LOOKAHEAD_S && step < total) {
      const sixteenth = 60 / track.bpm / 4;
      const swing = step % 2 ? track.swing * sixteenth : 0;
      scheduleStep(step, nextTime + swing);
      nextTime += sixteenth;
      step += 1;
    }
  };

  const startCrackle = () => {
    if (!track.crackle) return;
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 3000;
    const gain = ctx.createGain();
    gain.gain.value = 0.012;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start();
    crackle = src;
  };

  const stopTimers = () => {
    clearInterval(timer);
    timer = null;
    crackle?.stop();
    crackle = null;
  };

  return {
    analyser,
    /** Play `next` from `fromStep` (a sixteenth). */
    play(next, fromStep = 0) {
      stopTimers();
      track = next;
      step = fromStep;
      if (ctx.state === 'suspended') ctx.resume();
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(volume, ctx.currentTime);
      nextTime = ctx.currentTime + 0.06;
      startCrackle();
      timer = setInterval(tick, TICK_MS);
      tick();
    },
    /** Stop scheduling; returns the step to resume from. */
    pause() {
      stopTimers();
      // Fade out the notes already queued, so pause is instant.
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.015);
      return step;
    },
    /** Seconds into the track that is sounding right now. */
    position() {
      if (!track) return 0;
      const sixteenth = 60 / track.bpm / 4;
      return Math.max(0, step * sixteenth - (nextTime - ctx.currentTime));
    },
    setVolume(v) {
      volume = v;
      if (timer) master.gain.setTargetAtTime(v, ctx.currentTime, 0.02);
    },
    close() {
      stopTimers();
      ctx.close();
    },
  };
};
