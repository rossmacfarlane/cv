import { useEffect, useState } from 'react';
import { unlock } from '../utils/achievements';
import { feedback } from './feedback';

// Emergency SOS, developer edition: press the side button 5 times fast
// (or type `sos` in the terminal) and it "calls" Stack Overflow.
const EMERGENCIES = [
  { ask: 'how to exit vim', answer: 'Press Esc, then type :q! and press Enter. You are free.' },
  { ask: 'how to centre a div', answer: 'display: grid; place-items: center; and breathe.' },
  { ask: 'undo git push --force', answer: "Ask a teammate for their copy of the branch. Maybe bring biscuits." },
  { ask: 'works on my machine', answer: "Then we'll ship your machine. (This is how Docker happened.)" },
];

const STEPS = [
  { at: 0, step: 3 },
  { at: 1000, step: 2 },
  { at: 2000, step: 1 },
  { at: 3000, step: 'searching' },
  { at: 4800, step: 'answer' },
];

const SosOverlay = ({ onClose }) => {
  const [emergency] = useState(() => EMERGENCIES[Math.floor(Math.random() * EMERGENCIES.length)]);
  const [step, setStep] = useState(3);

  useEffect(() => {
    unlock('sos');
    feedback('alarm');
    const timers = STEPS.slice(1).map(({ at, step: next }) => setTimeout(() => setStep(next), at));
    return () => timers.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      onClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const counting = typeof step === 'number';
  return (
    <div className="sos" role="alertdialog" aria-label="Emergency Stack Overflow" aria-live="assertive">
      <p className="sos-title">Emergency Stack Overflow</p>
      <div className={`sos-badge ${counting ? 'counting' : ''}`} aria-hidden="true">
        {counting ? step : 'SOS'}
      </div>

      {counting && <p className="sos-status">Calling Stack Overflow in {step}…</p>}
      {step === 'searching' && (
        <p className="sos-status">
          Searching for “{emergency.ask}”<span className="sos-dots" aria-hidden="true" />
        </p>
      )}
      {step === 'answer' && (
        <div className="sos-answer">
          <p className="sos-question">🔎 {emergency.ask}</p>
          <p className="sos-accepted">✅ Accepted answer</p>
          <p>{emergency.answer}</p>
        </div>
      )}

      <button type="button" className="sos-close" onClick={onClose} autoFocus>
        {step === 'answer' ? 'Done' : 'Cancel'}
      </button>
    </div>
  );
};

export default SosOverlay;
