import { useState } from 'react';
import { CALLER } from '../callScript';
import { useLastCall } from '../callStore';

// Recent calls. Only one of them actually rings back.
const OTHERS = [
  { name: 'Mum', detail: 'Missed (3) · Sunday', missed: true, says: "I'll ring her back after this. Promise." },
  {
    name: 'Unknown',
    detail: 'Spam risk',
    missed: true,
    says: "Have you recently been in an accident that wasn't your fault? No.",
  },
  { name: 'Pizza place', detail: 'Outgoing · Friday', says: "It's not Friday yet." },
  { name: 'Stack Overflow', detail: 'Emergency · SOS', sos: true },
];

const describe = (outcome) => {
  if (!outcome) return { detail: 'Incoming · Today', missed: false };
  if (outcome === 'missed' || outcome === 'declined') return { detail: 'Missed · Today', missed: true };
  return { detail: outcome === 'finished' ? 'Interview · Today' : 'Hung up · Today', missed: false };
};

const Phone = () => {
  const last = useLastCall();
  const [note, setNote] = useState('');
  const recruiter = describe(last);

  const callBack = () => window.dispatchEvent(new CustomEvent('play-call'));

  const tap = (row) => {
    if (row.sos) {
      window.dispatchEvent(new CustomEvent('play-sos'));
      return;
    }
    setNote(row.says);
  };

  return (
    <div className="phone-app">
      <h2 className="phone-app-heading">Recents</h2>
      <ul className="phone-recents">
        <li>
          <button type="button" onClick={callBack}>
            <span className="phone-avatar" aria-hidden="true">
              👔
            </span>
            <span className="phone-who">
              <span className={recruiter.missed ? 'missed' : ''}>{CALLER.name}</span>
              <small>{recruiter.detail}</small>
            </span>
            <span className="phone-call-back">Call back</span>
          </button>
        </li>
        {OTHERS.map((row) => (
          <li key={row.name}>
            <button type="button" onClick={() => tap(row)}>
              <span className="phone-avatar" aria-hidden="true">
                {row.name[0]}
              </span>
              <span className="phone-who">
                <span className={row.missed ? 'missed' : ''}>{row.name}</span>
                <small>{row.detail}</small>
              </span>
              <span className="phone-info" aria-hidden="true">
                ⓘ
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="phone-note" aria-live="polite">
        {note}
      </p>
    </div>
  );
};

export default Phone;
