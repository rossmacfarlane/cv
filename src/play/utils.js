import { cvData } from '../data/cvData';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const parseDate = (value) => {
  if (!value || value === 'Present') return new Date();
  const [year, month] = value.split('-').map(Number);
  return new Date(year, (month || 1) - 1);
};

export const formatMonth = (value) => {
  if (!value || value === 'Present') return 'Now';
  const [year, month] = value.split('-').map(Number);
  return month ? `${MONTHS[month - 1]} ${year}` : String(year);
};

export const formatRange = (start, end) => `${formatMonth(start)} – ${formatMonth(end)}`;

export const formatDuration = (start, end) => {
  const from = parseDate(start);
  const to = parseDate(end);
  const months = Math.max(1, (to.getFullYear() - from.getFullYear()) * 12 + to.getMonth() - from.getMonth());
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const parts = [];
  if (years) parts.push(`${years} yr${years > 1 ? 's' : ''}`);
  if (rest) parts.push(`${rest} mo`);
  return parts.join(' ');
};

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Where a skill was used, across jobs and projects. */
export const whereUsed = (skill) => {
  const match = (list = []) => list.some((t) => t.toLowerCase() === skill.toLowerCase());
  return {
    jobs: cvData.experience.filter((job) => match(job.technologies)),
    projects: cvData.projects.filter((project) => match(project.technologies)),
  };
};

/** A stable colour for a string, so cards keep the same colour between visits. */
export const hueFor = (text) => {
  let hash = 0;
  for (const char of text) hash = (hash * 31 + char.charCodeAt(0)) % 360;
  return hash;
};
