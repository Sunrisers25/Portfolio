import { profile } from '../src/data.ts';
import { fetchDashboard } from '../server/github.js';
import { send } from '../server/http.js';

let cached;
let pending;
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return send(res, 405, { error: 'Method not allowed.' });
  }
  try {
    if (!cached || cached.expires < Date.now()) {
      pending ??= fetchDashboard(profile.githubUser, process.env.GITHUB_TOKEN)
        .then(data => { cached = { data, expires: Date.now() + 600_000 }; })
        .finally(() => { pending = undefined; });
      await pending;
    }
    res.setHeader('Cache-Control', 'public, max-age=120, s-maxage=600, stale-while-revalidate=3600');
    return send(res, 200, cached.data);
  } catch {
    if (cached) return send(res, 200, cached.data);
    res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=60');
    return send(res, 503, { error: 'Public activity is temporarily unavailable.' });
  }
}
