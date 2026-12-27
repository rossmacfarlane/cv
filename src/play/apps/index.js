import { lazy } from 'react';
import Messages from './Messages';
import Career from './Career';
import Skills from './Skills';
import Projects from './Projects';
import School from './School';
import Mail from './Mail';
import Terminal from './Terminal';
import Trophies from './Trophies';
import Settings from './Settings';
import Phone from './Phone';

// The bigger, less-visited apps load only when opened, to keep Play mode's
// first load small.
const Story = lazy(() => import('./Story'));
const MapApp = lazy(() => import('./Map'));
const Photos = lazy(() => import('./Photos'));
const Music = lazy(() => import('./Music'));
const Weather = lazy(() => import('./Weather'));

// Every app on the home screen. `colors` sets the icon's gradient;
// `textIcon` shows the icon as text rather than an emoji; `laptop` opens
// the app on the fake laptop instead of the phone; `fullBleed` lets the app
// fill the screen edge to edge.
export const APPS = [
  { id: 'messages', name: 'Messages', icon: '💬', colors: ['#34d399', '#059669'], component: Messages },
  { id: 'career', name: 'Career', icon: '💼', colors: ['#818cf8', '#4f46e5'], component: Career },
  { id: 'skills', name: 'Skills', icon: '🧠', colors: ['#f472b6', '#db2777'], component: Skills },
  { id: 'projects', name: 'Projects', icon: '🚀', colors: ['#fbbf24', '#ea580c'], component: Projects },
  { id: 'school', name: 'School', icon: '🎓', colors: ['#38bdf8', '#0369a1'], component: School },
  { id: 'terminal', name: 'Terminal', icon: '>_', textIcon: true, laptop: true, colors: ['#374151', '#030712'], component: Terminal },
  { id: 'map', name: 'Map', icon: '🗺️', fullBleed: true, colors: ['#4ade80', '#15803d'], component: MapApp },
  { id: 'photos', name: 'Photos', icon: '🌄', fullBleed: true, colors: ['#fdba74', '#db2777'], component: Photos },
  { id: 'music', name: 'Music', icon: '🎧', colors: ['#f472b6', '#9333ea'], component: Music },
  { id: 'weather', name: 'Weather', icon: '🌧️', fullBleed: true, colors: ['#94a3b8', '#475569'], component: Weather },
  { id: 'story', name: 'Story', icon: '📖', colors: ['#fb7185', '#be123c'], component: Story },
  { id: 'trophies', name: 'Trophies', icon: '🏆', colors: ['#fcd34d', '#b45309'], component: Trophies },
  { id: 'settings', name: 'Settings', icon: '⚙️', colors: ['#9ca3af', '#4b5563'], component: Settings },
  { id: 'phone', name: 'Phone', icon: '📞', colors: ['#4ade80', '#16a34a'], component: Phone },
  { id: 'mail', name: 'Mail', icon: '✉️', colors: ['#60a5fa', '#2563eb'], component: Mail },
];

export const findApp = (id) => APPS.find((app) => app.id === id) ?? null;
