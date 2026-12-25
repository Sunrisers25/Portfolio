import { readJson, safeOrigin, send } from '../server/http.js';
import { allowRequest } from '../server/contact.js';
import { assistantReady, routeQuestion } from '../server/assistant.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') return send(res, 200, { available: assistantReady(process.env) });
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return send(res, 405, { error: 'Method not allowed.' });
  }
  if (!safeOrigin(req)) return send(res, 403, { error: 'Request origin is not allowed.' });
  if (!assistantReady(process.env)) return send(res, 503, { error: 'Use portfolio search.' });
  let question;
  try {
    const data = await readJson(req, 1500);
    question = typeof data?.question === 'string' ? data.question.trim() : '';
  } catch { return send(res, 400, { error: 'Invalid question.' }); }
  if (!question || question.length > 240) return send(res, 400, { error: 'Use a question of 240 characters or fewer.' });
  const ip = String(req.headers['x-vercel-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
  try {
    if (!await allowRequest(ip, process.env, 'assistant', 8, 40)) return send(res, 429, { error: 'Use portfolio search and try again later.' });
    const ids = await routeQuestion(question, process.env);
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.flushHeaders();
    for (const id of ids) res.write(JSON.stringify({ id }) + '\n');
    res.end(JSON.stringify({ done: true }) + '\n');
  } catch {
    if (res.headersSent) return res.end();
    return send(res, 503, { error: 'Use portfolio search.' });
  }
}
