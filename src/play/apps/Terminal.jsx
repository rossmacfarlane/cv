import { useEffect, useRef, useState } from 'react';
import { cvData } from '../../data/cvData';
import { completeCommand, runCommand } from './terminalCommands';

const user = cvData.about.name.split(' ')[0].toLowerCase();
const PROMPT = `${user}@cv:~$`;

const WELCOME = [
  { text: `${cvData.about.name} — terminal v1.0`, tone: 'accent' },
  "Type 'help' to get started, or tap a command below.",
  '',
];

// Handy on phones, where typing is fiddly.
const SHORTCUTS = ['help', 'whoami', 'neofetch', 'experience', 'skills', 'contact'];

// Pop up the keyboard straight away only where there's a real keyboard.
const hasFinePointer = () => window.matchMedia?.('(pointer: fine)').matches;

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

const Terminal = ({ openApp, goHome }) => {
  const [output, setOutput] = useState(WELCOME);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(null);
  const inputRef = useRef(null);
  const endRef = useRef(null);

  useEffect(() => {
    if (hasFinePointer()) inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const scroller = endRef.current?.closest('.app-body');
    scroller?.scrollTo({ top: scroller.scrollHeight });
  }, [output]);

  const run = (command) => {
    const trimmed = command.trim();
    const nextHistory = trimmed ? [...history, trimmed] : history;
    const { lines, action } = runCommand(trimmed, nextHistory);

    setHistory(nextHistory);
    setHistoryIndex(null);
    setInput('');

    if (action?.clear) {
      setOutput([]);
      return;
    }
    setOutput((o) => [...o, { prompt: true, text: trimmed }, ...lines, '']);
    // Give the reply a moment on screen before switching away.
    if (action?.open) setTimeout(() => openApp(action.open), 500);
    if (action?.exit) setTimeout(goHome, 400);
  };

  const onKeyDown = (e) => {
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
    } else if (e.key === 'Escape') {
      // Let Escape close the app only when there's nothing typed.
      if (input) {
        e.stopPropagation();
        setInput('');
      }
    }
  };

  return (
    <div className="terminal" onClick={() => window.getSelection()?.isCollapsed && inputRef.current?.focus()}>
      <div className="term-output" aria-live="polite">
        {output.map((line, i) =>
          line.prompt ? (
            <div key={i} className="term-line">
              <span className="term-prompt">{PROMPT}</span> {line.text}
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
        <label htmlFor="term-input" className="term-prompt">{PROMPT}</label>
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
      <div ref={endRef} />

      <div className="term-shortcuts">
        {SHORTCUTS.map((cmd) => (
          <button
            type="button"
            key={cmd}
            onClick={(e) => {
              e.stopPropagation();
              run(cmd);
            }}
          >
            {cmd}
          </button>
        ))}
      </div>
    </div>
  );
};

export default Terminal;
