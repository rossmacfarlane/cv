import { useEffect } from 'react';
import AchievementToasts from '../components/AchievementToasts';
import { unlock } from '../utils/achievements';
import { suggestFor } from './suggest';

const BASE = import.meta.env.BASE_URL;

// GitHub Pages shows this for any address under the site that doesn't exist.
const NotFound = () => {
  const path = decodeURIComponent(window.location.pathname.replace(BASE, '').replace(/\/$/, ''));
  const missing = path || 'that page';
  const suggestion = suggestFor(`${path} ${window.location.hash}`);

  useEffect(() => {
    unlock('lost');
  }, []);

  return (
    <main className="not-found">
      <AchievementToasts />
      <p className="not-found-code" aria-hidden="true">
        404
      </p>
      <h1>This page is still in the backlog.</h1>

      <div className="not-found-term" role="img" aria-label={`Terminal: cd ${missing}, no such file or directory`}>
        <p>
          <span className="prompt">ross@cv:~$</span> cd {missing}
        </p>
        <p className="error">cd: no such file or directory: {missing}</p>
        {suggestion && (
          <p>
            Did you mean <a href={suggestion.href}>{suggestion.label}</a>?
          </p>
        )}
        <p>
          <span className="prompt">ross@cv:~$</span> <span className="cursor" />
        </p>
      </div>

      <nav className="not-found-links" aria-label="Where next">
        <a className="primary" href={BASE}>
          ← The CV
        </a>
        <a href={`${BASE}play/`}>✨ Play mode</a>
      </nav>
    </main>
  );
};

export default NotFound;
