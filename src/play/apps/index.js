import Messages from './Messages';
import Career from './Career';
import Skills from './Skills';
import Projects from './Projects';
import School from './School';
import Mail from './Mail';

// Every app on the home screen. `colors` sets the icon's gradient.
export const APPS = [
  { id: 'messages', name: 'Messages', icon: '💬', colors: ['#34d399', '#059669'], component: Messages },
  { id: 'career', name: 'Career', icon: '💼', colors: ['#818cf8', '#4f46e5'], component: Career },
  { id: 'skills', name: 'Skills', icon: '🧠', colors: ['#f472b6', '#db2777'], component: Skills },
  { id: 'projects', name: 'Projects', icon: '🚀', colors: ['#fbbf24', '#ea580c'], component: Projects },
  { id: 'school', name: 'School', icon: '🎓', colors: ['#38bdf8', '#0369a1'], component: School },
  { id: 'mail', name: 'Mail', icon: '✉️', colors: ['#60a5fa', '#2563eb'], component: Mail },
];

export const findApp = (id) => APPS.find((app) => app.id === id) ?? null;
