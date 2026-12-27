// API client for Cleaniqo public booking endpoints.
// Points to the Cleaniqo backend on Railway.
import { track } from './track';

const API_BASE =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE) ||
  'https://api.cleaniqo.co.uk';

// Measurement: which call failed and how. 4xx = the visitor's input was refused; 5xx or no answer = our fault.
// The path is reported without ids or query (e.g. a booking-link token is cut off).
function report(path, status, message) {
  const clean = path.split('?')[0].replace(/\/booking-link\/.*/, '/booking-link').replace(/\/[0-9a-f-]{8,}/gi, '');
  track('api_error', { detail: { path: clean, status, kind: status >= 400 && status < 500 && status !== 429 ? 'validation' : 'technical', message: String(message || '').slice(0, 120) } });
}

async function send(path, init) {
  let res;
  try { res = await fetch(`${API_BASE}${path}`, init); }
  catch (e) { report(path, 0, 'network'); throw new Error('We couldn’t reach Cleaniqo just now. Check your connection and try again.'); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.error || data?.message || `Request failed (${res.status})`);
    err.status = res.status;
    report(path, res.status, err.message);
    throw err;
  }
  return data;
}

const post = (path, body) => send(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
const get = (path) => send(path);

// One customer photo: ask for an upload slot, send the file straight to storage, then let the server check it.
async function uploadPhoto(leadId, token, file) {
  const slot = await post('/api/public/quote/photo-upload', { leadId, token, mimeType: file.type, sizeBytes: file.size });
  const put = await fetch(slot.uploadUrl, { method: 'PUT', headers: { 'Content-Type': file.type }, body: file });
  if (!put.ok) throw new Error('Upload failed');
  return post('/api/public/quote/photo-done', { leadId, token, photoId: slot.photoId });
}

// A photo for the photo check at booking (060): upload slot, straight to storage, then the server checks the file.
async function uploadSessionPhoto(sessionId, token, file) {
  const slot = await post('/api/public/quote/photo-session/upload', { sessionId, token, mimeType: file.type, sizeBytes: file.size });
  const put = await fetch(slot.uploadUrl, { method: 'PUT', headers: { 'Content-Type': file.type }, body: file });
  if (!put.ok) throw new Error('Upload failed');
  return post('/api/public/quote/photo-session/done', { sessionId, token, photoId: slot.photoId });
}

// Book by chatting (184): the conversation's steps, and a photo / voice note / video sent the same way as booking photos.
const chat = (step, body) => post(`/api/public/chat/${step}`, body);
async function chatUpload(conv, kind, file) {
  const slot = await post('/api/public/chat/media', { ...conv, kind, mime: file.type.split(';')[0], bytes: file.size });
  const put = await fetch(slot.uploadUrl, { method: 'PUT', headers: { 'Content-Type': file.type.split(';')[0] }, body: file });
  if (!put.ok) throw new Error('That didn’t upload. Try again, or describe it instead.');
  return post('/api/public/chat/media-done', { ...conv, mediaId: slot.mediaId });
}

export const api = {
  chat,
  chatUpload,
  photoSession: (choices) => post('/api/public/quote/photo-session', choices),
  uploadSessionPhoto,
  checkPhotos: (sessionId, token) => post('/api/public/quote/photo-session/check', { sessionId, token }),
  discount: (body) => post('/api/public/quote/discount', body),
  surcharges: (body) => post('/api/public/quote/surcharges', body),
  bookingLink: (token) => get(`/api/public/booking-link/${encodeURIComponent(token)}`),
  createLead: (payload) => post('/api/public/quote/lead', payload),
  createCheckout: (payload) => post('/api/public/quote/checkout-session', payload),
  callback: (payload) => post('/api/public/callback', payload),
  uploadPhoto,
  lookupAddresses: (postcode) =>
    get(`/api/public/address-lookup?postcode=${encodeURIComponent(postcode)}`),
  // The full address for the one picked (one Loqate charge per booking; the list itself costs none).
  addressDetail: (id) => get(`/api/public/address-detail?id=${encodeURIComponent(id)}`),
};

export const WHATSAPP_URL = 'https://wa.me/447348472250';
