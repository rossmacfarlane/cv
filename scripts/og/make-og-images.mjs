// Draws the link preview images (public/og-image.jpg, og-play.jpg and og-terminal.jpg),
// the 1200×630 pictures LinkedIn, Slack and others show when the site is shared.
// Re-run after changing your name, title or photo:
//
//   node scripts/og/make-og-images.mjs
//
// Needs Playwright with Chromium: install it in the project (npm i -D playwright &&
// npx playwright install chromium), or globally and run with NODE_PATH=$(npm root -g).

import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { cvData } from '../../src/data/cvData.js';

// require() so a globally installed Playwright works too (with NODE_PATH set).
const { chromium } = createRequire(import.meta.url)('playwright');

const root = fileURLToPath(new URL('../../', import.meta.url));
const photo = `data:image/jpeg;base64,${readFileSync(`${root}public/profile.jpg`).toString('base64')}`;
const { about, experience } = cvData;
const CHIPS = ['React Native', 'TypeScript', 'Kotlin', 'iOS & Android'];
const current = experience.find((job) => job.endDate === 'Present');
const since = Math.min(...experience.map((job) => Number(job.startDate.slice(0, 4))));

// The site's own fonts, embedded so the script works offline.
const font = (pkg, file) =>
  `data:font/woff2;base64,${readFileSync(`${root}node_modules/@fontsource-variable/${pkg}/files/${file}`).toString('base64')}`;
const FONTS = `<style>
  @font-face { font-family: 'Geist'; font-weight: 100 900; src: url(${font('geist', 'geist-latin-wght-normal.woff2')}) format('woff2'); }
  @font-face { font-family: 'Geist Mono'; font-weight: 100 900; src: url(${font('geist-mono', 'geist-mono-latin-wght-normal.woff2')}) format('woff2'); }
</style>`;

const BASE_CSS = `
  * { margin: 0; box-sizing: border-box; }
  body { width: 1200px; height: 630px; overflow: hidden; font-family: 'Geist', sans-serif; color: #ecedee; }
  .mono { font-family: 'Geist Mono', monospace; }
`;

const classic = `<!doctype html><html><head>${FONTS}<style>${BASE_CSS}
  body {
    display: flex; align-items: center; gap: 72px; padding: 0 96px;
    background:
      radial-gradient(circle at 12% 18%, rgba(94, 234, 212, 0.16), transparent 42%),
      radial-gradient(circle at 92% 110%, rgba(94, 234, 212, 0.10), transparent 45%),
      linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px) 0 0 / 40px 40px,
      linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px) 0 0 / 40px 40px,
      #0f1114;
  }
  .photo { width: 280px; height: 280px; border-radius: 50%; object-fit: cover; flex: none;
    box-shadow: 0 0 0 6px #0f1114, 0 0 0 8px #5eead4, 0 30px 60px rgba(0,0,0,0.5); }
  .label { color: #5eead4; font-size: 20px; letter-spacing: 0.14em; text-transform: uppercase; }
  h1 { margin-top: 18px; font-size: 76px; font-weight: 700; letter-spacing: -0.035em; line-height: 1; }
  .title { margin-top: 18px; font-size: 34px; font-weight: 500; }
  .title span { color: #868b92; font-weight: 400; }
  .chips { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 30px; }
  .chip { padding: 8px 16px; border-radius: 999px; border: 1px solid rgba(94,234,212,0.35);
    background: rgba(94,234,212,0.1); font-size: 21px; font-weight: 500; }
  .footer { display: flex; gap: 12px; margin-top: 36px; color: #868b92; font-size: 19px; white-space: nowrap; }
  .footer .url { color: #5eead4; }
</style></head><body>
  <img class="photo" src="${photo}">
  <div>
    <p class="label mono">Curriculum vitae</p>
    <h1>${about.name}</h1>
    <p class="title">${about.title} <span>at ${current.company}</span></p>
    <div class="chips">${CHIPS.map((s) => `<span class="chip">${s.replace('&', '&amp;')}</span>`).join('')}</div>
    <p class="footer mono"><span>Building software since ${since}</span><span>·</span><span>${about.location}</span></p>
    <p class="footer mono" style="margin-top:10px"><span class="url">rossmacfarlane.github.io/cv</span></p>
  </div>
</body></html>`;

const APPS = [
  ['💼', '#818cf8', '#4f46e5'], ['🧠', '#f472b6', '#db2777'], ['🚀', '#fbbf24', '#ea580c'], ['🎓', '#38bdf8', '#0369a1'],
  ['>_', '#374151', '#030712'], ['🏆', '#fcd34d', '#b45309'], ['⚙️', '#9ca3af', '#4b5563'],
];

const play = `<!doctype html><html><head>${FONTS}<style>${BASE_CSS}
  body {
    display: flex; align-items: center; gap: 80px; padding: 0 100px;
    background:
      radial-gradient(circle at 20% 20%, rgba(129, 140, 248, 0.28), transparent 45%),
      radial-gradient(circle at 85% 90%, rgba(244, 114, 182, 0.22), transparent 45%),
      #07070c;
  }
  .phone { width: 300px; height: 560px; margin-top: 140px; flex: none; border-radius: 48px; padding: 11px; background: #1c1c22;
    box-shadow: 0 0 0 2px #3a3a44, 0 40px 80px rgba(0,0,0,0.6); transform: rotate(-6deg); }
  .screen { position: relative; height: 100%; border-radius: 38px; overflow: hidden; padding: 64px 22px 0;
    background: radial-gradient(circle at 15% 10%, #6d28d9 0%, transparent 50%), radial-gradient(circle at 90% 35%, #db2777 0%, transparent 45%), radial-gradient(circle at 30% 95%, #0ea5e9 0%, transparent 50%), #1e1b4b; }
  .island { position: absolute; top: 14px; left: 50%; width: 90px; height: 26px; margin-left: -45px; border-radius: 14px; background: #000; }
  .widget { display: flex; gap: 12px; align-items: center; padding: 12px; border-radius: 18px; background: rgba(255,255,255,0.16); }
  .widget img { width: 46px; height: 46px; border-radius: 50%; object-fit: cover; }
  .widget b { display: block; font-size: 15px; }
  .widget span { font-size: 11px; opacity: 0.85; }
  .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px 12px; margin-top: 22px; }
  .icon { display: grid; place-items: center; aspect-ratio: 1; border-radius: 14px; font-size: 26px; }
  .icon.text { font-family: 'Geist Mono', monospace; font-size: 18px; color: #4ade80; font-weight: 600; }
  .label { color: #a5b4fc; font-size: 20px; letter-spacing: 0.14em; text-transform: uppercase; }
  h1 { margin-top: 18px; font-size: 72px; font-weight: 700; letter-spacing: -0.035em; line-height: 1.02; }
  .lead { margin-top: 22px; color: #c7c7d1; font-size: 30px; line-height: 1.35; max-width: 620px; }
  .url { margin-top: 34px; color: #a5b4fc; font-size: 22px; }
</style></head><body>
  <div class="phone"><div class="screen">
    <div class="island"></div>
    <div class="widget"><img src="${photo}"><div><b>${about.name}</b><span>${about.title}</span></div></div>
    <div class="grid">${APPS.map(([icon, a, b]) => `<span class="icon ${icon === '>_' ? 'text' : ''}" style="background:linear-gradient(145deg,${a},${b})">${icon}</span>`).join('')}</div>
  </div></div>
  <div>
    <p class="label mono">Play mode</p>
    <h1>The fun version of my CV</h1>
    <p class="lead">Unlock the phone, open the terminal, play Snake, and hunt for hidden secrets.</p>
    <p class="url mono">rossmacfarlane.github.io/cv/play</p>
  </div>
</body></html>`;

// Colours from the terminal's Classic theme (src/play/apps/terminalThemes.js).
const user = about.name.split(' ')[0].toLowerCase();
const prompt = (cmd) => `<p><span class="p">${user}@cv</span>:<span class="h">~</span>$ ${cmd}</p>`;
const terminal = `<!doctype html><html><head>${FONTS}<style>${BASE_CSS}
  body {
    display: flex; align-items: center; justify-content: center;
    background:
      radial-gradient(circle at 20% 0%, rgba(99, 102, 241, 0.3), transparent 55%),
      radial-gradient(circle at 90% 100%, rgba(16, 185, 129, 0.22), transparent 50%),
      #0b0b10;
  }
  .window { width: 1040px; border-radius: 18px; overflow: hidden; background: #050507;
    box-shadow: 0 0 0 1px #2a2a33, 0 40px 90px rgba(0,0,0,0.6); }
  .bar { position: relative; display: flex; gap: 10px; padding: 18px 22px; background: #141418; border-bottom: 1px solid #222228; }
  .dot { width: 15px; height: 15px; border-radius: 50%; }
  .bar .title { position: absolute; left: 0; right: 0; text-align: center; top: 14px; color: #9a9aa6; font-size: 19px; }
  .body { padding: 30px 38px 40px; font-size: 27px; line-height: 1.6; color: #e5e7eb; }
  .p { color: #4ade80; } .h { color: #60a5fa; } .m { color: #9a9aa6; } .a { color: #4ade80; font-weight: 600; }
  .cursor { display: inline-block; width: 15px; height: 30px; background: #e5e7eb; vertical-align: -5px; }
  .out { margin-bottom: 14px; }
</style></head><body>
  <div class="window mono">
    <div class="bar"><span class="dot" style="background:#ff5f57"></span><span class="dot" style="background:#febc2e"></span><span class="dot" style="background:#28c840"></span><span class="title">${user}@cv — ssh</span></div>
    <div class="body">
      ${prompt('whoami')}
      <p class="out a">${about.name} — ${about.title} @ ${current.company}</p>
      ${prompt('help')}
      <p class="out m">about · experience · skills · contact · <span style="color:#60a5fa">+ secrets</span></p>
      ${prompt('curl -s rossmacfarlane.github.io/cv/cv.txt')}
      <p class="out m"># the whole CV as plain text</p>
      ${prompt('<span class="cursor"></span>')}
    </div>
  </div>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [html, file] of [
  [classic, 'og-image.jpg'],
  [play, 'og-play.jpg'],
  [terminal, 'og-terminal.jpg'],
]) {
  await page.setContent(html, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${root}public/${file}`, type: 'jpeg', quality: 86 });
  console.log(`Wrote public/${file}`);
}
await browser.close();
