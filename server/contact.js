import { createHash } from 'node:crypto';

export const contactReady = env => [
  'EMAILJS_SERVICE_ID', 'EMAILJS_TEMPLATE_ID', 'EMAILJS_PUBLIC_KEY',
  'EMAILJS_PRIVATE_KEY', 'UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN'
].every(key => Boolean(env[key]));

export function validateMessage(data) {
  if (!data || typeof data !== 'object' || data.website) return null;
  const fields = Object.fromEntries(['name', 'email', 'subject', 'message'].map(key => [
    key, typeof data[key] === 'string' ? data[key].trim() : ''
  ]));
  if (!fields.name || fields.name.length > 100 || /[\r\n]/.test(fields.name) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email) || fields.email.length > 254 ||
      !fields.subject || fields.subject.length > 140 || /[\r\n]/.test(fields.subject) ||
      fields.message.length < 10 || fields.message.length > 3000) return null;
  return fields;
}

const limitScript = `
local client = redis.call('INCR', KEYS[1])
if client == 1 then redis.call('EXPIRE', KEYS[1], 600) end
if client > tonumber(ARGV[1]) then return 0 end
local total = redis.call('INCR', KEYS[2])
if total == 1 then redis.call('EXPIRE', KEYS[2], 600) end
if total > tonumber(ARGV[2]) then return 0 end
return 1
`;

export async function allowRequest(ip, env, scope, individualLimit, globalLimit, fetcher = fetch) {
  const digest = createHash('sha256').update(ip).digest('hex');
  const response = await fetcher(env.UPSTASH_REDIS_REST_URL, {
    method: 'POST', headers: { Authorization: `Bearer ${env.UPSTASH_REDIS_REST_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(['EVAL', limitScript, '2', `portfolio:${scope}:client:${digest}`, `portfolio:${scope}:all`, String(individualLimit), String(globalLimit)]),
    signal: AbortSignal.timeout(5000)
  });
  if (!response.ok) throw new Error('Rate limiter unavailable');
  const data = await response.json();
  if (data.result !== 0 && data.result !== 1) throw new Error('Unexpected rate-limit response');
  return data.result === 1;
}

export const allowMessage = (ip, env, fetcher = fetch) => allowRequest(ip, env, 'contact', 3, 15, fetcher);

export async function deliverMessage(message, env, fetcher = fetch) {
  const response = await fetcher('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      service_id: env.EMAILJS_SERVICE_ID, template_id: env.EMAILJS_TEMPLATE_ID,
      user_id: env.EMAILJS_PUBLIC_KEY, accessToken: env.EMAILJS_PRIVATE_KEY,
      template_params: { from_name: message.name, from_email: message.email, reply_to: message.email, subject: message.subject, message: message.message, to_name: 'Naveen Reddy' }
    }),
    signal: AbortSignal.timeout(8000)
  });
  return response.ok;
}
