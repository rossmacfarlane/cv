import { useEffect, useState } from 'react';

// How the recruiter's last call went ('missed', 'declined', 'hung-up' or
// 'finished'), so the Phone app's Recents can show it, and so the call
// only rings by itself once per visitor.

const KEY = 'play-call';
const EVENT = 'play-call-change';

export const loadLastCall = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

export const saveLastCall = (outcome) => {
  try {
    localStorage.setItem(KEY, outcome);
  } catch {
    // Not remembered; it may ring again next visit.
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: outcome }));
};

export const useLastCall = () => {
  const [value, setValue] = useState(loadLastCall);
  useEffect(() => {
    const onChange = (e) => setValue(e.detail);
    window.addEventListener(EVENT, onChange);
    return () => window.removeEventListener(EVENT, onChange);
  }, []);
  return value;
};
