// Colour themes based on popular developer themes.
// prompt: user@host, path: the "~" in the prompt and links, muted: comments,
// error: errors, accent: headings.
export const THEMES = {
  classic: { name: 'Classic', bg: '#050507', fg: '#e5e7eb', prompt: '#4ade80', path: '#60a5fa', accent: '#4ade80', muted: '#9a9aa6', error: '#f87171' },
  dracula: { name: 'Dracula', bg: '#282a36', fg: '#f8f8f2', prompt: '#50fa7b', path: '#bd93f9', accent: '#ff79c6', muted: '#6272a4', error: '#ff5555' },
  'one-dark': { name: 'One Dark', bg: '#282c34', fg: '#abb2bf', prompt: '#98c379', path: '#61afef', accent: '#c678dd', muted: '#5c6370', error: '#e06c75' },
  monokai: { name: 'Monokai', bg: '#272822', fg: '#f8f8f2', prompt: '#a6e22e', path: '#66d9ef', accent: '#f92672', muted: '#75715e', error: '#f92672' },
  nord: { name: 'Nord', bg: '#2e3440', fg: '#d8dee9', prompt: '#a3be8c', path: '#88c0d0', accent: '#81a1c1', muted: '#7b88a1', error: '#bf616a' },
  'solarized-dark': { name: 'Solarized Dark', bg: '#002b36', fg: '#93a1a1', prompt: '#859900', path: '#268bd2', accent: '#b58900', muted: '#657b83', error: '#dc322f' },
  'solarized-light': { name: 'Solarized Light', bg: '#fdf6e3', fg: '#586e75', prompt: '#859900', path: '#268bd2', accent: '#b58900', muted: '#93a1a1', error: '#dc322f' },
  gruvbox: { name: 'Gruvbox', bg: '#282828', fg: '#ebdbb2', prompt: '#b8bb26', path: '#83a598', accent: '#fabd2f', muted: '#928374', error: '#fb4934' },
  catppuccin: { name: 'Catppuccin Mocha', bg: '#1e1e2e', fg: '#cdd6f4', prompt: '#a6e3a1', path: '#89b4fa', accent: '#cba6f7', muted: '#7f849c', error: '#f38ba8' },
  'tokyo-night': { name: 'Tokyo Night', bg: '#1a1b26', fg: '#c0caf5', prompt: '#9ece6a', path: '#7aa2f7', accent: '#bb9af7', muted: '#565f89', error: '#f7768e' },
  'github-dark': { name: 'GitHub Dark', bg: '#0d1117', fg: '#c9d1d9', prompt: '#3fb950', path: '#58a6ff', accent: '#d2a8ff', muted: '#8b949e', error: '#f85149' },
  'github-light': { name: 'GitHub Light', bg: '#ffffff', fg: '#24292f', prompt: '#1a7f37', path: '#0969da', accent: '#8250df', muted: '#6e7781', error: '#cf222e' },
};

// Not listed by `theme`, but `theme matrix` works.
export const HIDDEN_THEMES = {
  matrix: { name: 'Matrix', bg: '#000000', fg: '#00ff41', prompt: '#00ff41', path: '#008f11', accent: '#00ff41', muted: '#008f11', error: '#00ff41' },
};

export const DEFAULT_THEME = 'classic';

export const findTheme = (id) => THEMES[id] ?? HIDDEN_THEMES[id] ?? null;

/** CSS variables for a theme, for use as an inline style. */
export const themeStyle = (id) => {
  const t = findTheme(id) ?? THEMES[DEFAULT_THEME];
  return {
    '--term-bg': t.bg,
    '--term-fg': t.fg,
    '--term-prompt': t.prompt,
    '--term-path': t.path,
    '--term-accent': t.accent,
    '--term-muted': t.muted,
    '--term-error': t.error,
  };
};

const STORAGE_KEY = 'play-terminal-theme';

export const loadTheme = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return findTheme(saved) ? saved : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
};

export const saveTheme = (id) => {
  try {
    localStorage.setItem(STORAGE_KEY, id);
  } catch {
    // Not remembering the theme is fine.
  }
};
