import { useCallback, useEffect, useState } from 'react';
import Header from './components/Header';
import About from './components/About';
import Experience from './components/Experience';
import Education from './components/Education';
import Skills from './components/Skills';
import Projects from './components/Projects';
import Contact from './components/Contact';
import KonamiOverlay from './components/KonamiOverlay';
import { useKonami } from './utils/useKonami';
import { useTypedPhrase } from './utils/useTypedPhrase';
import { doBarrelRoll } from './utils/barrelRoll';
import AchievementToasts from './components/AchievementToasts';
import { checkNightOwl, unlock } from './utils/achievements';
import './App.css';

function App() {
  const [cheatCode, setCheatCode] = useState(false);
  const startCheatCode = useCallback(() => {
    unlock('konami');
    setCheatCode(true);
  }, []);
  useKonami(startCheatCode, { touch: true });

  // Hidden extras: type a phrase anywhere on the page.
  const onPhrase = useCallback(() => doBarrelRoll(), []);
  useTypedPhrase(['do a barrel roll', 'barrel roll'], onPhrase);

  useEffect(() => {
    checkNightOwl();
    // Fires for the PDF button and for Ctrl/Cmd+P.
    const onPrint = () => unlock('pdf');
    window.addEventListener('beforeprint', onPrint);
    return () => window.removeEventListener('beforeprint', onPrint);
  }, []);

  return (
    <div className="layout">
      {/* Tapping the logo 7 times also starts it, for phones */}
      <Header onSecret={startCheatCode} />
      <main className="content">
        <About />
        <Experience />
        <Skills />
        <Projects />
        <Education />
        <Contact />
      </main>
      <AchievementToasts />
      {cheatCode && <KonamiOverlay />}
    </div>
  );
}

export default App;
