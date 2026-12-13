// Privacy-friendly visitor stats with GoatCounter (https://www.goatcounter.com):
// no cookies, nothing stored on the visitor's device, and no personal data.
// It counts page views, plus a few events such as apps opened in Play mode,
// PDF downloads and secrets found.
//
// To turn it on, sign up at goatcounter.com and put your site code here
// (the "example" in example.goatcounter.com). Empty means off.
const GOATCOUNTER_CODE = '';

export const analyticsEnabled = Boolean(GOATCOUNTER_CODE);

// Not counted: local development, automated browsers (like the one that makes
// the PDF), and visitors who've asked not to be tracked.
const allowed = () => {
  if (!analyticsEnabled || typeof window === 'undefined') return false;
  if (['localhost', '127.0.0.1'].includes(window.location.hostname)) return false;
  if (navigator.webdriver) return false;
  if (navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl) return false;
  return true;
};

let started = false;
const waiting = [];

/** Load the counter, which also counts this page view. Call once per page. */
export const startAnalytics = () => {
  if (started || !allowed()) return;
  started = true;
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://gc.zgo.at/count.js';
  script.dataset.goatcounter = `https://${GOATCOUNTER_CODE}.goatcounter.com/count`;
  script.onload = () => waiting.splice(0).forEach((e) => window.goatcounter?.count?.(e));
  document.head.appendChild(script);
};

/** Count an event, e.g. track('pdf-download'). Names only, never anything the visitor typed. */
export const track = (name, title = name) => {
  if (!allowed()) return;
  const event = { path: name, title, event: true };
  if (window.goatcounter?.count) window.goatcounter.count(event);
  else waiting.push(event);
};

// Each secret found counts once per visitor (achievements only unlock once).
if (typeof window !== 'undefined') {
  window.addEventListener('achievement-unlocked', (e) => {
    if (e.detail?.id) track(`secret-${e.detail.id}`, `Secret: ${e.detail.title}`);
  });
}
