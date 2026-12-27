import { cvData } from '../data/cvData';
import { useEffect, useState } from 'react';
import { getAssetUrl } from '../utils/logoUtils';
import { unlock } from '../utils/achievements';
import { useLongPress } from './useLongPress';

const firstYear = Math.min(...cvData.experience.map((job) => Number(job.startDate.slice(0, 4))));
const currentJob = cvData.experience.find((job) => job.endDate === 'Present');

const yearsCoding = new Date().getFullYear() - firstYear;

// The back of the profile widget (hold it to flip).
const NUMBERS = [
  { value: yearsCoding, label: 'years coding' },
  { value: new Set(cvData.experience.map((job) => job.company)).size, label: 'companies' },
  { value: new Set(Object.values(cvData.skills).flat()).size, label: 'technologies' },
  { value: '∞', label: 'cups of coffee' },
];

// What "deleting" each app says, in jiggle mode.
const REFUSALS = {
  career: `${yearsCoding} years of work. It's staying.`,
  skills: "Skills can't be uninstalled. Believe me, I've tried to forget Flex.",
  terminal: "rm: cannot remove 'Terminal': Permission denied",
  trophies: "But you've worked so hard on those.",
  settings: 'Then how would you change it back?',
  messages: "I'd miss our chats.",
  mail: 'Then how would you offer me a job?',
  phone: 'Then how would a recruiter reach you?',
};
const refusalFor = (app) => REFUSALS[app.id] ?? 'This app is load-bearing. Better leave it.';

const AppIcon = ({ app, onOpen, badge, jiggling, onJiggle, onRemove, index }) => {
  const press = useLongPress(onJiggle);
  return (
    <div className="app-icon-wrap" style={{ '--jiggle-delay': `${(index % 3) * -0.09}s` }}>
      <button
        type="button"
        className="app-icon"
        onClick={() => !jiggling && onOpen(app.id)}
        aria-disabled={jiggling || undefined}
        {...press}
      >
        <span
          className={`app-icon-tile ${app.textIcon ? 'text-icon' : ''}`}
          style={{ background: `linear-gradient(145deg, ${app.colors[0]}, ${app.colors[1]})` }}
          aria-hidden="true"
        >
          {app.icon}
          {badge && !jiggling ? <span className="app-badge">{badge}</span> : null}
        </span>
        <span className="app-icon-label">{app.name}</span>
      </button>
      {jiggling && (
        <button type="button" className="app-remove" onClick={() => onRemove(app)} aria-label={`Remove ${app.name}`}>
          −
        </button>
      )}
    </div>
  );
};

// iPhone-style "Remove app?" alert, which never actually removes anything.
const RemoveAlert = ({ app, onClose }) => {
  const [refused, setRefused] = useState(false);
  return (
    <div className="phone-alert-backdrop" onClick={onClose}>
      <div className="phone-alert" role="alertdialog" aria-labelledby="remove-title" onClick={(e) => e.stopPropagation()}>
        {refused ? (
          <>
            <p id="remove-title" className="phone-alert-title">Nice try 🙅</p>
            <p className="phone-alert-body">{refusalFor(app)}</p>
            <div className="phone-alert-buttons">
              <button type="button" onClick={onClose} autoFocus>
                OK
              </button>
            </div>
          </>
        ) : (
          <>
            <p id="remove-title" className="phone-alert-title">Remove “{app.name}”?</p>
            <p className="phone-alert-body">This will make the CV noticeably less fun.</p>
            <div className="phone-alert-buttons">
              <button type="button" onClick={onClose}>
                Cancel
              </button>
              <button type="button" className="danger" onClick={() => setRefused(true)} autoFocus>
                Remove
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const HomeScreen = ({ apps, onOpen, unread, classicUrl, hidden }) => {
  const { about } = cvData;
  const photo = getAssetUrl(about.profilePicture);
  const dockIds = ['phone', 'messages', 'mail'];
  const gridApps = apps.filter((app) => !dockIds.includes(app.id));
  const dockApps = dockIds.map((id) => apps.find((app) => app.id === id)).filter(Boolean);

  // Jiggle mode: hold an app (or right-click it) to make them all wiggle.
  const [jiggling, setJiggling] = useState(false);
  const [removing, setRemoving] = useState(null);
  const startJiggle = () => {
    setJiggling(true);
    unlock('jiggle');
  };
  const stopJiggle = () => {
    setJiggling(false);
    setRemoving(null);
  };

  useEffect(() => {
    if (!jiggling) return undefined;
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      if (removing) setRemoving(null);
      else setJiggling(false);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [jiggling, removing]);

  // Hold the profile widget to flip it over.
  const [flipped, setFlipped] = useState(false);
  const widgetPress = useLongPress(() => {
    setFlipped((f) => !f);
    unlock('flip');
  });

  const iconProps = { onOpen, jiggling, onJiggle: startJiggle, onRemove: setRemoving };

  return (
    <div
      className={`home-screen ${hidden ? 'behind' : ''} ${jiggling ? 'jiggling' : ''}`}
      aria-hidden={hidden}
      onClick={(e) => jiggling && !e.target.closest('.app-icon-wrap, .phone-alert-backdrop, .jiggle-done') && stopJiggle()}
    >
      {jiggling && (
        <button type="button" className="jiggle-done" onClick={stopJiggle}>
          Done
        </button>
      )}

      <button
        type="button"
        className={`widget ${flipped ? 'flipped' : ''}`}
        onClick={() => (flipped ? setFlipped(false) : onOpen('messages'))}
        aria-label={flipped ? `${about.name} in numbers. Tap to flip back.` : undefined}
        {...widgetPress}
      >
        <span className="widget-face widget-front" aria-hidden={flipped}>
          {photo && <img src={photo} alt="" className="widget-photo" />}
          <span className="widget-text">
            <strong>{about.name}</strong>
            <span>{about.title}{currentJob ? ` @ ${currentJob.company}` : ''}</span>
            <span className="widget-meta">📍 Dunfermline · 🌦️ probably drizzle · coding since {firstYear}</span>
          </span>
        </span>
        <span className="widget-face widget-back" aria-hidden={!flipped}>
          {NUMBERS.map((n) => (
            <span key={n.label} className="widget-number">
              <strong>{n.value}</strong>
              <span>{n.label}</span>
            </span>
          ))}
        </span>
      </button>

      <div className="app-grid">
        {gridApps.map((app, i) => (
          <AppIcon key={app.id} app={app} index={i} {...iconProps} />
        ))}
      </div>

      <nav className="dock" aria-label="Dock">
        {dockApps.map((app, i) => (
          <AppIcon key={app.id} app={app} index={i + 1} badge={app.id === 'messages' && unread ? 1 : 0} {...iconProps} />
        ))}
        <div className="app-icon-wrap" style={{ '--jiggle-delay': '-0.18s' }}>
          <a className="app-icon" href={classicUrl} onClick={(e) => jiggling && e.preventDefault()}>
            <span className="app-icon-tile" style={{ background: 'linear-gradient(145deg, #e5e7eb, #9ca3af)' }} aria-hidden="true">
              📄
            </span>
            <span className="app-icon-label">Classic CV</span>
          </a>
        </div>
      </nav>

      {removing && <RemoveAlert app={removing} onClose={() => setRemoving(null)} />}
    </div>
  );
};

export default HomeScreen;
