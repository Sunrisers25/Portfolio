const api = 'https://api.github.com';
const validRepo = item => item && typeof item.name === 'string' &&
  typeof item.html_url === 'string' && item.html_url.startsWith('https://github.com/');

export function summarizeRepositories(repositories) {
  const originals = repositories.filter(item => validRepo(item) && !item.fork);
  const languages = new Map();
  for (const item of originals) {
    if (typeof item.language === 'string' && item.language) languages.set(item.language, (languages.get(item.language) || 0) + 1);
  }
  return {
    languages: [...languages].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 6).map(([name, count]) => ({ name, count })),
    featured: originals.sort((a,b) => (b.stargazers_count || 0) - (a.stargazers_count || 0) || String(b.pushed_at).localeCompare(String(a.pushed_at))).slice(0, 4)
      .map(item => ({ name: item.name, url: item.html_url, stars: item.stargazers_count || 0, language: item.language })),
    stars: originals.reduce((sum,item) => sum + (item.stargazers_count || 0), 0)
  };
}

export async function fetchDashboard(username, token, fetcher = fetch) {
  const user = encodeURIComponent(username);
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'Naveen-Portfolio' };
  if (token) headers.Authorization = `Bearer ${token}`;
  async function get(path) {
    const response = await fetcher(api + path, { headers, signal: AbortSignal.timeout(6000) });
    if (!response.ok) throw new Error('GitHub unavailable');
    return response;
  }
  const [userInfo, events] = await Promise.allSettled([
    get(`/users/${user}`).then(response => response.json()),
    get(`/users/${user}/events/public?per_page=12`).then(response => response.json())
  ]);
  const repositories = [];
  let complete = false;
  try {
    for (let page = 1; page <= 4; page++) {
      const response = await get(`/users/${user}/repos?per_page=100&sort=pushed&page=${page}`);
      repositories.push(...await response.json());
      if (!response.headers.get('link')?.includes('rel="next"')) { complete = true; break; }
    }
  } catch {
    // Keep any profile or activity data that GitHub already returned.
  }
  const { stars, languages, featured } = summarizeRepositories(repositories);
  const activity = events.status === 'fulfilled' && Array.isArray(events.value) ? events.value
    .filter(item => typeof item.repo?.name === 'string' && /^\d{4}-\d{2}-\d{2}/.test(item.created_at))
    .slice(0, 5).map(item => ({
      repository: item.repo.name, url: 'https://github.com/' + item.repo.name.split('/').map(encodeURIComponent).join('/'),
      type: ({ PushEvent: 'Code pushed', PullRequestEvent: 'Pull request activity', IssuesEvent: 'Issue activity', CreateEvent: 'Created a repository or branch' })[item.type] || 'Public activity',
      date: item.created_at
    })) : [];
  const count = userInfo.status === 'fulfilled' && Number.isInteger(userInfo.value.public_repos) ? userInfo.value.public_repos : undefined;
  if (count === undefined && !complete && !repositories.length && !activity.length) throw new Error('GitHub unavailable');
  return { count, stars: complete ? stars : undefined, languages, featured, activity };
}
