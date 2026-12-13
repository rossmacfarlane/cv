import { cvData } from '../../data/cvData';

// "Choose your own path": the real career, one decision at a time.
// The real choice at each step is what actually happened (from the CV).
// Every other choice leads to an alternate-timeline ending, then you can
// rewind and try again. The jokes are about tech, not about anyone real.

const job = (company) => cvData.experience.find((j) => j.company === company);
const year = (date) => (date === 'Present' ? 'now' : date.slice(0, 4));
const where = (company) => {
  const j = job(company);
  return j ? `${year(j.startDate)} · ${company}` : '';
};
const degree = cvData.education[0];
const firstYear = Math.min(...cvData.experience.map((j) => Number(j.startDate.slice(0, 4))));

export const START = 'uni';

export const NODES = {
  uni: {
    chapter: `2009 · ${degree.institution}`,
    text: [
      `It's 2009. You're studying ${degree.field} at ${degree.institution}, with one year to go.`,
      "Summer's coming. A company needs a new website built from the ground up, and a database that does more than it does now.",
    ],
    choices: [
      { label: 'Take the job and build it', to: 'locums' },
      { label: "It's summer. Have a long lie-in", to: 'end-liein' },
    ],
  },

  locums: {
    chapter: where('MP Locums'),
    text: [
      'You build the new website from scratch, get it climbing the search results, and teach the database some new tricks.',
      'Then an email: a company wants interactive web apps built in Flex and ActionScript. Flash is on half the web. What could go wrong?',
    ],
    choices: [
      { label: 'Learn Flex and build the apps', to: 'flex' },
      { label: 'Bet your whole career on Flash', to: 'end-flash' },
    ],
  },

  flex: {
    chapter: where('TomRauch.com'),
    text: [
      "You build interactive web apps in Flex. It's fun, and very shiny.",
      `Then it's June 2010. You graduate with a ${degree.degree} in ${degree.field}, final-year project in mobile apps. A software company in Glasgow wants a consultant and developer: C#, ASP.NET and Oracle, plus trips to customer sites around the world.`,
    ],
    choices: [
      { label: 'Stay at uni for a PhD on semicolons', to: 'end-phd' },
      { label: 'Pack a suitcase and say yes', to: 'credosoft' },
    ],
  },

  credosoft: {
    chapter: where('Credosoft'),
    text: [
      'You write C# WinForms apps, Windows services and ASP.NET, with a lot of Oracle PL/SQL underneath.',
      'You also work as a consultant and trainer at customer sites around the world, so your suitcase gets plenty of use.',
      'Two years in, a pet insurance company in England is hiring developers for its desktop software.',
    ],
    choices: [
      { label: 'Head south to Aylesbury', to: 'agria' },
      { label: 'Write one stored procedure to rule them all', to: 'end-plsql' },
    ],
  },

  agria: {
    chapter: where('Agria Pet Insurance'),
    text: [
      'Policies, claims, C#, C++ and SQL Server. You hunt down system faults, ship fixes and work closely with the people who use the software every day.',
      "Then Scotland calls. A company in East Kilbride is building iOS and Android apps, and it's 2014: everyone has a phone in their pocket.",
    ],
    choices: [
      { label: 'Stick with desktop. Grey buttons are timeless', to: 'end-winforms' },
      { label: 'Go mobile', to: 'ideagen' },
    ],
  },

  ideagen: {
    chapter: where('Ideagen PLC'),
    text: [
      'You build cross-platform iOS and Android apps with Appcelerator Titanium and Alloy, talk to REST APIs, and write tests with Jasmine.',
      'Stand-ups, sprints and retros become part of the week.',
      'In 2017 FanDuel in Edinburgh is hiring an Android engineer. Its sportsbook apps are used by millions of people.',
    ],
    choices: [
      { label: 'Join FanDuel', to: 'fanduel' },
      { label: 'Write your own cross-platform framework instead', to: 'end-framework' },
    ],
  },

  fanduel: {
    chapter: where('FanDuel'),
    text: [
      'You build Android features in Kotlin and Java, hooked up to APIs and third-party SDKs, for apps where a slow screen means unhappy customers.',
      'The team starts looking at React Native, so one codebase can power both the iOS and Android apps.',
    ],
    choices: [
      { label: 'Help the team move to React Native', to: 'senior' },
      { label: 'Rewrite everything in Kotlin. Twice', to: 'end-rewrite' },
    ],
  },

  senior: {
    chapter: '2019 · FanDuel',
    text: [
      'React Native it is. As a Senior engineer you ship big features end to end, from design to the App Store and Google Play.',
      'You help build shared components and architecture, and you chase down performance problems with a profiler.',
      'In 2022 you become a Staff engineer, making architecture decisions for the shared codebase and supporting the engineers around you.',
      "One day a new junior developer joins the team. It's their first job. It's 2009 all over again, for someone else.",
    ],
    choices: [
      { label: 'Open a café with React-logo latte art', to: 'end-cafe' },
      { label: 'Help them get started', to: 'end-real' },
    ],
  },

  // ----- Endings -----

  'end-real': {
    ending: { id: 'real', icon: '🏁', title: 'The real ending' },
    text: [
      `And that's how it actually happened: ${cvData.about.title} at FanDuel, after more than ${new Date().getFullYear() - firstYear} years of building software.`,
      "The story isn't finished, though. The next chapter might have your company in it.",
    ],
  },
  'end-liein': {
    ending: { id: 'liein', icon: '😴', title: 'The long lie-in' },
    text: [
      'You wake up in September, well rested. Someone else built the website.',
      'Still, it was a very good lie-in.',
    ],
    rewind: 'uni',
  },
  'end-flash': {
    ending: { id: 'flash', icon: '💥', title: 'Flash in the pan' },
    text: [
      'You become the best Flash developer in the world. Then phones stop running Flash, browsers follow, and at the end of 2020 it is switched off for good.',
      'Your masterpiece is now a very expensive screenshot.',
    ],
    rewind: 'locums',
  },
  'end-phd': {
    ending: { id: 'phd', icon: '🎓', title: 'Dr Semicolon' },
    text: [
      'Six years and 300 pages later, you prove beyond doubt that semicolons in JavaScript are optional. Nobody agrees.',
      'It is a different CV.',
    ],
    rewind: 'flex',
  },
  'end-plsql': {
    ending: { id: 'plsql', icon: '🗄️', title: 'The stored procedure' },
    text: [
      "Your stored procedure is 4,000 lines long and runs the entire company. You're the only person who understands it.",
      'They can never let you leave. Ever.',
    ],
    rewind: 'credosoft',
  },
  'end-winforms': {
    ending: { id: 'winforms', icon: '🪟', title: 'WinForms forever' },
    text: [
      'Somewhere, a grey button with a 3D border is waiting to be clicked. You are very good at making it.',
      'Your phone buzzes. You ignore it, out of principle.',
    ],
    rewind: 'agria',
  },
  'end-framework': {
    ending: { id: 'framework', icon: '🧪', title: 'Yet another framework' },
    text: [
      'You build your own cross-platform framework. It has 3 stars on GitHub. Two are yours: you made a second account.',
      'Then a new JavaScript framework comes out. And another.',
    ],
    rewind: 'ideagen',
  },
  'end-rewrite': {
    ending: { id: 'rewrite', icon: '🔁', title: 'The great rewrite' },
    text: [
      'Eighteen months later the rewrite is nearly done, so you start the rewrite of the rewrite.',
      "The release date is 'soon'. It has been 'soon' since 2018.",
    ],
    rewind: 'fanduel',
  },
  'end-cafe': {
    ending: { id: 'cafe', icon: '☕', title: 'Flat white' },
    text: [
      'The latte art is excellent. The Wi-Fi password is a regular expression.',
      'You still debug the card reader every morning, for old times’ sake.',
    ],
    rewind: 'senior',
  },
};

// The real path, in order, for the progress dots.
export const CHAPTERS = ['uni', 'locums', 'flex', 'credosoft', 'agria', 'ideagen', 'fanduel', 'senior'];

export const ENDINGS = Object.values(NODES)
  .filter((n) => n.ending)
  .map((n) => n.ending);
