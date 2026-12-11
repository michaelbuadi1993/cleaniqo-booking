// Booking funnel measurement (owner-approved, 10 Dec 2026). Supabase migration 122: log_booking_event.
//
// What is sent: the step reached, the kind of clean, the price shown, error codes, device size (mobile/tablet/desktop)
// and where the visit came from (utm tags or the referring site). Never names, emails, phones, addresses or postcodes.
// The session id is a random number kept only in this page's memory: no cookies, no local storage, gone on reload.
// Browsers that ask not to be tracked (Global Privacy Control or Do Not Track) send nothing.
// Measurement can never break the booking: every failure here is swallowed.

const URL_ = 'https://jspmhobtbtecmoyfipuv.supabase.co/rest/v1/rpc/log_booking_event';
// The publishable key: public by design (the website's forms use it); it can only call the narrow public functions.
const KEY = 'sb_publishable_hsNHLy3X6xoHmD6W8qdDcw_R9Yd0OPC';

function optedOut() {
  try {
    if (navigator.globalPrivacyControl === true) return true;
    const dnt = navigator.doNotTrack || window.doNotTrack;
    return dnt === '1' || dnt === 'yes';
  } catch (_) { return false; }
}

function newSid() {
  try {
    const b = new Uint8Array(16);
    crypto.getRandomValues(b);
    return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  } catch (_) { return ''; }
}

function device() {
  const w = Math.max(window.screen?.width || 0, 0) || window.innerWidth || 0;
  return w < 640 ? 'mobile' : w < 1024 ? 'tablet' : 'desktop';
}

// Where the visit came from: utm tags if present, otherwise the referring site's host (no path, no query).
function source(params) {
  const utm = ['utm_source', 'utm_medium', 'utm_campaign'].map((k) => (params.get(k) || '').replace(/[^\w.-]/g, '').slice(0, 25)).filter(Boolean);
  if (utm.length) return utm.join('/');
  try {
    const host = document.referrer ? new URL(document.referrer).hostname : '';
    return host && host !== window.location.hostname ? host.slice(0, 80) : '';
  } catch (_) { return ''; }
}

function isLiveApi() {
  try {
    const base = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE) || 'https://api.cleaniqo.co.uk';
    return String(base).replace(/\/+$/, '') === 'https://api.cleaniqo.co.uk';
  } catch (_) { return true; }
}

const params = new URLSearchParams(window.location.search);
const off = optedOut();
const base = {
  sid: off ? '' : newSid(),
  device: device(),
  source: source(params),
  via_link: !!params.get('link'),
  // A copy of the form pointed at any API other than live's (the Railway TEST site) is a test: its events must not
  // count as real customers in live's measurements or trigger live alerts (found 11 Dec 2026: E2E runs did both).
  is_test: params.get('test') === '1' || !isLiveApi(),
};

export function track(event, extra = {}) {
  if (off || !base.sid) return;
  try {
    fetch(URL_, {
      method: 'POST',
      keepalive: true,
      headers: { 'Content-Type': 'application/json', apikey: KEY },
      body: JSON.stringify({ p: { ...base, event, ...extra } }),
    }).catch(() => {});
  } catch (_) { /* never break the page */ }
}

// Script errors on the page (message only, trimmed; no stack, no page data).
try {
  window.addEventListener('error', (e) => track('js_error', { detail: { message: String(e?.message || 'error').slice(0, 120) } }));
  window.addEventListener('unhandledrejection', (e) => track('js_error', { detail: { message: String(e?.reason?.message || 'rejection').slice(0, 120) } }));
} catch (_) { /* ignore */ }
