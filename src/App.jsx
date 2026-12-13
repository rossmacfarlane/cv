import { useCallback, useEffect, useRef, useState } from 'react';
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
import GravityBar from './components/GravityBar';
import EightBitBar from './components/EightBitBar';
import { startEightBit } from './utils/eightBit';
import AchievementToasts from './components/AchievementToasts';
import { checkNightOwl, unlock } from './utils/achievements';
import './App.css';
import { track } from './utils/analytics';

function App() {
  const [cheatCode, setCheatCode] = useState(false);
  const startCheatCode = useCallback(() => {
    unlock('konami');
    setCheatCode(true);
  }, []);
  useKonami(startCheatCode, { touch: true });

  // Gravity mode. `stopGravity` holds the function that puts things back.
  const [gravity, setGravity] = useState(false);
  const stopGravity = useRef(null);
  const toggleGravity = useCallback(async () => {
    if (stopGravity.current === 'starting') return;
    if (stopGravity.current) {
      stopGravity.current();
      stopGravity.current = null;
      setGravity(false);
      return;
    }
    stopGravity.current = 'starting';
    unlock('gravity');
    const { startGravity } = await import('./utils/gravity');
    stopGravity.current = await startGravity();
    setGravity(true);
  }, []);

  useEffect(() => {
    if (!gravity) return undefined;
    const onKey = (e) => e.key === 'Escape' && toggleGravity();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [gravity, toggleGravity]);

  // 8-bit mode. `stopEightBit` holds the function that switches it off.
  const [eightBit, setEightBit] = useState(false);
  const stopEightBit = useRef(null);
  const toggleEightBit = useCallback(() => {
    if (stopEightBit.current) {
      stopEightBit.current();
      stopEightBit.current = null;
      setEightBit(false);
      return;
    }
    unlock('retro');
    stopEightBit.current = startEightBit();
    setEightBit(true);
  }, []);

  useEffect(() => {
    if (!eightBit) return undefined;
    const onKey = (e) => e.key === 'Escape' && toggleEightBit();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [eightBit, toggleEightBit]);

  // Hidden extras: type a phrase anywhere on the page.
  const onPhrase = useCallback(
    (phrase) => {
      if (phrase === 'gravity') toggleGravity();
      else if (phrase === '8bit' || phrase === 'insert coin') toggleEightBit();
      else doBarrelRoll();
    },
    [toggleGravity, toggleEightBit],
  );
  useTypedPhrase(['do a barrel roll', 'barrel roll', 'gravity', '8bit', 'insert coin'], onPhrase);

  // The Play mode terminal can send people here to try one: /cv/?gravity or /cv/?8bit
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const start = params.has('gravity') ? toggleGravity : params.has('8bit') ? toggleEightBit : null;
    if (!start) return undefined;
    window.history.replaceState(null, '', window.location.pathname + window.location.hash);
    // Give the page a moment to settle (fonts, images) first.
    const id = setTimeout(start, 900);
    return () => clearTimeout(id);
  }, [toggleGravity, toggleEightBit]);

  useEffect(() => {
    checkNightOwl();
    // Fires for the PDF button and for Ctrl/Cmd+P.
    const onPrint = () => {
      unlock('pdf');
      track('print', 'Printed the CV');
    };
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
      {gravity && <GravityBar onExit={toggleGravity} />}
      {eightBit && <EightBitBar onExit={toggleEightBit} />}
    </div>
  );
}

export default App;
