const BASE = import.meta.env.BASE_URL;

const SECTIONS = ['about', 'experience', 'skills', 'projects', 'education', 'contact'];
// Play mode apps that aren't also sections of the CV.
const APPS = { career: 'Career', school: 'School', messages: 'Messages', mail: 'Mail', trophies: 'Trophies', settings: 'Settings' };

const capitalise = (word) => `${word[0].toUpperCase()}${word.slice(1)}`;

/** A guess at where someone meant to go, from the address they typed. */
export const suggestFor = (path) => {
  const words = path.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const section = SECTIONS.find((s) => words.includes(s));
  if (section) return { href: `${BASE}#${section}`, label: `${capitalise(section)} on the CV` };
  const app = Object.keys(APPS).find((id) => words.includes(id));
  if (app) return { href: `${BASE}play/#${app}`, label: `${APPS[app]} in Play mode` };
  if (words.some((w) => ['terminal', 'shell', 'ssh', 'cli', 'bash', 'zsh'].includes(w))) return { href: `${BASE}terminal/`, label: 'the terminal version' };
  if (words.some((w) => ['play', 'phone', 'fun', 'game', 'games', 'snake'].includes(w))) return { href: `${BASE}play/`, label: 'Play mode' };
  if (words.some((w) => ['pdf', 'cv', 'resume', 'download'].includes(w))) return { href: BASE, label: 'the CV' };
  return null;
};
