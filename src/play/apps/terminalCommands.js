import { cvData } from '../../data/cvData';
import { formatMonth } from '../utils';
import { THEMES, findTheme } from './terminalThemes';
import { ACHIEVEMENTS, unlockedIds } from '../../utils/achievements';
import { WALLPAPERS, loadWallpaper } from '../wallpapers';
import { APPEARANCES, loadAppearance } from '../appearance';
import { canVibrate, loadFeedback } from '../feedback';
import { PDF_FILE, PDF_URL } from '../../utils/cvPdf';
import { cvTextLines } from '../../utils/cvText';
import { PLACE, forecast } from './weatherData';

// Each command returns { lines, action, achievement }.
// A line is a string, or { text, tone } (tone: 'accent' | 'muted' | 'error' | 'bullet' | 'help'),
// or { text, href } for a link. `action` lets a command clear the screen,
// open another app, or go home. `achievement` unlocks that achievement.

const { about, experience, education, skills, projects } = cvData;
const firstName = about.name.split(' ')[0].toLowerCase();
const currentJob = experience.find((job) => job.endDate === 'Present') ?? experience[0];

const year = (date) => (date === 'Present' ? 'now' : date.slice(0, 4));
const pad = (text, width) => text.padEnd(width, ' ');

export const LOGO = [
  '   ____  __  ___',
  '  / __ \\/  |/  /',
  ' / /_/ / /|_/ / ',
  '/ _, _/ /  / /  ',
  '/_/ |_/_/  /_/   ',
];

// Shown by `help`. Hidden commands are left out on purpose.
const HELP = [
  ['whoami', 'who is this?'],
  ['about', 'a short summary'],
  ['experience', 'where I have worked'],
  ['job <n>', 'details for one job, e.g. job 1'],
  ['skills', 'languages, frameworks and tools'],
  ['projects', 'things I have built'],
  ['education', 'where I studied'],
  ['pdf', 'download my CV as a PDF'],
  ['contact', 'how to reach me'],
  ['neofetch', 'system info, the fun way'],
  ['open <app>', 'open an app, e.g. open career'],
  ['ls / cat', 'poke around the files'],
  ['story', 'my career, choose your own path'],
  ['snake', 'play a game of snake 🐍'],
  ['theme [name]', 'change the terminal colours'],
  ['wallpaper', "change the phone's wallpaper"],
  ['appearance', 'light, dark or auto for the apps'],
  ['sound on', 'phone sounds (off to start with)'],
  ['haptics on', 'buzzes, on phones that can'],
  ['achievements', 'secrets you have found'],
  ['history', 'commands you have typed'],
  ['clear', 'clear the screen'],
  ['exit', 'back to the home screen'],
];

const FILES = {
  'about.txt': () => commands.about(),
  'contact.txt': () => commands.contact(),
  'skills.json': () => ({ lines: JSON.stringify(skills, null, 2).split('\n') }),
  'cv.txt': () => ({ lines: cvTextLines(cvData, 72) }),
  [PDF_FILE]: () => commands.pdf(),
  'experience/': null,
  'projects/': null,
};

const APP_IDS = ['messages', 'career', 'skills', 'projects', 'school', 'map', 'photos', 'music', 'weather', 'phone', 'story', 'trophies', 'settings', 'mail'];

// `sound on`, `haptics off`, or just `sound` to see where it's at.
const toggleFeedback = (key, name, icon, args) => {
  const arg = args[0]?.toLowerCase();
  const on = loadFeedback()[key];
  const unsupported = key === 'haptics' && !canVibrate();
  if (!arg) {
    return {
      lines: [
        `${icon} ${name} ${on ? 'on' : 'off'}.`,
        { text: `Type '${name} ${on ? 'off' : 'on'}' to change it.`, tone: 'muted' },
      ],
    };
  }
  if (arg !== 'on' && arg !== 'off') return { lines: [{ text: `${name}: say on or off.`, tone: 'error' }] };
  const lines = [`${icon} ${name[0].toUpperCase()}${name.slice(1)} ${arg}.`];
  if (unsupported && arg === 'on') lines.push({ text: "This browser can't vibrate (iPhones don't let websites).", tone: 'muted' });
  return { lines, action: { feedback: { [key]: arg === 'on' } } };
};

// The terminal-only page (/cv/terminal/) has no phone, so phone commands are
// left out of help there, and `open` prints the matching section instead.
const PHONE_ONLY = ['open <app>', 'wallpaper', 'appearance', 'sound on', 'haptics on'];
const STANDALONE_HELP = [
  ...HELP.filter(([name]) => !PHONE_ONLY.includes(name)).map(([name, desc]) =>
    name === 'exit' ? ['exit', 'log out, back to the CV'] : [name, desc],
  ),
];
const OPEN_INSTEAD = {
  messages: 'about',
  career: 'experience',
  skills: 'skills',
  projects: 'projects',
  school: 'education',
  mail: 'contact',
  trophies: 'achievements',
};
const PLAY_URL = `${import.meta.env.BASE_URL}play/`;
const phoneOnly = (name) => ({
  lines: [
    { text: `${name}: there's no phone here. That one lives in Play mode:`, tone: 'muted' },
    { text: '  Open Play mode ↗', href: PLAY_URL },
  ],
});

/** Adjust a command's result for the terminal-only page. */
const forStandalone = (name, result) => {
  const action = result.action ?? {};
  if (action.open) {
    const instead = OPEN_INSTEAD[action.open];
    if (!instead) return phoneOnly(`open ${action.open}`);
    const kept = result.lines.filter((l) => !(typeof l === 'string' && l.startsWith('Opening ')));
    return { ...result, lines: [...kept, ...commands[instead]().lines], action: undefined };
  }
  if (action.wallpaper || action.appearance || action.sos || action.call || action.feedback) return phoneOnly(name);
  if (action.exit) return { lines: ['logout', { text: 'Connection to cv closed.', tone: 'muted' }], action: { logout: true } };
  return result;
};

const commands = {
  help: (args, { standalone } = {}) => ({
    lines: [
      'Available commands:',
      ...(standalone ? STANDALONE_HELP : HELP).map(([name, desc]) => ({ text: `  ${pad(name, 14)} ${desc}`, tone: 'help' })),
      '',
      { text: 'There are a few hidden ones too 👀', tone: 'accent' },
    ],
    achievement: 'help',
  }),

  whoami: () => ({
    lines: [`${firstName} — ${about.title} @ ${currentJob.company}`],
  }),

  about: () => ({ lines: [about.summary] }),

  experience: () => ({
    lines: [
      ...experience.map((job, i) => ({
        text: `${i + 1}. ${pad(`${year(job.startDate)}–${year(job.endDate)}`, 10)} ${job.position} · ${job.company}`,
      })),
      '',
      { text: "Type 'job 1' for details.", tone: 'muted' },
    ],
  }),

  job: (args) => {
    const n = Number(args[0]);
    const job = experience[n - 1];
    if (!job) {
      return { lines: [{ text: `usage: job <1-${experience.length}>`, tone: 'error' }] };
    }
    const roles = job.roles ?? [{ position: job.position, startDate: job.startDate, endDate: job.endDate, achievements: job.achievements }];
    return {
      lines: [
        { text: `${job.company} — ${job.location}`, tone: 'accent' },
        job.description,
        ...roles.flatMap((role) => [
          '',
          `${role.position} (${formatMonth(role.startDate)} – ${formatMonth(role.endDate)})`,
          ...(role.achievements ?? []).map((a) => ({ text: `• ${a}`, tone: 'bullet' })),
        ]),
        '',
        { text: `tech: ${job.technologies.join(', ')}`, tone: 'muted' },
      ],
    };
  },

  skills: () => ({
    lines: Object.entries(skills).flatMap(([group, list]) => [
      { text: `${group}:`, tone: 'accent' },
      `  ${list.join(', ')}`,
    ]),
  }),

  projects: () => ({
    lines: projects.flatMap((p) => [
      { text: p.name, tone: 'accent' },
      `  ${p.description}`,
      ...(p.url ? [{ text: `  ${p.url}`, href: p.url }] : []),
    ]),
  }),

  education: () => ({
    lines: education.flatMap((e) => [
      { text: `${e.degree} ${e.field}`, tone: 'accent' },
      `  ${e.institution}, ${year(e.startDate)}–${year(e.endDate)}`,
    ]),
  }),

  contact: () => ({
    lines: [
      { text: `email     ${about.email}`, href: `mailto:${about.email}` },
      { text: `linkedin  ${about.linkedin.replace('https://www.', '')}`, href: about.linkedin },
      { text: `github    ${about.github.replace('https://', '')}`, href: about.github },
    ],
  }),

  neofetch: () => {
    const firstYear = Math.min(...experience.map((job) => Number(job.startDate.slice(0, 4))));
    return {
      lines: [
        ...LOGO.map((text) => ({ text, tone: 'accent' })),
        '',
        { text: `${firstName}@cv`, tone: 'accent' },
        '-------',
        `OS:       ${about.title}`,
        `Host:     ${currentJob.company}`,
        `Uptime:   ${new Date().getFullYear() - firstYear} years of coding`,
        `Shell:    ${skills.languages.slice(0, 2).join(' / ')}`,
        `Packages: ${Object.values(skills).flat().length} skills`,
        `Location: Scotland 🏴󠁧󠁢󠁳󠁣󠁴󠁿`,
      ],
    };
  },

  pdf: () => ({
    lines: [
      '📄 My CV, ready to save or print:',
      { text: `  ${PDF_FILE}`, href: PDF_URL },
    ],
    achievement: 'pdf',
  }),

  story: () => ({ lines: ['📖 Opening the Story… it starts in 2009.'], action: { open: 'story' } }),

  call: () => ({ lines: ['📞 Someone wants a word… (look at the phone)'], action: { call: true } }),

  sos: () => ({ lines: ['🆘 Calling Emergency Stack Overflow… (look at the phone)'], action: { sos: true } }),

  ls: () => ({ lines: [Object.keys(FILES).join('  ')] }),

  cat: (args) => {
    const name = args[0];
    if (!name) return { lines: [{ text: 'usage: cat <file>', tone: 'error' }] };
    const dir = name.replace(/\/$/, '');
    if (FILES[`${dir}/`] === null) {
      return { lines: [{ text: `cat: ${dir}: Is a directory. Try '${dir}'`, tone: 'error' }] };
    }
    const file = FILES[name];
    return file ? file() : { lines: [{ text: `cat: ${name}: No such file`, tone: 'error' }] };
  },

  cd: () => ({ lines: ["You're already where you need to be 😉"] }),

  open: (args) => {
    const id = args[0]?.toLowerCase();
    if (!APP_IDS.includes(id)) {
      return { lines: [{ text: `usage: open <${APP_IDS.join('|')}>`, tone: 'error' }] };
    }
    return { lines: [`Opening ${id}…`], action: { open: id } };
  },

  date: () => ({
    lines: [new Date().toLocaleString('en-GB', { timeZone: 'Europe/London', dateStyle: 'full', timeStyle: 'short' })],
  }),

  echo: (args) => ({ lines: [args.join(' ')] }),

  theme: (args, { theme } = {}) => {
    const id = args[0]?.toLowerCase();
    if (!id) {
      return {
        lines: [
          'Themes:',
          ...Object.entries(THEMES).map(([key, t]) => ({
            text: `  ${key === theme ? '●' : ' '} ${pad(key, 16)} ${t.name}`,
            tone: key === theme ? 'accent' : 'muted',
          })),
          '',
          { text: "Type 'theme <name>', or 'theme random'.", tone: 'muted' },
        ],
      };
    }
    const keys = Object.keys(THEMES).filter((key) => key !== theme);
    const chosen = id === 'random' ? keys[Math.floor(Math.random() * keys.length)] : id;
    const found = findTheme(chosen);
    if (!found) {
      return { lines: [{ text: `theme: no theme called '${id}'. Type 'theme' to see them all.`, tone: 'error' }] };
    }
    return { lines: [`Theme set to ${found.name} 🎨`], action: { theme: chosen } };
  },

  wallpaper: (args) => {
    const unlocked = unlockedIds();
    const available = WALLPAPERS.filter((w) => !w.secret || unlocked.includes(w.secret));
    const current = loadWallpaper();
    const id = args[0]?.toLowerCase();
    if (!id) {
      return {
        lines: [
          'Wallpapers:',
          ...available.map((w) => ({
            text: `  ${w.id === current ? '●' : ' '} ${pad(w.id, 16)} ${w.name}`,
            tone: w.id === current ? 'accent' : 'muted',
          })),
          ...(available.length < WALLPAPERS.length ? [{ text: '  🔒 one more, for people who follow white rabbits', tone: 'muted' }] : []),
          '',
          { text: "Type 'wallpaper <name>', or 'wallpaper random'. Look at the phone!", tone: 'muted' },
        ],
      };
    }
    const others = available.filter((w) => w.id !== current);
    const chosen = id === 'random' ? others[Math.floor(Math.random() * others.length)] : WALLPAPERS.find((w) => w.id === id);
    if (!chosen) {
      return { lines: [{ text: `wallpaper: no wallpaper called '${id}'. Type 'wallpaper' to see them all.`, tone: 'error' }] };
    }
    if (!available.includes(chosen)) {
      return { lines: [{ text: 'wallpaper: that one is still a secret. Follow the white rabbit 🐇', tone: 'error' }] };
    }
    return { lines: [`Wallpaper set to ${chosen.name} 🖼️  (check the phone)`], action: { wallpaper: chosen.id } };
  },

  appearance: (args) => {
    const id = args[0]?.toLowerCase();
    const current = loadAppearance();
    if (!id) {
      return {
        lines: [
          'Appearance (phone apps):',
          ...APPEARANCES.map((a) => ({
            text: `  ${a.id === current ? '●' : ' '} ${a.id}`,
            tone: a.id === current ? 'accent' : 'muted',
          })),
          '',
          { text: "Type 'appearance light', 'appearance dark' or 'appearance auto'.", tone: 'muted' },
        ],
      };
    }
    const found = APPEARANCES.find((a) => a.id === id);
    if (!found) return { lines: [{ text: `appearance: pick light, dark or auto.`, tone: 'error' }] };
    return { lines: [`${found.icon} Phone apps set to ${found.name.toLowerCase()}.`], action: { appearance: found.id } };
  },

  sound: (args) => toggleFeedback('sounds', 'sound', '🔊', args),
  haptics: (args) => toggleFeedback('haptics', 'haptics', '📳', args),

  achievements: () => {
    const found = unlockedIds();
    return {
      lines: [
        `🏆 ${found.length}/${ACHIEVEMENTS.length} secrets found`,
        '',
        ...ACHIEVEMENTS.map((a) =>
          found.includes(a.id)
            ? { text: `  ✓ ${a.title} — ${a.description}`, tone: 'accent' }
            : { text: `  🔒 ??? — hint: ${a.hint}`, tone: 'muted' },
        ),
      ],
    };
  },

  snake: () => ({ lines: ['Starting snake… 🐍'], action: { game: 'snake' } }),

  play: (args) =>
    args[0]?.toLowerCase() === 'snake'
      ? commands.snake()
      : { lines: [{ text: "usage: play snake (it's the only game in town… for now)", tone: 'error' }] },

  clear: () => ({ lines: [], action: { clear: true } }),

  exit: () => ({ lines: ['Bye 👋'], action: { exit: true } }),
  logout: () => commands.exit(),

  // ----- Hidden commands -----

  sudo: (args) =>
    args.join(' ').toLowerCase().includes('hire')
      ? {
          lines: [{ text: 'Permission granted ✅', tone: 'accent' }, 'Opening Mail…'],
          action: { open: 'mail' },
          achievement: 'hire',
        }
      : {
          lines: [{ text: `${firstName} is not in the sudoers file. This incident will be reported. 🚨`, tone: 'error' }],
          achievement: 'sudo',
        },

  rm: () => ({ lines: [{ text: 'Nice try. 🙃', tone: 'error' }] }),

  gravity: () => ({
    lines: ['🍎 Switching gravity on for the classic CV…'],
    action: { visitClassic: 'gravity' },
  }),

  '8bit': () => ({
    lines: ['👾 Insert coin… switching the classic CV to 8-bit'],
    action: { visitClassic: '8bit' },
  }),

  // "do a barrel roll" and "barrel roll"
  do: (args) =>
    args.join(' ').toLowerCase() === 'a barrel roll'
      ? commands.barrel(['roll'])
      : { lines: [{ text: "do: do what? Try 'help'.", tone: 'error' }] },

  barrel: (args) =>
    args[0]?.toLowerCase() === 'roll'
      ? { lines: ['🌀 Wheeee!'], action: { barrelRoll: true } }
      : { lines: [{ text: 'barrel: of laughs? 🛢️', tone: 'error' }] },

  weather: () => {
    const { current, high, low } = forecast(new Date());
    return {
      lines: [
        `${current.icon}  ${PLACE}: ${current.temp}°, ${current.name.toLowerCase()}. H:${high}° L:${low}°`,
        { text: 'Chance of rain: 100%. Same as always.', tone: 'muted' },
      ],
    };
  },

  coffee: () => ({ lines: ['☕ Brewing… done. Productivity +10%.'], achievement: 'coffee' }),

  hello: () => ({ lines: ["Hi there 👋 Type 'help' to see what I can do."] }),

  vim: () => ({ lines: ["You'd never get out. Let's not risk it."] }),

  konami: () => ({
    lines: [
      { text: '↑ ↑ ↓ ↓ ← → ← → B A', tone: 'accent' },
      'Cheat code accepted. Entering the Matrix… 🐇',
    ],
    action: { cheatCode: true },
  }),
};

commands.hi = commands.hello;
commands.jobs = commands.experience;
commands['?'] = commands.help;
commands.man = commands.help;
commands.commands = commands.help;

export const COMMAND_NAMES = Object.keys(commands);

// Commands worth suggesting when someone makes a typo (not the hidden ones).
const SUGGESTABLE = [...HELP.map(([name]) => name.split(' ')[0]).filter((n) => !n.includes('/')), 'ls', 'cat'];

const distance = (a, b) => {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const tmp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length];
};

const suggestFor = (name) => {
  const best = SUGGESTABLE.map((c) => [c, distance(name, c)]).sort((x, y) => x[1] - y[1])[0];
  return best && best[1] <= 2 ? best[0] : null;
};

/**
 * Run one line of input. `context` holds things some commands need:
 * `history` (for `history`) and `theme` (the current theme, for `theme`).
 */
export const runCommand = (input, context = {}) => {
  const [rawName, ...args] = input.trim().split(/\s+/);
  // "/help" works the same as "help".
  const name = rawName?.toLowerCase().replace(/^\//, '');
  if (!name) return { lines: [] };
  if (name === 'history') {
    return { lines: (context.history ?? []).map((cmd, i) => ({ text: `${String(i + 1).padStart(3)}  ${cmd}`, tone: 'muted' })) };
  }
  const command = commands[name] ?? (name === 'sounds' ? commands.sound : undefined);
  if (command) {
    const result = command(args, context);
    return context.standalone ? forStandalone(name, result) : result;
  }
  const suggestion = suggestFor(name);
  return {
    lines: [
      {
        text: `command not found: ${rawName}. ${suggestion ? `Did you mean '${suggestion}'?` : "Type 'help' to see what's here."}`,
        tone: 'error',
      },
    ],
  };
};

/** Complete a partly typed command (or theme name), if there's exactly one match. */
export const completeCommand = (input) => {
  const themeMatch = input.match(/^(\/?theme\s+)(\S*)$/i);
  if (themeMatch) {
    const options = [...Object.keys(THEMES), 'random'].filter((t) => t.startsWith(themeMatch[2].toLowerCase()));
    return options.length === 1 ? `${themeMatch[1]}${options[0]}` : input;
  }
  const wallpaperMatch = input.match(/^(\/?wallpaper\s+)(\S*)$/i);
  if (wallpaperMatch) {
    const options = [...WALLPAPERS.filter((w) => !w.secret).map((w) => w.id), 'random'].filter((w) =>
      w.startsWith(wallpaperMatch[2].toLowerCase()),
    );
    return options.length === 1 ? `${wallpaperMatch[1]}${options[0]}` : input;
  }
  if (input.includes(' ')) return input;
  const slash = input.startsWith('/') ? '/' : '';
  const typed = input.slice(slash.length).toLowerCase();
  const matches = [...COMMAND_NAMES, 'history'].filter((name) => name.startsWith(typed) && name !== '?');
  return matches.length === 1 ? `${slash}${matches[0]} ` : input;
};
