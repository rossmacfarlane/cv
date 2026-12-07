// The rules of Snake, kept separate from the screen so they're easy to follow.

export const COLS = 20;
export const ROWS = 15;

const MOVES = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
export const OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' };

const same = (a, b) => a.x === b.x && a.y === b.y;

const randomFood = (snake) => {
  const free = [];
  for (let y = 0; y < ROWS; y += 1) {
    for (let x = 0; x < COLS; x += 1) {
      if (!snake.some((part) => part.x === x && part.y === y)) free.push({ x, y });
    }
  }
  return free[Math.floor(Math.random() * free.length)] ?? null;
};

export const newGame = () => {
  const y = Math.floor(ROWS / 2);
  const snake = [
    { x: 6, y },
    { x: 5, y },
    { x: 4, y },
  ];
  return { snake, dir: 'right', food: randomFood(snake), score: 0, over: false };
};

/** Move one square. `turn` is the direction the player asked for, if any. */
export const step = (game, turn) => {
  const dir = turn && turn !== OPPOSITE[game.dir] ? turn : game.dir;
  const [dx, dy] = MOVES[dir];
  const head = { x: game.snake[0].x + dx, y: game.snake[0].y + dy };
  const eats = game.food && same(head, game.food);
  // The tail moves out of the way this turn, unless the snake is growing.
  const body = eats ? game.snake : game.snake.slice(0, -1);

  const hitsWall = head.x < 0 || head.y < 0 || head.x >= COLS || head.y >= ROWS;
  if (hitsWall || body.some((part) => same(part, head))) {
    return { ...game, dir, over: true };
  }

  const snake = [head, ...body];
  return {
    snake,
    dir,
    food: eats ? randomFood(snake) : game.food,
    score: game.score + (eats ? 1 : 0),
    over: false,
  };
};

/** Milliseconds per move: starts gentle, gets quicker with every bite. */
export const speedFor = (score) => Math.max(65, 150 - score * 5);

const BEST_KEY = 'play-snake-best';

export const loadBest = () => {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
};

export const saveBest = (score) => {
  try {
    localStorage.setItem(BEST_KEY, String(score));
  } catch {
    // Not remembering the high score is fine.
  }
};
