import { useEffect, useState } from 'react';

// Secrets to find across both versions of the site.
// `hint` is shown while an achievement is still locked.
export const ACHIEVEMENTS = [
  { id: 'play', icon: '🎮', title: 'Playtime', description: 'Found Play mode', hint: 'There’s a fun version of this CV somewhere…' },
  { id: 'tourist', icon: '🧭', title: 'Tourist', description: 'Opened every app on the phone', hint: 'Have a good look around the phone' },
  { id: 'chatty', icon: '💬', title: 'Chatterbox', description: 'Asked every question in Messages', hint: 'Ross is happy to chat' },
  { id: 'hacker', icon: '⌨️', title: "I'm in", description: 'Ran your first terminal command', hint: 'Every developer loves a terminal' },
  { id: 'help', icon: '📖', title: 'Read the manual', description: 'Asked the terminal for help', hint: 'When stuck, ask for help' },
  { id: 'sudo', icon: '🚨', title: 'Nice try', description: 'Tried to use sudo', hint: 'Try to take control' },
  { id: 'hire', icon: '🤝', title: 'Good decision', description: 'Ran sudo hire ross', hint: 'sudo can be used for good' },
  { id: 'themes', icon: '🎨', title: 'Fashionista', description: 'Tried 5 terminal themes', hint: 'Make the terminal look nice' },
  { id: 'coffee', icon: '☕', title: 'Caffeinated', description: 'Made a coffee in the terminal', hint: 'Developers run on…' },
  { id: 'konami', icon: '🐇', title: 'Follow the white rabbit', description: 'Entered the Konami code', hint: 'An old cheat code still works here. On a phone? Think Android developer options' },
  { id: 'pdf', icon: '🖨️', title: 'Old school', description: 'Downloaded or printed the CV', hint: 'Some people still like paper' },
  { id: 'night-owl', icon: '🦉', title: 'Night owl', description: 'Visited between midnight and 5am', hint: 'Come back late at night' },
  { id: 'barrel-roll', icon: '🌀', title: 'Do a barrel roll!', description: 'Spun the page', hint: 'Type what a famous fox pilot would say' },
  { id: 'gravity', icon: '🍎', title: 'Newton was right', description: 'Turned on gravity mode', hint: 'What goes up must come down. Try typing it' },
  { id: 'retro', icon: '👾', title: 'Insert coin', description: 'Played the CV in 8-bit', hint: 'How many bits did old consoles have? Type it' },
  { id: 'decorator', icon: '🖼️', title: 'Interior designer', description: 'Tried 5 wallpapers', hint: 'Make the phone your own' },
  { id: 'snake', icon: '🐍', title: 'Snake charmer', description: 'Scored 10 in Snake', hint: 'Some terminals hide a game' },
  { id: 'jiggle', icon: '🫨', title: 'Wiggle room', description: 'Made the apps jiggle', hint: 'Press and hold an app, like you would on a real phone' },
  { id: 'flip', icon: '🃏', title: 'Flip side', description: 'Flipped the profile widget', hint: 'Widgets have a back too. Try holding one' },
  { id: 'sos', icon: '🆘', title: 'Stack Overflow', description: 'Called Emergency Stack Overflow', hint: 'In an emergency, press the side button 5 times fast. No side button? Type sos' },
  { id: 'come-back', icon: '👋', title: "Don't go!", description: 'Came back to the tab', hint: 'Keep an eye on the tab title. Wander off and come back' },
  { id: 'lost', icon: '🧭', title: 'Off the map', description: 'Found the 404 page', hint: "Go somewhere on this site that doesn't exist" },
  { id: 'ssh', icon: '🖥️', title: 'Logged in', description: 'Used the terminal-only CV', hint: "Some people would rather read a CV in a terminal. There's a version for them" },
  { id: 'story', icon: '📖', title: 'Based on a true story', description: 'Reached the real ending of the Story', hint: 'Live the career one choice at a time, and make the right calls' },
  { id: 'multiverse', icon: '🌌', title: 'Multiverse', description: 'Found every ending in the Story', hint: 'Every wrong turn in the Story has its own ending. Find them all' },
  { id: 'explorer', icon: '🗺️', title: 'Explorer', description: 'Visited every stop on the Map', hint: 'Follow the route on the Map to the end' },
  { id: 'nessie', icon: '🦕', title: 'Believer', description: 'Spotted Nessie', hint: 'Keep an eye on Loch Ness, on the Map' },
  { id: 'dj', icon: '🎧', title: 'DJ', description: 'Played every track in Music', hint: 'Press play on everything in the Music app' },
  { id: 'optimist', icon: '🌤️', title: 'Optimist', description: 'Refreshed the weather until the sun came out', hint: 'The forecast in Weather is grim. Keep checking' },
  { id: 'hired', icon: '📞', title: 'Nailed the phone screen', description: 'Took the recruiter’s call all the way to the end', hint: 'Answer the phone when it rings. Or ring back' },
  { id: 'completionist', icon: '🏆', title: 'Completionist', description: 'Found every other secret', hint: 'Find all the others' },
];

const STORAGE_KEY = 'cv-achievements';
const EVENT = 'achievement-unlocked';

// Saved per browser, so each visitor has their own progress.
const read = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return { unlocked: saved?.unlocked ?? {}, progress: saved?.progress ?? {} };
  } catch {
    return { unlocked: {}, progress: {} };
  }
};

const write = (data) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Storage blocked: achievements still pop up, they just aren't remembered.
  }
};

// Kept in memory too, so achievements work even when storage is blocked.
let state = read();

// Merge in anything another tab saved since this page loaded.
const sync = () => {
  const saved = read();
  const progress = { ...saved.progress };
  for (const [key, values] of Object.entries(state.progress)) {
    progress[key] = [...new Set([...(progress[key] ?? []), ...values])];
  }
  state = { unlocked: { ...saved.unlocked, ...state.unlocked }, progress };
};

export const findAchievement = (id) => ACHIEVEMENTS.find((a) => a.id === id);

export const unlockedIds = () => Object.keys(state.unlocked);

/** Unlock an achievement. Does nothing if it's already unlocked. */
export const unlock = (id) => {
  sync();
  const achievement = findAchievement(id);
  if (!achievement || state.unlocked[id]) return;
  state = { ...state, unlocked: { ...state.unlocked, [id]: Date.now() } };
  write(state);
  window.dispatchEvent(new CustomEvent(EVENT, { detail: achievement }));

  const others = ACHIEVEMENTS.filter((a) => a.id !== 'completionist');
  if (others.every((a) => state.unlocked[a.id])) unlock('completionist');
};

/**
 * Count towards an achievement that needs several different things,
 * e.g. opening every app. Unlocks `id` once `goal` different values are seen.
 */
export const addProgress = (id, value, goal) => {
  sync();
  const seen = new Set(state.progress[id] ?? []);
  if (seen.has(value)) return;
  seen.add(value);
  state = { ...state, progress: { ...state.progress, [id]: [...seen] } };
  write(state);
  if (seen.size >= goal) unlock(id);
};

/** Unlock "Night owl" if it's between midnight and 5am where the visitor is. */
export const checkNightOwl = () => {
  if (new Date().getHours() < 5) unlock('night-owl');
};

/** Listen for newly unlocked achievements. Returns an unsubscribe function. */
export const onUnlock = (callback) => {
  const handler = (e) => callback(e.detail);
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
};

/** The unlocked achievement ids, kept up to date (including from other tabs). */
export const useUnlocked = () => {
  const [ids, setIds] = useState(unlockedIds);
  useEffect(() => {
    const refresh = () => {
      sync();
      setIds(unlockedIds());
    };
    const offUnlock = onUnlock(() => setIds(unlockedIds()));
    window.addEventListener('storage', refresh);
    return () => {
      offUnlock();
      window.removeEventListener('storage', refresh);
    };
  }, []);
  return ids;
};
