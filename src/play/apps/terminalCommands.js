import { cvData } from '../../data/cvData';
import { formatMonth } from '../utils';

// Each command returns { lines, action }.
// A line is a string, or { text, tone } (tone: 'accent' | 'muted' | 'error' | 'bullet'),
// or { text, href } for a link. `action` lets a command clear the screen,
// open another app, or go home.

const { about, experience, education, skills, projects } = cvData;
const firstName = about.name.split(' ')[0].toLowerCase();
const currentJob = experience.find((job) => job.endDate === 'Present') ?? experience[0];

const year = (date) => (date === 'Present' ? 'now' : date.slice(0, 4));
const pad = (text, width) => text.padEnd(width, ' ');

const LOGO = [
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
  ['contact', 'how to reach me'],
  ['neofetch', 'system info, the fun way'],
  ['open <app>', 'open an app, e.g. open career'],
  ['ls / cat', 'poke around the files'],
  ['history', 'commands you have typed'],
  ['clear', 'clear the screen'],
  ['exit', 'back to the home screen'],
];

const FILES = {
  'about.txt': () => commands.about(),
  'contact.txt': () => commands.contact(),
  'skills.json': () => ({ lines: JSON.stringify(skills, null, 2).split('\n') }),
  'experience/': null,
  'projects/': null,
};

const APP_IDS = ['messages', 'career', 'skills', 'projects', 'school', 'mail'];

const commands = {
  help: () => ({
    lines: [
      'Available commands:',
      ...HELP.map(([name, desc]) => ({ text: `  ${pad(name, 12)} ${desc}`, tone: 'muted' })),
      '',
      { text: 'There are a few hidden ones too 👀', tone: 'accent' },
    ],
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

  clear: () => ({ lines: [], action: { clear: true } }),

  exit: () => ({ lines: ['Bye 👋'], action: { exit: true } }),

  // ----- Hidden commands -----

  sudo: (args) =>
    args.join(' ').toLowerCase().includes('hire')
      ? {
          lines: [{ text: 'Permission granted ✅ Opening Mail…', tone: 'accent' }],
          action: { open: 'mail' },
        }
      : { lines: [{ text: `${firstName} is not in the sudoers file. This incident will be reported. 🚨`, tone: 'error' }] },

  rm: () => ({ lines: [{ text: 'Nice try. 🙃', tone: 'error' }] }),

  coffee: () => ({ lines: ['☕ Brewing… done. Productivity +10%.'] }),

  hello: () => ({ lines: ["Hi there 👋 Type 'help' to see what I can do."] }),

  vim: () => ({ lines: ["You'd never get out. Let's not risk it."] }),
};

commands.hi = commands.hello;
commands.jobs = commands.experience;

export const COMMAND_NAMES = Object.keys(commands);

/** Run one line of input. `history` is only needed for the `history` command. */
export const runCommand = (input, history = []) => {
  const [rawName, ...args] = input.trim().split(/\s+/);
  const name = rawName?.toLowerCase();
  if (!name) return { lines: [] };
  if (name === 'history') {
    return { lines: history.map((cmd, i) => ({ text: `${String(i + 1).padStart(3)}  ${cmd}`, tone: 'muted' })) };
  }
  const command = commands[name];
  return command
    ? command(args)
    : { lines: [{ text: `command not found: ${rawName}. Type 'help' to see what's here.`, tone: 'error' }] };
};

/** Complete a partly typed command name, if there's exactly one match. */
export const completeCommand = (input) => {
  if (input.includes(' ')) return input;
  const matches = [...COMMAND_NAMES, 'history'].filter((name) => name.startsWith(input.toLowerCase()));
  return matches.length === 1 ? `${matches[0]} ` : input;
};
