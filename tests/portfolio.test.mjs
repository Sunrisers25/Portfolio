import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { achievements, categories, certificates, profile, projects, gallery, testimonials } from '../src/data.ts';
import { searchScore, normalize } from '../src/search.ts';
import { allowMessage, contactReady, deliverMessage, validateMessage } from '../server/contact.js';
import { fetchDashboard, summarizeRepositories } from '../server/github.js';
import { localAnswer } from '../src/assistant.ts';
import { assistantReady, routeQuestion } from '../server/assistant.js';
import { achievementGalleryPage, articlePage, blogPage, homePage, projectPage, projectsPage, recruiterPage } from '../site.mjs';

test('search supports normalized text, all tokens, and optional fuzzy matching', () => {
  assert.equal(normalize('Résumé / C++'), 'resume c++');
  assert.ok(searchScore('heart API', 'Heart Disease Risk Intelligence FastAPI') > 0);
  assert.equal(searchScore('python java', 'Python FastAPI'), -1);
  assert.ok(searchScore('rsm', 'Download Résumé', true) > 0);
  assert.equal(searchScore('xyz', 'View Projects', true), -1);
});

test('public project and certificate routes are unique and source links are valid', () => {
  assert.equal(new Set(projects.map(item => item.id)).size, projects.length);
  for (const project of projects) {
    assert.match(project.id, /^[a-z0-9-]+$/);
    assert.ok(project.categories.every(category => categories.includes(category)));
    assert.ok(project.flow.length >= 2);
    const html = projectPage(project);
    assert.match(html, /System architecture/);
    assert.ok(html.includes(profile.origin + '/projects/' + project.id));
    for (const url of [project.github, project.demo, project.video].filter(Boolean)) assert.equal(new URL(url).protocol, 'https:');
  }
  for (const certificate of certificates) assert.ok(existsSync(new URL('../' + encodeURIComponent(certificate.file), import.meta.url)));
  for (const item of achievements) {
    if (item.certificate) assert.ok(certificates.some(cert => cert.id === item.certificate));
    if (item.project) assert.ok(projects.some(project => project.id === item.project));
  }
});

test('home and recruiter use approved content and there are no unconfigured call-to-action links', () => {
  const home = homePage();
  const recruiter = recruiterPage();
  assert.equal((home.match(/data-project data-category/g) || []).length, projects.filter(item => item.featured).length);
  assert.equal((projectsPage().match(/data-project data-category/g) || []).length, projects.length);
  assert.doesNotMatch(home, /Localhost|YOUR_PUBLIC_KEY|#contact\S+undefined/);
  assert.match(recruiter, /Print \/ Save PDF/);
  assert.ok(home.includes(profile.resume) && recruiter.includes(profile.resume));
  if (!gallery.length) assert.doesNotMatch(home, /id="gallery"/);
  if (!testimonials.length) assert.doesNotMatch(home, /<h2>Recommendations/);
});

test('achievement gallery is discoverable and supports multiple photos for one event', () => {
  assert.match(homePage(), /href="\/achievements\/gallery"[^>]*>.*Achievement Gallery/);
  const empty = achievementGalleryPage([]);
  assert.match(empty, /No event photos yet/);
  assert.match(empty, /href="\/#certificates"/);
  assert.doesNotMatch(empty, /data-gallery-event=/);
  const event = achievements[0];
  const first = { src: '/media/example-team.webp', alt: 'Team at the event', category: 'Hackathons', caption: 'Team photo', width: 640, height: 480, achievementId: event.id };
  const second = achievements[1];
  const populated = achievementGalleryPage([
    first,
    { ...first, src: '/media/example-stage.webp', caption: 'Awards stage' },
    { ...first, src: '/media/example-second.webp', achievementId: second.id }
  ]);
  assert.match(populated, /data-photo-event/);
  assert.equal((populated.match(new RegExp(`data-gallery-event="${event.id}"`, 'g')) || []).length, 2);
  assert.equal((populated.match(/data-gallery-group aria-labelledby=/g) || []).length, 2);
  assert.match(populated, new RegExp(`<h2 id="photos-${second.id}">${second.name}</h2>`));
  assert.match(populated, /alt="Team at the event"/);
  assert.doesNotMatch(populated, /No event photos yet/);
});

test('blog renders empty and approved article states safely', async () => {
  const draft = await readFile(new URL('../content/blog/understanding-grad-cam.md', import.meta.url), 'utf8');
  assert.match(draft, /^draft: true$/m);
  assert.doesNotMatch(blogPage([]), /\/blog\/understanding-grad-cam/);
  const post = {
    title: 'Example article', slug: 'example', summary: 'A reviewed example', body: '## Setup\n\n```js\nconst value = 1;\n```\n\n<script>unsafe</script>', minutes: 2, date: '2026-12-25', category: 'Software'
  };
  const html = articlePage(post, [post]);
  assert.match(html, /Table of contents/);
  assert.match(html, /hljs-keyword/);
  assert.match(html, /&lt;script&gt;unsafe/);
});

test('contact validates the honeypot, required fields, lengths and newline injection', () => {
  const candidate = { name: ' Visitor ', email: 'visitor@example.com', subject: 'Project inquiry', message: 'Please tell me about your engineering work.', website: '' };
  assert.equal(validateMessage(candidate).name, 'Visitor');
  for (const changes of [{ website: 'spam' }, { email: 'bad' }, { name: 'Name\nOther' }, { subject: 'a'.repeat(141) }, { message: 'Short' }]) {
    assert.equal(validateMessage({ ...candidate, ...changes }), null);
  }
  assert.equal(contactReady({}), false);
});

test('mocked mail provider and durable rate limit never accept rejected delivery', async () => {
  const env = { EMAILJS_SERVICE_ID: 'service', EMAILJS_TEMPLATE_ID: 'template', EMAILJS_PUBLIC_KEY: 'pub', EMAILJS_PRIVATE_KEY: 'private', UPSTASH_REDIS_REST_URL: 'https://redis.example.com', UPSTASH_REDIS_REST_TOKEN: 'token' };
  assert.ok(contactReady(env));
  assert.equal(await allowMessage('192.0.2.1', env, async (_url, request) => {
    const payload = JSON.parse(request.body);
    assert.equal(payload[0], 'EVAL');
    assert.ok(!payload[3].includes('192.0.2.1'));
    return Response.json({ result: 0 });
  }), false);
  const message = { name: 'Example', email: 'example@example.com', subject: 'Test', message: 'A simulated submission.' };
  assert.equal(await deliverMessage(message, env, async (_url, request) => {
    const payload = JSON.parse(request.body);
    assert.equal(payload.template_params.subject, 'Test');
    assert.ok(!('to_email' in payload.template_params));
    return new Response(null, { status: 502 });
  }), false);
});

test('GitHub counts only original repositories and omits data for a failed repository request', async () => {
  const repo = { name: 'one', html_url: 'https://github.com/example/one', stargazers_count: 3, language: 'Python' };
  const summary = summarizeRepositories([repo, { ...repo, fork: true, stargazers_count: 30 }]);
  assert.equal(summary.stars, 3);
  assert.deepEqual(summary.languages, [{ name: 'Python', count: 1 }]);
  const partial = await fetchDashboard('example', undefined, async url => {
    if (url.includes('/repos?')) return new Response(null, { status: 403 });
    if (url.includes('/events/')) return Response.json([]);
    return Response.json({ public_repos: 1 });
  });
  assert.equal(partial.count, 1);
  assert.equal(partial.stars, undefined);
});

test('assistant routes known questions and ignores model-supplied destinations', async () => {
  assert.equal(localAnswer('Can I download the CV?').links[0][1], profile.resume);
  assert.match(localAnswer('Tell me about RIVICQ').text, /supplied project brief/);
  assert.equal(assistantReady({}), false);
  const ids = await routeQuestion('Ask about work', {}, async (_url, params) => {
    const body = JSON.parse(params.body);
    assert.equal(body.store, false);
    assert.ok(body.text.format.strict);
    return Response.json({ output: [{ content: [{ type: 'output_text', text: JSON.stringify({ ids: ['profile','https://example.invalid','profile','resume'] }) }] }] });
  });
  assert.deepEqual(ids, ['profile','resume']);
});
