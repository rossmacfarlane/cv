// Gravity mode: the bits of the classic CV that are on screen fall to the
// bottom and can be thrown around. matter-js is only downloaded when this runs.

// What can fall. Each piece must not contain another one.
const PIECES = [
  '.brand',
  '.avatar',
  '.name',
  '.headline',
  '.location',
  '.profile-links li',
  '.sidebar-nav li',
  '.sidebar-actions > *',
  '.topbar-actions > *',
  '.section-title',
  '.lead',
  '.stats > div',
  '.job-head',
  '.job-summary',
  '.role-title',
  '.role .dates',
  '.role-summary',
  '.bullets li',
  '.tech span',
  '.subhead',
  '.chip',
  '.skill-groups > div',
  '.project',
  '.earlier-title',
  '.earlier li',
  '.contact-text',
  '.contact-email',
  '.contact-links a',
  '.footer > *',
].join(', ');

const WALL = 200;

/** Start gravity. Resolves to a function that puts everything back. */
export const startGravity = async () => {
  const { default: Matter } = await import('matter-js');
  const { Bodies, Body, Composite, Engine, Events, Mouse, MouseConstraint, Runner } = Matter;

  const root = document.documentElement;
  const scrollY = window.scrollY;
  let width = window.innerWidth;
  let height = window.innerHeight;

  // Measure everything first: moving pieces changes the layout of the rest.
  const pieces = [];
  for (const el of document.querySelectorAll(PIECES)) {
    const r = el.getBoundingClientRect();
    // Only pieces fully on screen, so nothing starts stuck in a wall.
    if (r.width < 4 || r.height < 4 || r.top < 0 || r.bottom > height || r.left < 0 || r.right > width) continue;
    if (pieces.some((p) => p.el.contains(el) || el.contains(p.el))) continue;
    pieces.push({ el, x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height });
  }

  root.classList.add('gravity');
  // More solver passes than the default, so tall piles don't sink into each other.
  const engine = Engine.create({ positionIterations: 20, velocityIterations: 12 });

  for (const piece of pieces) {
    piece.el.classList.add('gravity-piece');
    piece.el.style.width = `${piece.w}px`;
    piece.el.style.height = `${piece.h}px`;
    piece.body = Bodies.rectangle(piece.x, piece.y, piece.w, piece.h, {
      restitution: 0.25,
      friction: 0.5,
      chamfer: { radius: Math.min(8, piece.h / 2 - 1) },
      slop: 0.01,
    });
    // A little nudge so things tumble rather than drop straight down.
    Body.setAngularVelocity(piece.body, (Math.random() - 0.5) * 0.04);
  }

  const floor = Bodies.rectangle(width / 2, height + WALL / 2, width * 3, WALL, { isStatic: true });
  const left = Bodies.rectangle(-WALL / 2, height / 2, WALL, height * 4, { isStatic: true });
  const right = Bodies.rectangle(width + WALL / 2, height / 2, WALL, height * 4, { isStatic: true });
  const ceiling = Bodies.rectangle(width / 2, -height - WALL / 2, width * 3, WALL, { isStatic: true });
  Composite.add(engine.world, [...pieces.map((p) => p.body), floor, left, right, ceiling]);

  // Grab pieces with a mouse or finger.
  const stage = document.createElement('div');
  stage.className = 'gravity-stage';
  stage.setAttribute('aria-hidden', 'true');
  document.body.appendChild(stage);
  const mouse = Mouse.create(stage);
  const grab = MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.2, render: { visible: false } } });
  Composite.add(engine.world, grab);

  const draw = () => {
    for (const { el, body, w, h } of pieces) {
      el.style.transform = `translate(${body.position.x - w / 2}px, ${body.position.y - h / 2}px) rotate(${body.angle}rad)`;
    }
  };
  draw();
  Events.on(engine, 'afterUpdate', draw);
  const runner = Runner.create();
  Runner.run(runner, engine);

  const onResize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    Body.setPosition(floor, { x: width / 2, y: height + WALL / 2 });
    Body.setPosition(right, { x: width + WALL / 2, y: height / 2 });
  };
  window.addEventListener('resize', onResize);

  return () => {
    Runner.stop(runner);
    Events.off(engine, 'afterUpdate', draw);
    Composite.clear(engine.world, false);
    Engine.clear(engine);
    window.removeEventListener('resize', onResize);
    stage.remove();
    for (const { el } of pieces) {
      el.classList.remove('gravity-piece');
      el.style.width = '';
      el.style.height = '';
      el.style.transform = '';
    }
    root.classList.remove('gravity');
    window.scrollTo(0, scrollY);
  };
};
