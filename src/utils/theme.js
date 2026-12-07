import { useEffect, useState } from 'react';

// Light or dark for the classic site. Follows the system until the visitor picks one.
// index.html sets data-theme before the page draws, so there's no flash.
const KEY = 'cv-theme';

const saved = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

const darkQuery = () => window.matchMedia?.('(prefers-color-scheme: dark)');
const systemTheme = () => (darkQuery()?.matches ? 'dark' : 'light');

export const useTheme = () => {
  const [theme, setTheme] = useState(() => saved() || systemTheme());

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  // Keep following the system setting unless the visitor chose one here.
  useEffect(() => {
    const query = darkQuery();
    if (!query) return undefined;
    const onChange = () => !saved() && setTheme(systemTheme());
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // Still switches, just isn't remembered.
    }
    setTheme(next);
  };

  return [theme, toggle];
};
