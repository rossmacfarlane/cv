import { useCallback, useEffect, useRef, useState } from 'react';
import { APPS, findApp } from './apps';
import LockScreen from './LockScreen';
import HomeScreen from './HomeScreen';
import StatusBar from './StatusBar';
import { useClock } from './useClock';

const CLASSIC_URL = import.meta.env.BASE_URL;

// The open app lives in the URL hash (e.g. #career), so the browser back
// button closes it and links can open an app directly.
const appFromHash = () => findApp(window.location.hash.slice(1))?.id ?? null;

const PlayApp = () => {
  const now = useClock();
  const [appId, setAppId] = useState(appFromHash);
  const [locked, setLocked] = useState(() => !appFromHash());
  const [unread, setUnread] = useState(true);
  const pushedHash = useRef(false);

  useEffect(() => {
    const onHashChange = () => setAppId(appFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const openApp = useCallback((id) => {
    if (id === 'messages') setUnread(false);
    pushedHash.current = true;
    window.location.hash = id;
  }, []);

  const goHome = useCallback(() => {
    if (pushedHash.current) {
      pushedHash.current = false;
      window.history.back();
    } else {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      setAppId(null);
    }
  }, []);

  useEffect(() => {
    if (!appId) return undefined;
    const onKey = (e) => e.key === 'Escape' && goHome();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [appId, goHome]);

  const app = findApp(appId);
  const AppComponent = app?.component;

  return (
    <div className="play-page">
      <aside className="play-aside">
        <p className="play-aside-title">Ross MacFarlane</p>
        <p>The fun version of my CV. Unlock the phone and have a look around.</p>
        <a href={CLASSIC_URL}>← Back to the classic CV</a>
      </aside>

      <div className="phone">
        <div className="phone-island" aria-hidden="true" />
        <div className="phone-screen">
          <StatusBar now={now} />

          {locked ? (
            <LockScreen now={now} onUnlock={() => setLocked(false)} />
          ) : (
            <HomeScreen
              apps={APPS}
              onOpen={openApp}
              unread={unread}
              classicUrl={CLASSIC_URL}
              hidden={Boolean(app)}
            />
          )}

          {!locked && app && (
            <section className="app-window" aria-label={app.name} key={app.id}>
              <header className="app-header">
                <button type="button" className="app-back" onClick={goHome}>
                  ‹ Home
                </button>
                <h1 className="app-title">{app.name}</h1>
                <span className="app-header-spacer" />
              </header>
              <div className="app-body">
                <AppComponent openApp={openApp} goHome={goHome} />
              </div>
            </section>
          )}

          {!locked && app && (
            <button type="button" className="home-indicator" onClick={goHome} aria-label="Go to home screen" />
          )}
        </div>
      </div>
    </div>
  );
};

export default PlayApp;
