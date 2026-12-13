import { useCallback, useEffect, useState } from 'react';
import Terminal from '../play/apps/Terminal';
import { saveTheme } from '../play/apps/terminalThemes';
import AchievementToasts from '../components/AchievementToasts';
import { checkNightOwl, unlock } from '../utils/achievements';
import { useKonami } from '../utils/useKonami';

// The CV as nothing but a terminal, filling the window: /cv/terminal/
const TerminalPage = () => {
  // The Konami code restarts the terminal in the hidden Matrix theme.
  const [secretRuns, setSecretRuns] = useState(0);
  const startCheatCode = useCallback(() => {
    unlock('konami');
    saveTheme('matrix');
    setSecretRuns((n) => n + 1);
  }, []);
  useKonami(startCheatCode);

  useEffect(() => {
    unlock('ssh');
    checkNightOwl();
  }, []);

  return (
    <main className="terminal-page">
      <AchievementToasts />
      <h1 className="visually-hidden">Ross MacFarlane's CV, as a terminal</h1>
      <Terminal key={secretRuns} standalone secret={secretRuns > 0} onCheatCode={startCheatCode} />
    </main>
  );
};

export default TerminalPage;
