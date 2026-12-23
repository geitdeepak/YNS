// Sends anonymous visit counts to /api/track (see api/_lib/visits.js). Production builds only.
// One "visit" per page load (kept in memory, nothing stored), then a "page" event per route change.
// "New visitor" is only known when the visitor accepted analytics cookies; otherwise nothing is
// written to their device.

const SEEN_KEY = 'yns-seen';
let visitSent = false;

function send(data) {
  const body = JSON.stringify(data);
  try {
    if (navigator.sendBeacon && navigator.sendBeacon('/api/track', new Blob([body], { type: 'application/json' }))) return;
  } catch { /* fall back to fetch */ }
  fetch('/api/track', { method: 'POST', body, keepalive: true, headers: { 'Content-Type': 'application/json' } }).catch(() => {});
}

export function trackPage(path, consent) {
  if (!import.meta.env.PROD || navigator.webdriver || path.startsWith('/admin')) return;
  if (!visitSent) {
    visitSent = true;
    let isNew = false;
    if (consent?.analytics) {
      try {
        isNew = !localStorage.getItem(SEEN_KEY);
        localStorage.setItem(SEEN_KEY, '1');
      } catch { /* storage blocked */ }
    }
    send({ type: 'visit', path, isNew });
    return;
  }
  send({ type: 'page', path });
}
