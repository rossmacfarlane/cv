// The recruiter's phone interview (CallOverlay). Everything about the job
// comes from cvData, so it stays up to date.

import { cvData } from '../data/cvData';
import { yearsBetween } from '../utils/dates';

const { about, experience, coreSkills } = cvData;
const firstName = about.name.split(' ')[0];
const current = experience.find((job) => job.endDate === 'Present') ?? experience[0];
const firstJob = experience.reduce((a, b) => (a.startDate < b.startDate ? a : b));
const years = yearsBetween(firstJob.startDate, 'Present');

export const CALLER = { name: 'Jamie (Recruiter)', company: 'Talent Rockets 🚀', label: 'mobile · Possibly a recruiter' };

// Each step: what the recruiter says, then the answers to choose from.
// `reply` is the recruiter's reaction to that answer.
export const SCRIPT = [
  {
    say: `Hi, is that ${firstName}? It's Jamie from Talent Rockets. Have you got five minutes?`,
    answers: [
      { text: 'Go on then', reply: 'Brilliant, I’ll be quick.' },
      { text: "I'm updating my CV, funnily enough", reply: 'Perfect timing, then!' },
    ],
  },
  {
    say: 'So, tell me a bit about yourself.',
    answers: [
      {
        text: `I'm a ${about.title} at ${current.company}, ${years} years into my career.`,
        reply: 'Love that. Very senior.',
      },
      { text: 'Have you seen my CV? It has Snake in it.', reply: 'I… have now. Very impressive.' },
    ],
  },
  {
    say: "What's your biggest strength?",
    answers: coreSkills.slice(0, 3).map((skill) => ({
      text: skill,
      reply: `${skill}! The client literally just asked about that.`,
    })),
  },
  {
    say: 'And your biggest weakness?',
    answers: [
      { text: 'I leave very thorough code review comments', reply: 'Honestly, that sounds like a strength.' },
      { text: 'The Scottish weather', reply: 'Fair. I checked the forecast. It’s drizzle.' },
    ],
  },
  {
    say: 'What are you looking for next?',
    answers: [
      about.lookingFor && { text: about.lookingFor, reply: 'That’s exactly what this is!' },
      { text: 'A great team and hard problems', reply: 'Say no more.' },
      { text: 'Somewhere with decent coffee', reply: 'Oat milk on tap. I checked.' },
    ].filter(Boolean),
  },
  {
    say: 'Salary expectations?',
    answers: [
      { text: "Let's talk about the role first", reply: 'A pro. Noted.' },
      { text: 'Yes', reply: '…Great answer, actually.' },
    ],
  },
];

export const GOODBYE = `Amazing. I'll pass you straight to the hiring manager. What's the best way to reach you, ${firstName}?`;

export const CONTACT = { email: about.email, linkedin: about.linkedin };
