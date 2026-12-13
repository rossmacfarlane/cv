import { useCallback, useEffect, useRef, useState } from 'react';
import { COLS, OPPOSITE, ROWS, loadBest, newGame, saveBest, speedFor, step } from './snakeLogic';
import { unlock } from '../../utils/achievements';
import { feedback } from '../feedback';

const KEY_DIRS = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  w: 'up', s: 'down', a: 'left', d: 'right',
};
const SWIPE_DISTANCE = 24;
const CHARMER_SCORE = 10;

/**
 * Snake, played inside the terminal window. Calls `onExit(score, best)` on quit.
 * States: ready (waiting for the first move), playing, paused, over.
 */
const Snake = ({ onExit }) => {
  const [game, setGame] = useState(newGame);
  const [status, setStatus] = useState('ready');
  const [best, setBest] = useState(loadBest);
  const [newBest, setNewBest] = useState(false);
  const gameRef = useRef(game);
  const turns = useRef([]); // moves pressed but not yet made
  const swipeStart = useRef(null);

  const turn = useCallback(
    (dir) => {
      if (status === 'over') return;
      // Ignore reversing into yourself and repeated presses; allow a couple queued up.
      const last = turns.current.at(-1) ?? gameRef.current.dir;
      if (dir !== last && dir !== OPPOSITE[last] && turns.current.length < 3) turns.current.push(dir);
      if (status !== 'playing') setStatus('playing');
    },
    [status],
  );

  const restart = useCallback(() => {
    const fresh = newGame();
    gameRef.current = fresh;
    turns.current = [];
    setGame(fresh);
    setNewBest(false);
    setStatus('ready');
  }, []);

  const quit = useCallback(() => onExit(gameRef.current.score, Math.max(best, gameRef.current.score)), [onExit, best]);

  // The game loop: one move per tick, quicker as the score goes up.
  useEffect(() => {
    if (status !== 'playing') return undefined;
    const id = setInterval(() => {
      const prev = gameRef.current;
      const next = step(prev, turns.current.shift());
      gameRef.current = next;
      if (next.over) feedback('crash');
      else if (next.score > prev.score) feedback('eat');
      setGame(next);
      if (next.score >= CHARMER_SCORE) unlock('snake');
      if (next.over) {
        setStatus('over');
        if (next.score > best) {
          setBest(next.score);
          saveBest(next.score);
          setNewBest(true);
        }
      }
    }, speedFor(game.score));
    return () => clearInterval(id);
  }, [status, game.score, best]);

  // Keyboard. Listens first (capture), so arrows don't scroll and Escape
  // quits the game rather than closing the terminal.
  useEffect(() => {
    const onKey = (e) => {
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      let handled = true;
      if (KEY_DIRS[key]) turn(KEY_DIRS[key]);
      else if (key === 'q' || key === 'Escape') quit();
      else if ((key === ' ' || key === 'p') && status === 'playing') setStatus('paused');
      else if ((key === ' ' || key === 'p') && status === 'paused') setStatus('playing');
      else if ((key === 'Enter' || key === ' ') && status === 'over') restart();
      else handled = false;
      if (handled) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [turn, quit, restart, status]);

  // Pause if the visitor switches tabs.
  useEffect(() => {
    const onHide = () => document.hidden && setStatus((s) => (s === 'playing' ? 'paused' : s));
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
  }, []);

  const onPointerDown = (e) => {
    swipeStart.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e) => {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_DISTANCE) {
      if (status === 'over') restart();
      return;
    }
    if (Math.abs(dx) > Math.abs(dy)) turn(dx > 0 ? 'right' : 'left');
    else turn(dy > 0 ? 'down' : 'up');
  };

  const cellClass = new Map();
  game.snake.forEach((part, i) => cellClass.set(`${part.x},${part.y}`, i === 0 ? 'head' : 'body'));
  if (game.food) cellClass.set(`${game.food.x},${game.food.y}`, 'food');

  const message = {
    ready: 'Press an arrow key, swipe, or tap the pad to start',
    playing: ' ',
    paused: 'Paused. Press P or Space to carry on',
    over: newBest ? `New high score: ${game.score}! 🎉 Enter or tap to play again` : 'Game over. Enter or tap to play again',
  }[status];

  return (
    <div className="snake">
      <div className="snake-hud">
        <span className="term-accent">🐍 SNAKE</span>
        <span>score <strong>{game.score}</strong></span>
        <span className="term-muted">best {Math.max(best, game.score)}</span>
      </div>

      <div
        className={`snake-board ${status}`}
        style={{ '--cols': COLS, '--rows': ROWS }}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        role="img"
        aria-label={`Snake board. Score ${game.score}.`}
      >
        {Array.from({ length: ROWS * COLS }, (_, i) => {
          const type = cellClass.get(`${i % COLS},${Math.floor(i / COLS)}`);
          return <span key={i} className={type ? `snake-cell ${type}` : 'snake-cell'} />;
        })}
      </div>

      <p className="snake-message" aria-live="polite">{message}</p>

      <div className="snake-pad" aria-label="Controls">
        <button type="button" className="up" onClick={() => turn('up')} aria-label="Up">▲</button>
        <button type="button" className="left" onClick={() => turn('left')} aria-label="Left">◀</button>
        <button type="button" className="down" onClick={() => turn('down')} aria-label="Down">▼</button>
        <button type="button" className="right" onClick={() => turn('right')} aria-label="Right">▶</button>
        <button type="button" className="quit" onClick={quit}>Quit</button>
      </div>

      <p className="snake-keys term-muted">Arrows/WASD move · P pause · Q quit</p>
    </div>
  );
};

export default Snake;
