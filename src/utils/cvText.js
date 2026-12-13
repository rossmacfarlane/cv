// The whole CV as plain text, for terminals: served as cv.txt (so
// `curl -s https://rossmacfarlane.github.io/cv/cv.txt` works) and printed by
// `cat cv.txt` in the terminal versions. Plain JavaScript with no browser or
// Vite features, because the build runs it in Node too.

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const month = (date) => {
  if (date === 'Present') return 'Present';
  const [y, m] = date.split('-').map(Number);
  return `${MONTHS[m - 1]} ${y}`;
};

const range = (start, end) => `${month(start)} – ${month(end)}`;

/** Wrap text to `width` columns, starting each line with `indent`. */
const wrap = (text, width, indent = '', hanging = indent) => {
  const lines = [];
  let line = indent;
  for (const word of text.split(/\s+/)) {
    const prefix = lines.length ? hanging : indent;
    if (line.length > prefix.length && line.length + 1 + word.length > width) {
      lines.push(line);
      line = hanging + word;
    } else {
      line += (line.length > prefix.length ? ' ' : '') + word;
    }
  }
  lines.push(line);
  return lines;
};

const heading = (title, width) => ['', title.toUpperCase(), '─'.repeat(Math.min(width, 40))];

const bullets = (items, width, indent) => items.flatMap((item) => wrap(item, width, `${indent}• `, `${indent}  `));

const prettyUrl = (url) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

/** The CV as an array of plain-text lines. */
export const cvTextLines = ({ about, experience, education, projects, skills }, width = 78) => {
  const out = [about.name.toUpperCase(), `${about.title} · ${about.location}`, ''];
  out.push(`  Email     ${about.email}`);
  if (about.linkedin) out.push(`  LinkedIn  ${prettyUrl(about.linkedin)}`);
  if (about.github) out.push(`  GitHub    ${prettyUrl(about.github)}`);
  out.push('  Web       rossmacfarlane.github.io/cv');

  out.push(...heading('About', width), ...wrap(about.summary, width));

  out.push(...heading('Experience', width));
  experience.forEach((job, i) => {
    if (i) out.push('');
    out.push(`${job.position} · ${job.company}`, `${range(job.startDate, job.endDate)} · ${job.location}`);
    if (job.description) out.push(...wrap(job.description, width, '  '));
    if (job.roles?.length) {
      job.roles.forEach((role) => {
        out.push('', `  ${role.position} (${range(role.startDate, role.endDate)})`);
        if (role.achievements?.length) out.push(...bullets(role.achievements, width, '    '));
      });
    } else if (job.achievements?.length) {
      out.push(...bullets(job.achievements, width, '  '));
    }
  });

  out.push(...heading('Skills', width));
  const labelWidth = Math.max(...Object.keys(skills).map((k) => k.length)) + 2;
  Object.entries(skills).forEach(([group, list]) => {
    const label = `${group[0].toUpperCase()}${group.slice(1)}`.padEnd(labelWidth);
    out.push(...wrap(list.join(', '), width, label, ' '.repeat(labelWidth)));
  });

  out.push(...heading('Projects', width));
  projects.forEach((project, i) => {
    if (i) out.push('');
    out.push(project.name, ...wrap(project.description, width, '  '));
    if (project.url) out.push(`  ${prettyUrl(project.url)}`);
  });

  out.push(...heading('Education', width));
  education.forEach((ed) => {
    const degree = [ed.degree, ed.field].filter(Boolean).join(' ');
    out.push(`${degree} · ${ed.institution}`, `${range(ed.startDate, ed.endDate)} · ${ed.location}`);
    if (ed.description) out.push(...wrap(ed.description, width, '  '));
  });

  out.push(
    '',
    '─'.repeat(Math.min(width, 40)),
    'More versions:',
    '  rossmacfarlane.github.io/cv            the CV',
    '  rossmacfarlane.github.io/cv/play       a pretend phone',
    '  rossmacfarlane.github.io/cv/terminal   all terminal, no mouse needed',
  );
  return out;
};

export const cvText = (data, width) => `${cvTextLines(data, width).join('\n')}\n`;
