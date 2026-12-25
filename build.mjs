import { createWriteStream } from 'node:fs';
import { access, copyFile, cp, lstat, mkdir, readFile, readdir, realpath, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { finished } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import PDFDocument from 'pdfkit';
import { achievementGalleryPage, articlePage, blogPage, homePage, projectPage, projectsPage, recruiterPage, renderPage } from './site.mjs';
import { achievementPhotos, achievements, education, experience, profile, projects } from './src/data.ts';

const root = await realpath(dirname(fileURLToPath(import.meta.url)));
const output = join(root, 'dist');
const existingOutput = await lstat(output).catch(error => {
  if (error.code === 'ENOENT') return undefined;
  throw error;
});
if (existingOutput) {
  if (!existingOutput.isDirectory() || existingOutput.isSymbolicLink() || await realpath(output) !== output) {
    throw new Error('Refusing to replace a build directory outside the portfolio workspace.');
  }
  await rm(output, { recursive: true });
}
await mkdir(output, { recursive: true });
await cp(join(root, 'public'), output, { recursive: true });

for (const entry of await readdir(root, { withFileTypes: true })) {
  if (entry.isFile() && (/\.(pdf|png|jpe?g)$/i.test(entry.name) || ['engineering-lab.css', 'constellation.html'].includes(entry.name))) {
    await copyFile(join(root, entry.name), join(output, entry.name));
  }
}
await copyFile(join(root, 'node_modules/lenis/dist/lenis.css'), join(output, 'portfolio-motion.css'));

const posts = [];
for (const filename of await readdir(join(root, 'content/blog'))) {
  if (!/^[a-z0-9][a-z0-9-]*\.md$/.test(filename)) continue;
  const source = await readFile(join(root, 'content/blog', filename), 'utf8');
  const match = source.match(/^---\r?\n([\s\S]+?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) throw new Error(`Missing metadata in ${filename}`);
  const attributes = Object.fromEntries(match[1].split(/\r?\n/).map(line => {
    const separator = line.indexOf(':');
    return [line.slice(0, separator).trim(), line.slice(separator + 1).trim()];
  }));
  if (attributes.draft !== 'false') continue;
  if (!attributes.title || !attributes.summary || !attributes.category || !/^\d{4}-\d{2}-\d{2}$/.test(attributes.date)) {
    throw new Error(`Incomplete published article metadata in ${filename}`);
  }
  posts.push({ ...attributes, slug: filename.slice(0, -3), body: match[2], minutes: Math.max(1, Math.ceil(match[2].trim().split(/\s+/).length / 220)) });
}
posts.sort((a,b) => b.date.localeCompare(a.date));

const routes = new Map([
  ['/', homePage()], ['/projects', projectsPage()], ['/recruiter', recruiterPage()], ['/blog', blogPage(posts)],
  ['/achievements/gallery', achievementGalleryPage()],
  ...projects.map(project => ['/projects/' + project.id, projectPage(project)]),
  ...posts.map(post => ['/blog/' + post.slug, articlePage(post, posts)])
]);
for (const [route, html] of routes) {
  const file = route === '/' ? join(output, 'index.html') : join(output, route.slice(1) + '.html');
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
}
await writeFile(join(output, '404.html'), renderPage({
  route: '/404', title: `Page not found | ${profile.shortName}`, noindex: true,
  content: '<section class="frame detail-page"><header class="subhero"><p class="technical">404</p><h1>Page not found</h1><p>This page may have moved.</p><a href="/" class="button primary">Return to portfolio</a></header></section>'
}));
await writeFile(join(output, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
  [...routes.keys()].filter(route => route !== '/achievements/gallery' || achievementPhotos.length)
    .map(route => `<url><loc>${profile.origin}${route}</loc></url>`).join('') + '</urlset>');
await writeFile(join(output, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${profile.origin}/sitemap.xml\n`);

const resumeFile = join(output, profile.resume.slice(1));
const hasApprovedResume = await access(resumeFile).then(() => true, () => false);
if (!hasApprovedResume) {
  await mkdir(dirname(resumeFile), { recursive: true });
  const pdf = new PDFDocument({ size: 'A4', margins: { top: 42, bottom: 42, left: 46, right: 46 }, info: { Title: `${profile.name} - Resume`, Author: profile.name } });
  const file = createWriteStream(resumeFile);
  pdf.pipe(file);
  const line = (text, options = {}) => pdf.fillColor('#273650').font('Helvetica').fontSize(9.5).text(text, options);
  const section = title => { pdf.moveDown(.65); pdf.fillColor('#184790').font('Helvetica-Bold').fontSize(11).text(title); pdf.moveDown(.2); };
  pdf.fillColor('#101e33').font('Helvetica-Bold').fontSize(23).text(profile.name);
  line(profile.title); line(`${profile.location} | ${profile.email}`);
  line(profile.github + ' | ' + profile.linkedin);
  section('PROFILE'); line(profile.summary); line(profile.availability);
  section('TECHNICAL SKILLS'); line('Python, TypeScript, FastAPI, React, Next.js, machine learning, computer vision, multi-agent systems');
  section('SELECTED PROJECTS');
  for (const id of ['campusflow-ai','pharmacare-pro','heart-disease-intelligence','tb-screening']) {
    const project = projects.find(item => item.id === id);
    pdf.fillColor('#184790').font('Helvetica-Bold').fontSize(10).text(project.name, { link: profile.origin + '/projects/' + id });
    line(project.description);
    pdf.moveDown(.25);
  }
  section('LEADERSHIP & EXPERIENCE');
  for (const item of experience) line(`${item.role} | ${item.organization}` + (item.period === 'Campus leadership' ? '' : ` | ${item.period}`));
  section('ACHIEVEMENTS'); line(achievements.slice(0,2).map(item => `${item.name}: ${item.result}`).join(' | '));
  section('EDUCATION'); for (const item of education) line(`${item.title} | ${item.institution} | ${item.period}`);
  pdf.end();
  await finished(file);
}

await build({
  entryPoints: { 'portfolio-motion': 'src/portfolio-motion.ts', 'portfolio-ui': 'src/portfolio-ui.ts' },
  absWorkingDir: root, bundle: true, splitting: true, format: 'esm', outdir: output,
  chunkNames: 'assets/[name]-[hash]', target: 'es2022', minify: true, legalComments: 'linked', logLevel: 'info'
});
console.log(`Built ${routes.size} public routes and a custom 404.`);
