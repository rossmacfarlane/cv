import { useCallback, useEffect, useState } from 'react';
import Header from './components/Header';
import About from './components/About';
import Experience from './components/Experience';
import Education from './components/Education';
import Skills from './components/Skills';
import Projects from './components/Projects';
import Contact from './components/Contact';
import AICredit from './components/AICredit';
import KonamiOverlay from './components/KonamiOverlay';
import { useKonami } from './utils/useKonami';
import AchievementToasts from './components/AchievementToasts';
import { checkNightOwl, unlock } from './utils/achievements';
import { initScrollReveal } from './utils/animations';
import './App.css';

function App() {
  const [cheatCode, setCheatCode] = useState(false);
  useKonami(
    useCallback(() => {
      unlock('konami');
      setCheatCode(true);
    }, []),
    { touch: true },
  );

  useEffect(() => {
    checkNightOwl();
    // Fires for the PDF button and for Ctrl/Cmd+P.
    const onPrint = () => unlock('pdf');
    window.addEventListener('beforeprint', onPrint);
    return () => window.removeEventListener('beforeprint', onPrint);
  }, []);

  useEffect(() => {
    // Initialize scroll reveal animations
    initScrollReveal();
  }, []);

  return (
    <div className="App">
      <Header />
      <main>
        <About />
        <Experience />
        <Education />
        <Skills />
        <Projects />
        <Contact />
      </main>
      <AICredit />
      <AchievementToasts />
      {cheatCode && <KonamiOverlay />}
    </div>
  );
}

export default App;
