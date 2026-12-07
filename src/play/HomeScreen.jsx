import { cvData } from '../data/cvData';
import { getAssetUrl } from '../utils/logoUtils';

const firstYear = Math.min(...cvData.experience.map((job) => Number(job.startDate.slice(0, 4))));
const currentJob = cvData.experience.find((job) => job.endDate === 'Present');

const AppIcon = ({ app, onOpen, badge }) => (
  <button type="button" className="app-icon" onClick={() => onOpen(app.id)}>
    <span
      className={`app-icon-tile ${app.textIcon ? 'text-icon' : ''}`}
      style={{ background: `linear-gradient(145deg, ${app.colors[0]}, ${app.colors[1]})` }}
      aria-hidden="true"
    >
      {app.icon}
      {badge ? <span className="app-badge">{badge}</span> : null}
    </span>
    <span className="app-icon-label">{app.name}</span>
  </button>
);

const HomeScreen = ({ apps, onOpen, unread, classicUrl, hidden }) => {
  const { about } = cvData;
  const photo = getAssetUrl(about.profilePicture);
  const dockIds = ['messages', 'mail'];
  const gridApps = apps.filter((app) => !dockIds.includes(app.id));
  const dockApps = apps.filter((app) => dockIds.includes(app.id));

  return (
    <div className={`home-screen ${hidden ? 'behind' : ''}`} aria-hidden={hidden}>
      <button type="button" className="widget" onClick={() => onOpen('messages')}>
        {photo && <img src={photo} alt="" className="widget-photo" />}
        <span className="widget-text">
          <strong>{about.name}</strong>
          <span>{about.title}{currentJob ? ` @ ${currentJob.company}` : ''}</span>
          <span className="widget-meta">📍 Dunfermline · 🌦️ probably drizzle · coding since {firstYear}</span>
        </span>
      </button>

      <div className="app-grid">
        {gridApps.map((app) => (
          <AppIcon key={app.id} app={app} onOpen={onOpen} />
        ))}
      </div>

      <nav className="dock" aria-label="Dock">
        {dockApps.map((app) => (
          <AppIcon key={app.id} app={app} onOpen={onOpen} badge={app.id === 'messages' && unread ? 1 : 0} />
        ))}
        <a className="app-icon" href={classicUrl}>
          <span className="app-icon-tile" style={{ background: 'linear-gradient(145deg, #e5e7eb, #9ca3af)' }} aria-hidden="true">
            📄
          </span>
          <span className="app-icon-label">Classic CV</span>
        </a>
      </nav>
    </div>
  );
};

export default HomeScreen;
