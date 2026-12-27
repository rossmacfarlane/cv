import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { APPS, findApp } from './apps';
import LockScreen from './LockScreen';
import HomeScreen from './HomeScreen';
import StatusBar from './StatusBar';
import { useClock } from './useClock';
import Laptop from './Laptop';
import Cable from './Cable';
import ConnectedScreen from './ConnectedScreen';
import { useKonami } from '../utils/useKonami';
import { saveTheme } from './apps/terminalThemes';
import AchievementToasts from '../components/AchievementToasts';
import { addProgress, checkNightOwl, unlock } from '../utils/achievements';
import { useWallpaper } from './wallpapers';
import { useAppearance } from './appearance';
import { feedback, loadFeedback, setFeedback } from './feedback';
import { SideButtons, VolumeHud } from './SideButtons';
import SosOverlay from './SosOverlay';
import CallOverlay from './CallOverlay';
import { loadLastCall, saveLastCall } from './callStore';
import { track } from '../utils/analytics';

const CLASSIC_URL = import.meta.env.BASE_URL;

// The open app lives in the URL hash (e.g. #career), so the browser back
// button closes it and links can open an app directly.
const appFromHash = () => findApp(window.location.hash.slice(1))?.id ?? null;

// The classic site's Konami code sends people here with `?konami`.
const cameFromKonami = () => new URLSearchParams(window.location.search).has('konami');

// How long on the home screen before the recruiter rings by itself.
const RING_AFTER = 40000;

const PlayApp = () => {
  const now = useClock();
  const wallpaper = useWallpaper();
  const { resolved: appearance } = useAppearance();
  const [appId, setAppId] = useState(appFromHash);
  const [locked, setLocked] = useState(() => !appFromHash());
  const [unread, setUnread] = useState(true);
  const [screenOff, setScreenOff] = useState(false);
  const [sos, setSos] = useState(false);
  const [calling, setCalling] = useState(false);
  const [volumeShownAt, setVolumeShownAt] = useState(null);
  const powerPresses = useRef([]);
  const pushedHash = useRef(false);
  const deskRef = useRef(null);

  useEffect(() => {
    const onHashChange = () => {
      const id = appFromHash();
      setAppId(id);
      // A link straight to an app skips the lock screen.
      if (id) setLocked(false);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const openApp = useCallback((id) => {
    if (id === 'messages') setUnread(false);
    feedback('open');
    pushedHash.current = true;
    window.location.hash = id;
  }, []);

  const goHome = useCallback(() => {
    feedback('close');
    if (pushedHash.current) {
      pushedHash.current = false;
      window.history.back();
    } else {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      setAppId(null);
    }
  }, []);

  // Konami code in Play mode: the Terminal, in the hidden Matrix theme.
  // Keyboard only, since swipes and taps already do things on the phone.
  const [secretRuns, setSecretRuns] = useState(() => {
    if (!cameFromKonami()) return 0;
    saveTheme('matrix');
    return 1;
  });

  useEffect(() => {
    unlock('play');
    checkNightOwl();
    if (cameFromKonami()) unlock('konami');
  }, []);

  // A little fanfare for each secret found.
  useEffect(() => {
    const onUnlocked = () => feedback('achievement');
    window.addEventListener('achievement-unlocked', onUnlocked);
    return () => window.removeEventListener('achievement-unlocked', onUnlocked);
  }, []);

  // Any other button on the phone gets a small tap.
  const onScreenClick = (e) => {
    if (e.target.closest('button, a')) feedback('tap');
  };

  // The side button locks the phone, and turns the screen off once locked.
  // Five quick presses call Emergency Stack Overflow, like Emergency SOS.
  const pressPower = () => {
    const now = performance.now();
    powerPresses.current = [...powerPresses.current.filter((t) => now - t < 3000), now];
    if (powerPresses.current.length >= 5) {
      powerPresses.current = [];
      setScreenOff(false);
      setSos(true);
      return;
    }
    feedback('lock');
    if (locked) setScreenOff((off) => !off);
    else setLocked(true);
  };

  // Turning the volume up also turns sounds on.
  const pressVolume = (step) => {
    const { volume, sounds } = loadFeedback();
    setFeedback(step > 0 && !sounds ? { volume: Math.max(1, volume + step), sounds: true } : { volume: volume + step });
    feedback('tap');
    setVolumeShownAt(Date.now());
  };

  // `sos` in the terminal.
  useEffect(() => {
    const onSos = () => setSos(true);
    window.addEventListener('play-sos', onSos);
    return () => window.removeEventListener('play-sos', onSos);
  }, []);
  const closeSos = useCallback(() => setSos(false), []);

  // A recruiter rings: once by itself, a while after the visitor has been
  // looking around the home screen; any time from the Phone app or `call`.
  useEffect(() => {
    const onCall = () => setCalling(true);
    window.addEventListener('play-call', onCall);
    return () => window.removeEventListener('play-call', onCall);
  }, []);
  useEffect(() => {
    if (locked || appId || calling || sos || loadLastCall()) return undefined;
    const id = setTimeout(() => setCalling(true), RING_AFTER);
    return () => clearTimeout(id);
  }, [locked, appId, calling, sos]);
  const endCall = useCallback((outcome) => {
    saveLastCall(outcome);
    setCalling(false);
    feedback('close');
  }, []);

  // Every app opened counts towards "Tourist".
  useEffect(() => {
    if (!appId || locked) return;
    addProgress('tourist', appId, APPS.length);
    track(`app-${appId}`, `Opened ${findApp(appId)?.name ?? appId}`);
  }, [appId, locked]);

  // Tidy `?konami` out of the address bar, so a refresh doesn't replay it.
  useEffect(() => {
    if (!cameFromKonami()) return;
    const url = new URL(window.location.href);
    url.searchParams.delete('konami');
    window.history.replaceState(null, '', url.pathname + url.search + url.hash);
  }, []);
  const startCheatCode = useCallback(() => {
    unlock('konami');
    saveTheme('matrix');
    setLocked(false);
    setSecretRuns((n) => n + 1);
    if (appFromHash() !== 'terminal') openApp('terminal');
  }, [openApp]);
  useKonami(startCheatCode);

  useEffect(() => {
    if (!appId) return undefined;
    const onKey = (e) => e.key === 'Escape' && goHome();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [appId, goHome]);

  const app = locked ? null : findApp(appId);
  const AppComponent = app?.component;
  const onLaptop = Boolean(app?.laptop);

  return (
    <div className={`play-page ${onLaptop ? 'docked' : ''}`}>
      <AchievementToasts />
      <div className="desk" ref={deskRef}>
        {onLaptop ? (
          <>
            <Laptop>
              {/* A new key restarts the terminal so it picks up the Matrix theme */}
              <AppComponent
                key={secretRuns}
                openApp={openApp}
                goHome={goHome}
                secret={secretRuns > 0}
                onCheatCode={startCheatCode}
              />
            </Laptop>
            <Cable deskRef={deskRef} />
          </>
        ) : (
          <aside className="play-aside">
            <p className="play-aside-title">Ross MacFarlane</p>
            <p>The fun version of my CV. Unlock the phone and have a look around.</p>
            <a href={CLASSIC_URL}>← Back to the classic CV</a>
          </aside>
        )}

        <div className="phone">
          <SideButtons onPower={pressPower} onVolume={pressVolume} />
          <div className="phone-island" aria-hidden="true" />
          <div
            className={`phone-screen ${app && !onLaptop ? 'app-open' : ''}`}
            data-appearance={appearance}
            style={{ '--wallpaper': wallpaper.background }}
            onClick={onScreenClick}
          >
            <StatusBar now={now} />

            {locked ? (
              <LockScreen
                now={now}
                onUnlock={() => {
                  setScreenOff(false);
                  setLocked(false);
                }}
              />
            ) : (
              <HomeScreen
                apps={APPS}
                onOpen={openApp}
                unread={unread}
                classicUrl={CLASSIC_URL}
                hidden={Boolean(app)}
              />
            )}

            {onLaptop && <ConnectedScreen appName={app.name} onDisconnect={goHome} />}

            {app && !onLaptop && (
              <section className="app-window" aria-label={app.name} key={app.id}>
                <header className="app-header">
                  <button type="button" className="app-back" onClick={goHome}>
                    ‹ Home
                  </button>
                  <h1 className="app-title">{app.name}</h1>
                  <span className="app-header-spacer" />
                </header>
                <div className={`app-body ${app.fullBleed ? 'full-bleed' : ''}`}>
                  <Suspense fallback={<p className="app-loading">Loading…</p>}>
                    <AppComponent openApp={openApp} goHome={goHome} />
                  </Suspense>
                </div>
              </section>
            )}

            {app && (
              <button type="button" className="home-indicator" onClick={goHome} aria-label="Go to home screen" />
            )}

            {volumeShownAt && <VolumeHud key={volumeShownAt} />}
            {sos && <SosOverlay onClose={closeSos} />}
            {calling && !sos && <CallOverlay onEnd={endCall} />}
            {screenOff && (
              <button type="button" className="screen-off" onClick={() => setScreenOff(false)} aria-label="Wake the phone" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlayApp;
