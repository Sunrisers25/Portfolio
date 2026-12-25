import { safeOrigin, send, readJson } from '../server/http.js';
import { allowMessage, contactReady, deliverMessage, validateMessage } from '../server/contact.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') return send(res, 200, { available: contactReady(process.env) });
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return send(res, 405, { error: 'Method not allowed.' });
  }
  if (!safeOrigin(req)) return send(res, 403, { error: 'Request origin is not allowed.' });
  let message;
  try { message = validateMessage(await readJson(req)); }
  catch { return send(res, 400, { error: 'Use a valid form with a short message.' }); }
  if (!message) return send(res, 400, { error: 'Check your name, email, subject, and message.' });
  if (!contactReady(process.env)) return send(res, 503, { error: 'Online delivery is unavailable. Please use the email link.' });
  const ip = String(req.headers['x-vercel-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
  try {
    if (!await allowMessage(ip, process.env)) return send(res, 429, { error: 'Too many messages. Please wait before trying again.' });
    if (!await deliverMessage(message, process.env)) return send(res, 502, { error: 'The mail provider could not accept your message.' });
    return send(res, 200, { accepted: true });
  } catch {
    return send(res, 503, { error: 'Online delivery is temporarily unavailable. Please use the email link.' });
  }
}
