import { useCallback, useEffect, useRef, useState } from 'react';
import MatrixRain from '../../components/MatrixRain';
import Snake from './Snake';
import { setWallpaper } from '../wallpapers';
import { setAppearance } from '../appearance';
import { feedback, setFeedback } from '../feedback';
import { doBarrelRoll } from '../../utils/barrelRoll';
import { addProgress, unlock } from '../../utils/achievements';
import { cvData } from '../../data/cvData';
import { COMMAND_NAMES, LOGO, completeCommand, runCommand } from './terminalCommands';
import { track } from '../../utils/analytics';
import { THEMES, findTheme, loadTheme, saveTheme, themeStyle } from './terminalThemes';

const user = cvData.about.name.split(' ')[0].toLowerCase();

const WELCOME = [
  { text: `${cvData.about.name} — terminal v1.1`, tone: 'accent' },
  "Type 'help' (or /help) to see what you can do, or tap a command below.",
  '',
];

// Handy on phones, where typing is fiddly.
const SHORTCUTS = ['help', 'whoami', 'neofetch', 'experience', 'skills', 'contact', 'snake', 'theme random'];

// Pop up the keyboard straight away only where there's a real keyboard.
const hasFinePointer = () => window.matchMedia?.('(pointer: fine)').matches;

const Prompt = () => (
  <span className="term-prompt-text">
    <span className="term-prompt">{user}@cv</span>:<span className="term-path">~</span>$
  </span>
);

const Line = ({ line }) => {
  const { text, tone, href } = typeof line === 'string' ? { text: line } : line;
  const className = `term-line ${tone ? `term-${tone}` : ''}`;
  if (href) {
    return (
      <a className={`${className} term-link`} href={href} target={href.startsWith('mailto:') ? undefined : '_blank'} rel="noreferrer">
        {text}
      </a>
    );
  }
  return <div className={className}>{text || ' '}</div>;
};

// The terminal-only page starts like a fresh SSH login.
const firstYear = Math.min(...cvData.experience.map((job) => Number(job.startDate.slice(0, 4))));
const currentJob = cvData.experience.find((job) => job.endDate === 'Present');
const lastLogin = new Date(Date.now() - 1000 * 60 * 60 * 26).toLocaleString('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});
const LOGIN = [
  { text: `Last login: ${lastLogin} from linkedin.com`, tone: 'muted' },
  '',
  ...LOGO.map((text) => ({ text, tone: 'accent' })),
  '',
  { text: `${cvData.about.name} — ${cvData.about.title}${currentJob ? ` @ ${currentJob.company}` : ''}`, tone: 'accent' },
  `📍 ${cvData.about.location} · writing code since ${firstYear}`,
  '',
  "Type 'help' for commands, or start with 'about', 'experience' or 'contact'.",
  { text: "Everything at once: 'cat cv.txt', or from your own terminal:", tone: 'muted' },
  { text: '  curl -s https://rossmacfarlane.github.io/cv/cv.txt', tone: 'muted' },
  '',
];

const SECRET_WELCOME = [
  { text: 'Wake up, Neo… 🐇', tone: 'accent' },
  { text: 'Cheat code accepted. Matrix theme unlocked.', tone: 'muted' },
  '',
];

const CLASSIC_URL = import.meta.env.BASE_URL;

/**
 * The terminal. In Play mode it's an app on the phone (or the laptop).
 * `standalone` is the terminal-only page, with no phone to go back to.
 */
const Terminal = ({ openApp, goHome, secret = false, onCheatCode, standalone = false }) => {
  const welcome = standalone ? LOGIN : WELCOME;
  const [output, setOutput] = useState(secret ? [...SECRET_WELCOME, ...welcome] : welcome);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(null);
  const [theme, setTheme] = useState(loadTheme);
  const inputRef = useRef(null);
  const scrollRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (hasFinePointer()) inputRef.current?.focus();
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [output]);

  const changeTheme = (id) => {
    setTheme(id);
    saveTheme(id);
    addProgress('themes', id, 5);
  };

  const run = (command) => {
    const trimmed = command.trim();
    const nextHistory = trimmed ? [...history, trimmed] : history;
    const { lines, action, achievement } = runCommand(trimmed, { history: nextHistory, theme, standalone });
    if (trimmed) unlock('hacker');
    // Only the command's name is counted, and only if it's a real command.
    const name = trimmed.split(/\s+/)[0].toLowerCase().replace(/^\//, '');
    if (COMMAND_NAMES.includes(name)) track(`terminal-${name}`, `Terminal: ${name}`);
    if (achievement) unlock(achievement);

    setHistory(nextHistory);
    setHistoryIndex(null);
    setInput('');

    if (action?.clear) {
      setOutput([]);
      return;
    }
    setOutput((o) => [...o, { prompt: true, text: trimmed }, ...lines, '']);
    if (action?.theme) changeTheme(action.theme);
    if (action?.wallpaper) {
      setWallpaper(action.wallpaper);
      addProgress('decorator', action.wallpaper, 5);
    }
    // Give the reply a moment on screen before switching away.
    if (action?.open) setTimeout(() => openApp(action.open), 500);
    if (action?.exit) setTimeout(goHome, 400);
    if (action?.cheatCode) setTimeout(() => onCheatCode?.(), 900);
    if (action?.barrelRoll) doBarrelRoll();
    if (action?.appearance) setAppearance(action.appearance);
    if (action?.sos || action?.call) {
      // On smaller screens the terminal hides the phone, so close it first.
      const phoneHidden = window.matchMedia('(max-width: 1099px)').matches;
      if (phoneHidden) setTimeout(goHome, 500);
      const event = action.sos ? 'play-sos' : 'play-call';
      setTimeout(() => window.dispatchEvent(new CustomEvent(event)), phoneHidden ? 700 : 0);
    }
    if (action?.feedback) {
      setFeedback(action.feedback);
      feedback('unlock');
    }
    if (action?.logout) {
      inputRef.current?.blur();
      setTimeout(() => {
        window.location.href = CLASSIC_URL;
      }, 1200);
    }
    if (action?.visitClassic) {
      setTimeout(() => {
        window.location.href = `${import.meta.env.BASE_URL}?${action.visitClassic}`;
      }, 900);
    }
    if (action?.game) {
      // Move focus off the text box so key presses go to the game.
      inputRef.current?.blur();
      setPlaying(true);
    }
  };

  const endGame = useCallback((score, best) => {
    setPlaying(false);
    setOutput((o) => [...o, { text: `🐍 Game over. Score ${score}, best ${best}.`, tone: 'accent' }, '']);
    if (hasFinePointer()) setTimeout(() => inputRef.current?.focus(), 0);
  }, []);

  const onKeyDown = (e) => {
    if (e.key === 'Enter') feedback('enter');
    else if (e.key.length === 1 || e.key === 'Backspace') feedback('key');
    if (e.key === 'Tab') {
      e.preventDefault();
      setInput(completeCommand(input));
    } else if (e.key === 'ArrowUp' && history.length) {
      e.preventDefault();
      const i = historyIndex === null ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(i);
      setInput(history[i]);
    } else if (e.key === 'ArrowDown' && historyIndex !== null) {
      e.preventDefault();
      const i = historyIndex + 1;
      if (i >= history.length) {
        setHistoryIndex(null);
        setInput('');
      } else {
        setHistoryIndex(i);
        setInput(history[i]);
      }
    } else if (e.key === 'Escape' && input) {
      // Escape clears the line first; with nothing typed it closes the terminal.
      e.stopPropagation();
      setInput('');
    }
  };

  const hiddenTheme = !THEMES[theme];

  return (
    <div className="term-window" style={themeStyle(theme)}>
      <div className="term-titlebar">
        <span className="term-lights">
          <button
            type="button"
            className="term-light red"
            onClick={standalone ? () => run('exit') : goHome}
            aria-label={standalone ? 'Log out' : 'Close terminal'}
          />
          <span className="term-light yellow" aria-hidden="true" />
          <span className="term-light green" aria-hidden="true" />
        </span>
        <span className="term-title">{user}@cv — {standalone ? 'ssh' : 'zsh'}</span>
        <select
          className="term-theme-select"
          value={theme}
          onChange={(e) => changeTheme(e.target.value)}
          aria-label="Terminal theme"
        >
          {Object.entries(THEMES).map(([id, t]) => (
            <option key={id} value={id}>{t.name}</option>
          ))}
          {hiddenTheme && <option value={theme}>{findTheme(theme).name}</option>}
        </select>
        {standalone ? (
          <a className="term-phone-button" href={CLASSIC_URL}>
            📄 CV
          </a>
        ) : (
          <button type="button" className="term-phone-button" onClick={goHome}>
            📱 Phone
          </button>
        )}
      </div>

      <div className={`term-body ${secret ? 'intro' : ''}`}>
        {/* Digital rain behind the text in the Matrix theme */}
        {theme === 'matrix' && <MatrixRain className="term-rain" fontSize={15} />}
        {playing && <Snake onExit={endGame} />}
        <div
          hidden={playing}
          className="term-scroll"
          ref={scrollRef}
          onClick={() => window.getSelection()?.isCollapsed && inputRef.current?.focus()}
        >
          <div className="term-output" aria-live="polite">
            {output.map((line, i) =>
              line.prompt ? (
                <div key={i} className="term-line">
                  <Prompt /> {line.text}
                </div>
              ) : (
                <Line key={i} line={line} />
              ),
            )}
          </div>

          <form
            className="term-input-row"
            onSubmit={(e) => {
              e.preventDefault();
              run(input);
            }}
          >
            <label htmlFor="term-input">
              <Prompt />
            </label>
            <input
              id="term-input"
              ref={inputRef}
              className="term-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="send"
              aria-label="Terminal command"
            />
          </form>
        </div>
      </div>

      <div className="term-shortcuts" hidden={playing}>
        {SHORTCUTS.map((cmd) => (
          <button type="button" key={cmd} onClick={() => run(cmd)}>
            {cmd}
          </button>
        ))}
      </div>
    </div>
  );
};

export default Terminal;
