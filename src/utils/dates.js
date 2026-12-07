// Date helpers for the CV. Dates in cvData look like "2017-08" or "Present".

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Worked out once when the page loads.
export const NOW = new Date();

const toMonths = (date) => {
  if (!date || date === 'Present') return NOW.getFullYear() * 12 + NOW.getMonth();
  const [year, month] = date.split('-').map(Number);
  return year * 12 + (month - 1);
};

/** "2017-08" → "Aug 2017" */
export const formatMonth = (date) => {
  if (!date || date === 'Present') return 'Present';
  const [year, month] = date.split('-');
  return `${MONTHS[Number(month) - 1]} ${year}`;
};

export const formatRange = (start, end) => `${formatMonth(start)} – ${formatMonth(end)}`;

/** Whole years between two dates (or until now). */
export const yearsBetween = (start, end) => Math.floor((toMonths(end) - toMonths(start)) / 12);

/** LinkedIn-style length: "4 yrs 6 mos". Counts the first and last month. */
export const formatDuration = (start, end) => {
  const total = toMonths(end) - toMonths(start) + 1;
  const years = Math.floor(total / 12);
  const months = total % 12;
  const parts = [];
  if (years) parts.push(`${years} yr${years > 1 ? 's' : ''}`);
  if (months) parts.push(`${months} mo${months > 1 ? 's' : ''}`);
  return parts.join(' ');
};

export const yearOf = (date) => (date === 'Present' ? NOW.getFullYear() : Number(date.slice(0, 4)));
