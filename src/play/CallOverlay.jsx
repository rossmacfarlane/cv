import { useEffect, useRef, useState } from 'react';
import { unlock } from '../utils/achievements';
import { feedback } from './feedback';
import { CALLER, CONTACT, GOODBYE, SCRIPT } from './callScript';

// How long the phone rings before it counts as a missed call.
const RING_FOR = 25000;
// The pause before the recruiter answers, so it feels like a conversation.
const THINKING = 700;

const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/**
 * A recruiter phones the phone. Answer it for a short scripted interview,
 * which ends with the contact details. `onEnd(outcome)` is called with
 * 'missed', 'declined', 'hung-up' or 'finished'.
 */
const CallOverlay = ({ onEnd }) => {
  const [state, setState] = useState('ringing');
  const [step, setStep] = useState(0);
  const [lines, setLines] = useState([]);
  const [thinking, setThinking] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const transcript = useRef(null);
  const replyTimer = useRef(null);
  const done = step >= SCRIPT.length;

  // Ring until answered, then give up.
  useEffect(() => {
    if (state !== 'ringing') return undefined;
    feedback('ring');
    const ring = setInterval(() => feedback('ring'), 2600);
    const missed = setTimeout(() => onEnd('missed'), RING_FOR);
    return () => {
      clearInterval(ring);
      clearTimeout(missed);
    };
  }, [state, onEnd]);

  // The call timer.
  useEffect(() => {
    if (state !== 'talking') return undefined;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [state]);

  // Escape declines or hangs up.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      onEnd(state === 'ringing' ? 'declined' : 'hung-up');
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [state, onEnd]);

  useEffect(() => () => clearTimeout(replyTimer.current), []);

  // Keep the latest line in view.
  useEffect(() => {
    const el = transcript.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, thinking]);

  const accept = () => {
    feedback('open');
    setState('talking');
    setLines([{ who: 'them', text: SCRIPT[0].say }]);
  };

  const answer = (choice) => {
    feedback('send');
    const next = step + 1;
    setLines((l) => [...l, { who: 'me', text: choice.text }]);
    setThinking(true);
    replyTimer.current = setTimeout(() => {
      setThinking(false);
      const nextSay = next < SCRIPT.length ? SCRIPT[next].say : GOODBYE;
      setLines((l) => [...l, { who: 'them', text: choice.reply }, { who: 'them', text: nextSay }]);
      setStep(next);
      if (next >= SCRIPT.length) unlock('hired');
    }, THINKING);
  };

  if (state === 'ringing') {
    return (
      <div className="call call-ringing" role="alertdialog" aria-label={`Incoming call from ${CALLER.name}`}>
        <div className="call-caller">
          <p className="call-label">{CALLER.label}</p>
          <p className="call-name">{CALLER.name}</p>
          <p className="call-company">{CALLER.company}</p>
        </div>
        <div className="call-avatar ringing" aria-hidden="true">
          👔
        </div>
        <div className="call-actions">
          <div>
            <button type="button" className="call-button decline" onClick={() => onEnd('declined')} aria-label="Decline">
              <span aria-hidden="true">✆</span>
            </button>
            <span>Decline</span>
          </div>
          <div>
            <button type="button" className="call-button accept" onClick={accept} aria-label="Accept" autoFocus>
              <span aria-hidden="true">✆</span>
            </button>
            <span>Accept</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="call call-talking" role="dialog" aria-label={`On a call with ${CALLER.name}`}>
      <div className="call-header">
        <p className="call-name small">{CALLER.name}</p>
        <p className="call-timer">{clock(seconds)}</p>
      </div>

      <ol className="call-transcript" ref={transcript} aria-live="polite">
        {lines.map((line, i) => (
          <li key={i} className={`call-line ${line.who}`}>
            {line.text}
          </li>
        ))}
        {thinking && (
          <li className="call-line them thinking" aria-label="Jamie is talking">
            <span />
            <span />
            <span />
          </li>
        )}
      </ol>

      <div className="call-choices">
        {done && !thinking ? (
          <div className="call-contact">
            <a className="call-contact-link" href={`mailto:${CONTACT.email}`}>
              ✉️ {CONTACT.email}
            </a>
            <a className="call-contact-link" href={CONTACT.linkedin} target="_blank" rel="noreferrer">
              💼 LinkedIn
            </a>
          </div>
        ) : (
          !thinking &&
          SCRIPT[step].answers.map((choice) => (
            <button key={choice.text} type="button" className="call-choice" onClick={() => answer(choice)}>
              {choice.text}
            </button>
          ))
        )}
        <button
          type="button"
          className="call-button decline small"
          onClick={() => onEnd(done ? 'finished' : 'hung-up')}
          aria-label="End call"
        >
          <span aria-hidden="true">✆</span>
        </button>
      </div>
    </div>
  );
};

export default CallOverlay;
