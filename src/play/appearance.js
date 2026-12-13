import { useEffect, useState } from 'react';

// Light or dark for the apps on the phone. "auto" follows the device.
// The wallpaper, lock screen and home screen look the same either way.

export const APPEARANCES = [
  { id: 'light', name: 'Light', icon: '☀️' },
  { id: 'dark', name: 'Dark', icon: '🌙' },
  { id: 'auto', name: 'Auto', icon: '🌗' },
];

const KEY = 'play-appearance';
const EVENT = 'play-appearance-change';
const isValid = (id) => APPEARANCES.some((a) => a.id === id);

export const loadAppearance = () => {
  try {
    const saved = localStorage.getItem(KEY);
    return isValid(saved) ? saved : 'auto';
  } catch {
    return 'auto';
  }
};

export const setAppearance = (id) => {
  if (!isValid(id)) return;
  try {
    localStorage.setItem(KEY, id);
  } catch {
    // Not remembered, but still changes for this visit.
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: id }));
};

const darkQuery = () => window.matchMedia?.('(prefers-color-scheme: dark)');

/** { setting: 'light' | 'dark' | 'auto', resolved: 'light' | 'dark' } */
export const useAppearance = () => {
  const [setting, setSetting] = useState(loadAppearance);
  const [systemDark, setSystemDark] = useState(() => darkQuery()?.matches ?? true);

  useEffect(() => {
    const onChange = (e) => setSetting(e.detail);
    window.addEventListener(EVENT, onChange);
    const query = darkQuery();
    const onSystem = () => setSystemDark(query.matches);
    query?.addEventListener('change', onSystem);
    return () => {
      window.removeEventListener(EVENT, onChange);
      query?.removeEventListener('change', onSystem);
    };
  }, []);

  const resolved = setting === 'auto' ? (systemDark ? 'dark' : 'light') : setting;
  return { setting, resolved };
};
