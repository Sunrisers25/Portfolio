import { Marked } from 'marked';
import hljs from 'highlight.js/lib/common';
import {
  profile, projects, categories, education, experience, achievements, certificates,
  certificateUrl, startup, skills, impact, interests, gallery, achievementPhotos, testimonials, building
} from './src/data.ts';

const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);
const attr = escape;
const json = value => JSON.stringify(value).replaceAll('<', '\\u003c');
const link = (url, label, css = '') => `<a class="${css}" href="${attr(url)}">${escape(label)}</a>`;
const external = (url, label, css = 'text-link') => link(url, label, css);
const button = (url, label, primary = false) => link(url, label, `button ${primary ? 'primary' : 'secondary'}`);
const heading = (title, summary = '') => `<header class="section-heading"><h2>${escape(title)}</h2>${summary ? `<p>${escape(summary)}</p>` : ''}</header>`;
const chips = items => items.length ? `<ul class="chips">${items.map(item => `<li>${escape(item)}</li>`).join('')}</ul>` : '';
const badge = text => `<span class="badge">${escape(text)}</span>`;
const slug = id => `/projects/${id}`;
const resume = () => `<a class="button secondary" href="${profile.resume}" download>Download Résumé</a>`;
const socials = () => `<div class="inline-links">${external(profile.github, 'GitHub ↗')}${external(profile.linkedin, 'LinkedIn ↗')}${link(`mailto:${profile.email}`, 'Email ↗', 'text-link')}</div>`;
const details = (title, body) => body ? `<section class="detail-block"><h2>${escape(title)}</h2><p>${escape(body)}</p></section>` : '';
const rows = list => list.map(item => `<article class="timeline-row"><span class="technical">${escape(item.period)}</span><div><h3>${escape(item.role || item.title)}</h3><p class="source-line">${escape(item.organization || item.institution)}</p>${item.detail ? `<p>${escape(item.detail)}</p>` : ''}</div></article>`).join('');

function navigation(route) {
  const items = [['/#home', 'Home'], ['/#about', 'About'], ['/#projects', 'Projects'], ['/#experience', 'Experience'], ['/#achievements', 'Achievements'], ['/blog', 'Blog'], ['/#contact', 'Contact']];
  return `<a class="skip-link" href="#main">Skip to content</a><div class="page-progress" aria-hidden="true"></div>
  <header class="site-header" id="navbar"><div class="nav-inner">
    <a class="brand" href="/" aria-label="${attr(profile.name)} home"><span aria-hidden="true">NR<span>.</span></span><b>${escape(profile.shortName)}</b></a>
    <nav id="nav-links" aria-label="Primary navigation">${items.map(([url, label]) => `<a href="${url}"${(route.startsWith('/blog') && label === 'Blog') || (route.startsWith('/projects') && label === 'Projects') || (route.startsWith('/achievements/') && label === 'Achievements') ? ' aria-current="page"' : ''}>${label}</a>`).join('')}<a class="nav-mobile-resume" href="${profile.resume}" download>Download Résumé</a></nav>
    <div class="nav-actions">
      ${link('/recruiter', 'Recruiter View', 'nav-recruiter')}
      <a href="${profile.resume}" class="icon-button nav-resume" download aria-label="Download résumé" title="Download résumé"><i class="fa-solid fa-download" aria-hidden="true"></i></a>
      <button type="button" class="icon-button" data-command aria-label="Command palette" title="Command palette (Ctrl or Cmd + K)"><i class="fa-solid fa-terminal" aria-hidden="true"></i></button>
      <button type="button" class="icon-button" data-theme-toggle aria-label="Toggle color theme"><i class="fa-solid fa-circle-half-stroke" aria-hidden="true"></i></button>
      <button type="button" class="icon-button nav-menu" aria-expanded="false" aria-controls="nav-links" aria-label="Toggle navigation"><i class="fa-solid fa-bars" aria-hidden="true"></i></button>
    </div>
  </div></header>`;
}

const modal = (id, title, content) => `<dialog id="${id}" class="dialog" aria-labelledby="${id}-title" data-lenis-prevent><div class="dialog-head"><h2 id="${id}-title">${title}</h2><button type="button" class="icon-button" data-close aria-label="Close ${attr(title)}"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button></div>${content}</dialog>`;

function footer() {
  return `<footer class="site-footer frame"><div><a class="brand" href="/">${escape(profile.name)}</a><p>${escape(profile.location)}</p></div><div class="footer-links">${link('/recruiter', 'Recruiter View')}${link('/blog', 'Engineering Insights')}${external(profile.github, 'GitHub ↗')}${external(profile.linkedin, 'LinkedIn ↗')}</div></footer>`;
}

function tools() {
  return `
    <button type="button" class="assistant-launch" data-ask><i class="fa-regular fa-message" aria-hidden="true"></i> Ask Naveen AI</button>
    ${modal('command-palette', 'Command palette', '<label class="sr-only" for="command-search">Search commands</label><input id="command-search" type="search" placeholder="Search commands…" autocomplete="off" aria-controls="command-results"><div id="command-results" class="command-results"></div><p class="technical dialog-hint">↑ ↓ Navigate · Enter Select · Esc Close</p>')}
    ${modal('ask-naveen', 'Ask Naveen AI', '<div id="chat-log" class="chat-log" role="log" aria-live="polite"></div><div class="chat-suggestions" id="chat-suggestions"></div><form id="assistant-form"><label class="sr-only" for="assistant-input">Ask about Naveen</label><input id="assistant-input" required maxlength="240" placeholder="Ask about projects, experience, or contact"><button class="button primary" type="submit">Send</button></form><div class="inline-links"><button type="button" data-clear-chat class="text-link">Clear chat</button><span class="technical" id="assistant-mode">Portfolio search</span></div>')}
    ${modal('asset-viewer', 'Preview', '<div id="asset-content"></div>')}
    <p class="site-status sr-only" id="site-status" aria-live="polite"></p>`;
}

export function renderPage({ route, title, description = profile.description, content, type = 'website', schema, motion = false, noindex = false }) {
  const canonical = profile.origin + (route === '/' ? '/' : route);
  const image = profile.origin + '/media/social-preview.jpg';
  const structured = schema || { '@context': 'https://schema.org', '@type': 'Person', name: profile.name, url: profile.origin, image: profile.origin + profile.portrait, jobTitle: profile.title, sameAs: [profile.github, profile.linkedin], affiliation: { '@type': 'CollegeOrUniversity', name: education[0].institution }, address: { '@type': 'PostalAddress', addressLocality: 'Hyderabad', addressCountry: 'IN' } };
  return `<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(title)}</title><meta name="description" content="${attr(description)}">
  ${noindex ? '<meta name="robots" content="noindex">' : ''}<link rel="canonical" href="${canonical}">
  <meta property="og:type" content="${type}"><meta property="og:title" content="${attr(title)}"><meta property="og:description" content="${attr(description)}"><meta property="og:url" content="${canonical}"><meta property="og:image" content="${image}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${attr(title)}"><meta name="twitter:description" content="${attr(description)}"><meta name="twitter:image" content="${image}">
  <script>try{document.documentElement.dataset.theme=localStorage.getItem('portfolio-theme')==='light'?'light':'dark'}catch{}</script>
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Sora:wght@500;600;700&family=Space+Grotesk:wght@600;700&display=swap">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
  <link rel="stylesheet" href="/engineering-lab.css">
  ${motion ? '<link rel="stylesheet" href="/portfolio-motion.css"><script type="module" src="/portfolio-motion.js"></script>' : ''}
  <script type="application/ld+json">${json(structured)}</script><script type="module" src="/portfolio-ui.js"></script>
</head>
<body${route === '/recruiter' ? ' class="recruiter-page"' : ''}>
  ${navigation(route)}<main id="main" tabindex="-1">${content}</main>${footer()}${tools()}
</body></html>`;
}

function hero() {
  return `<section id="home" class="hero frame">
    <div class="hero-depth" aria-hidden="true"><div class="hero-orbit"></div><canvas class="hero-canvas"></canvas></div>
    <div class="hero-grid">
      <div class="hero-copy">
        <p class="hero-tag"><span></span>${escape(profile.availability)}</p>
        <h1 class="hero-name">Gujjula <span>Naveen Reddy</span></h1>
        <p class="hero-role-wrap">${escape(profile.title)}</p>
        <p class="hero-bio">${escape(profile.summary)}</p>
        <div class="hero-btns">${button('#projects', 'Explore My Work ↓', true)}${resume()}${link('#contact', 'Let’s Connect ↗', 'text-link')}</div>
        <div class="hero-socials">${socials()}</div>
      </div>
      <figure class="hero-img-wrap">
        <img class="portrait" src="${profile.portrait}" srcset="/media/naveen-320.webp 320w, /media/naveen-640.webp 640w" sizes="(max-width: 740px) 90vw, 390px" width="640" height="640" fetchpriority="high" alt="Portrait of ${attr(profile.name)}">
        <figcaption><span class="technical"><i class="fa-solid fa-location-dot" aria-hidden="true"></i> ${escape(profile.location)}</span><span id="rotating-role" class="technical" aria-hidden="true">${profile.roles[0]}</span></figcaption>
      </figure>
    </div>
  </section>`;
}

function cover(project, large = false) {
  return project.image
    ? `<figure class="project-cover pictured${large ? ' large' : ''}"><img src="${project.image}" alt="Concept illustration for ${attr(project.name)}" width="760" height="760" loading="lazy"><figcaption>${escape(project.imageLabel)}</figcaption></figure>`
    : `<div class="project-cover designed"><span class="technical">${escape(project.domain)}</span><strong>${escape(project.name)}</strong><span class="cover-stack">${escape(project.stack.slice(0, 3).join(' / '))}</span><div class="cover-mark" aria-hidden="true"></div></div>`;
}

const projectLinks = project => `${project.github ? external(project.github, 'GitHub ↗') : ''}${project.demo ? external(project.demo, 'Live demo ↗') : ''}${project.video ? external(project.video, 'Watch demo ↗') : ''}`;
function projectCard(project) {
  const keywords = [project.name, project.domain, project.description, ...project.stack, ...project.categories].join(' ');
  return `<article class="project-card" data-project data-category="${attr(project.categories.join('|'))}" data-featured="${Boolean(project.featured)}" data-keywords="${attr(keywords)}">
    <a href="${slug(project.id)}" class="project-cover-link" aria-label="Read the ${attr(project.name)} case study">${cover(project)}</a>
    <div class="project-copy"><div class="project-meta"><span class="technical">${escape(project.domain)}</span>${badge(project.status)}</div>
    <h3>${link(slug(project.id), project.name)}</h3><p>${escape(project.description)}</p>
    ${chips(project.stack)}<div class="inline-links project-actions">${link(slug(project.id), 'Case study →', 'text-link emphasis')}${projectLinks(project)}</div></div>
  </article>`;
}

function projectsSection(catalog = false) {
  return `<section id="projects" class="frame section"><div id="services" class="legacy-anchor"></div>
    ${catalog ? '<header class="section-heading"><h1>Projects</h1><p>Search case studies by domain, technology, or project name.</p></header>' : heading('Selected Projects', 'Healthcare AI, campus operations, and full-stack products.')}
    ${catalog ? `<div class="filter-toolbar"><div class="filter-tags" data-project-filters>${categories.map((category, index) => `<button type="button" class="filter" data-category="${attr(category)}" aria-pressed="${index === 0}">${escape(category)}</button>`).join('')}</div><label class="search-label"><span class="sr-only">Search projects</span><input id="project-search" type="search" placeholder="Search projects"></label></div>
    <p id="project-results" class="sr-only" aria-live="polite"></p>` : ''}
    <div class="projects-grid">${(catalog ? projects : projects.filter(project => project.featured)).map(projectCard).join('')}</div>
    ${catalog ? '<p id="project-empty" hidden>No projects match those filters.</p>' : `<div class="catalog-link">${button('/projects', `Browse all ${projects.length} projects →`)}</div>`}
  </section>`;
}

export function projectsPage() {
  return renderPage({ route: '/projects', title: `Projects | ${profile.shortName}`, description: 'Search and explore case studies in AI, cybersecurity governance, full-stack products, automation, and hardware.', content: projectsSection(true) });
}

function awards() {
  return `<section id="achievements" class="frame section">${heading('Hall of Achievements', 'Hackathon results and participation supported by available records.')}
    <div class="award-toolbar">
      <div class="filter-tags"><label for="award-year">Year</label><select id="award-year"><option value="">All years</option>${[...new Set(achievements.map(item => item.year))].sort((a,b) => b-a).map(year => `<option>${year}</option>`).join('')}</select></div>
      <a class="button secondary gallery-link" href="/achievements/gallery"><i class="fa-regular fa-images" aria-hidden="true"></i> Achievement Gallery</a>
    </div>
    <div class="award-grid">${achievements.map(item => {
      const cert = certificates.find(certificate => certificate.id === item.certificate);
      return `<article class="award-card" data-award-year="${item.year}"><i class="fa-solid fa-trophy" aria-hidden="true"></i>
        <div><p class="technical">${item.year} · ${escape(cert?.issuer)}</p><h3>${escape(item.name)}</h3><p><strong>${escape(item.result)}</strong>${item.team ? ` · ${escape(item.team)}` : ''}</p>
        <div class="inline-links">${cert ? `<a href="${certificateUrl(cert)}" data-preview="pdf" data-title="${attr(cert.name)}" class="text-link">Preview certificate</a>` : ''}${item.project ? link(slug(item.project), 'Project ↗', 'text-link') : ''}${item.announcement ? external(item.announcement, 'Announcement ↗') : ''}${item.verification ? external(item.verification, 'Verification ↗') : ''}${achievementPhotos.some(photo => photo.achievementId === item.id) ? link('/achievements/gallery?event=' + encodeURIComponent(item.id), 'Event photos →', 'text-link') : ''}</div></div></article>`;
    }).join('')}</div></section>`;
}

function credentials() {
  const categories = [...new Set(certificates.map(item => item.category))];
  return `<section id="certificates" class="frame section">${heading('Certifications', 'View the original certificate and workshop documents.')}
    <div class="filter-tags"><label for="certificate-category">Category</label><select id="certificate-category"><option value="">All certificates</option>${categories.map(category => `<option>${escape(category)}</option>`).join('')}</select></div>
    <div class="certificate-grid">${certificates.map(item => `<article class="certificate-card" data-certificate-category="${attr(item.category)}"><img src="/media/cert-${item.id}.webp" width="720" height="480" loading="lazy" alt=""><div><span class="technical">${escape(item.date)}</span><h3>${escape(item.name)}</h3><p>${escape(item.issuer)}${item.credential ? ` · ${escape(item.credential)}` : ''}</p><div class="inline-links"><a href="${certificateUrl(item)}" data-preview="pdf" data-title="${attr(item.name)}" class="text-link">Preview</a><a href="${certificateUrl(item)}" class="text-link">Open PDF ↗</a></div></div></article>`).join('')}</div>
  </section>`;
}

const skillIcons = {
  Programming: 'code', Frontend: 'desktop', Backend: 'server', 'Machine learning': 'brain', 'Computer vision': 'eye',
  'Generative AI': 'wand-magic-sparkles', 'Explainable AI': 'diagram-project', Databases: 'database', Automation: 'bolt',
  'Cloud and deployment': 'cloud', 'Mobile development': 'mobile-screen', Hardware: 'microchip', 'Developer tools': 'terminal'
};
function skillExplorer() {
  const logos = { Python: 'python', Java: 'java', JavaScript: 'js', React: 'react', 'Node.js': 'node-js', Git: 'git-alt', GitHub: 'github', Flutter: 'flutter' };
  return `<section id="skills" class="frame section">${heading('Technical Skills', 'Select a technology to find portfolio projects that use it.')}
    <div class="skill-grid">${skills.map(group => `<article class="skill-cat-card"><i class="fa-solid fa-${skillIcons[group.name]}" aria-hidden="true"></i><h3>${escape(group.name)}</h3>
      <div class="chips">${group.items.map(skill => `<button type="button" class="skill" data-skill="${attr(skill)}" aria-controls="skill-results">${logos[skill] ? `<i class="fa-brands fa-${logos[skill]}" aria-hidden="true"></i> ` : ''}${escape(skill)}</button>`).join('')}</div></article>`).join('')}</div>
    <div id="skill-results" class="skill-results" aria-live="polite" tabindex="-1" hidden></div>
  </section>`;
}

function photoGallery(photos, showEventFilter = false) {
  const categories = [...new Set(photos.map(photo => photo.category))];
  const events = achievements
    .filter(item => photos.some(photo => photo.achievementId === item.id))
    .sort((a, b) => b.year - a.year);
  const photoGrid = items => `<div class="gallery-grid">${items.map(photo => `<figure data-gallery="${attr(photo.category)}" data-gallery-event="${attr(photo.achievementId)}"><a href="${attr(photo.src)}" data-preview="photo" data-title="${attr(photo.caption)}"><img src="${attr(photo.src)}" alt="${attr(photo.alt)}" width="${photo.width}" height="${photo.height}" loading="lazy"></a><figcaption>${escape(photo.caption)}</figcaption></figure>`).join('')}</div>`;
  const groups = showEventFilter
    ? `<div class="gallery-events">${events.map(event => `<section class="gallery-event" data-gallery-group aria-labelledby="photos-${attr(event.id)}">
        <h2 id="photos-${attr(event.id)}">${escape(event.name)}</h2>
        ${photoGrid(photos.filter(photo => photo.achievementId === event.id))}
      </section>`).join('')}</div>`
    : photoGrid(photos);
  return `<div data-photo-gallery>
    <div class="filter-tags">
      ${showEventFilter && events.length ? `<label>Event <select data-photo-event><option value="">All events</option>${events.map(event => `<option value="${attr(event.id)}">${escape(event.name)}</option>`).join('')}</select></label>` : ''}
      ${categories.length > 1 ? `<label>Category <select data-photo-category><option value="">All categories</option>${categories.map(category => `<option>${escape(category)}</option>`).join('')}</select></label>` : ''}
    </div>
    ${groups}
    <p data-photo-empty role="status" hidden>No photos match those filters.</p>
  </div>`;
}

export function achievementGalleryPage(photos = achievementPhotos) {
  return renderPage({ route: '/achievements/gallery', title: `Achievement Gallery | ${profile.shortName}`,
    description: 'Event photographs from hackathons, award ceremonies, and other portfolio achievements.',
    noindex: !photos.length,
    content: `<section class="frame detail-page">
      <header class="subhero">${link('/#achievements', '← Hall of Achievements', 'text-link')}<h1>Achievement Gallery</h1><p class="lead">Event photos from hackathons and award ceremonies.</p></header>
      ${photos.length ? photoGallery(photos, true) : `<div class="panel gallery-empty"><i class="fa-regular fa-images" aria-hidden="true"></i><div><h2>No event photos yet</h2><p>In the meantime, you can view the original certificates for these achievements.</p>${link('/#certificates', 'View certificates →', 'text-link')}</div></div>`}
    </section>`
  });
}

function gallerySection() {
  if (!gallery.length) return '';
  return `<section id="gallery" class="frame section">${heading('Beyond the Code')}${photoGallery(gallery)}</section>`;
}

function testimonialsSection() {
  if (!testimonials.length) return '';
  return `<section class="frame section">${heading('Recommendations')}<div class="award-grid">${testimonials.map(item => `<figure class="panel"><blockquote>${escape(item.quote)}</blockquote><figcaption>${item.photo ? `<img src="${attr(item.photo)}" width="48" height="48" alt="" loading="lazy">` : ''}<strong>${escape(item.name)}</strong> · ${escape(item.role)}, ${escape(item.organization)} ${item.linkedin ? external(item.linkedin, 'LinkedIn ↗') : ''}</figcaption></figure>`).join('')}</div></section>`;
}

function contact() {
  return `<section id="contact" class="frame section contact-grid"><div><p class="technical">CONTACT</p><h2>Let’s Build Something Meaningful.</h2><p>${escape(profile.availability)} · ${escape(profile.location)}</p><a class="email-link" href="mailto:${profile.email}">${profile.email}</a><div class="inline-links"><button type="button" data-copy-email class="text-link">Copy email</button>${socials()}</div></div>
    <form id="contact-form" class="panel contact-form" action="mailto:${profile.email}" method="get"><div class="fields"><label>Full name<input name="name" autocomplete="name" required maxlength="100"></label><label>Email<input name="email" type="email" autocomplete="email" required maxlength="254"></label></div><label>Subject<input name="subject" required maxlength="140"></label><label>Message<textarea name="message" required minlength="10" maxlength="3000" rows="5"></textarea></label><label class="honeypot" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label><button class="button primary" type="submit">Send Message</button><p id="contact-status" role="status"></p><noscript><p>Send your message directly to the email address shown here.</p></noscript></form>
  </section>`;
}

export function homePage() {
  return renderPage({ route: '/', title: `${profile.name} | AI Engineer & Full-Stack Developer`, motion: true, content: `
    ${hero()}
    <section class="frame impact" aria-label="Portfolio highlights">${impact.map(item => `<div class="stat-box"><strong data-counter="${item.value}" data-prefix="${attr(item.prefix)}">${escape(item.prefix)}${item.value}</strong><p>${escape(item.label)}</p></div>`).join('')}</section>
    <section id="about" class="frame section">${heading('About Me')}<div class="about-grid"><div><p class="lead">I’m a computer science student and product builder based in Hyderabad.</p><p>I work across applied machine learning, full-stack engineering, and multi-agent systems. My projects span healthcare research prototypes and campus automation, with cybersecurity governance as a separate area of interest.</p><p>At CodePulse, I organize events and mentor developers. Through hackathons and LogSagittarius, I’ve explored how to scope, prototype, and communicate products under real constraints.</p><p class="technical">Beyond the desk · ${escape(interests.join(' / '))}</p></div><div class="pillars">${[['Build','Intelligent applications and scalable software products.'],['Lead','Technical communities, hackathons, and developer initiatives.'],['Achieve','Competitive accomplishments and practical engineering outcomes.']].map(([name, detail], index) => `<article class="panel"><span class="technical">0${index + 1}</span><div><h3>${name}</h3><p>${detail}</p></div></article>`).join('')}</div></div></section>
    ${projectsSection()}
    <section id="experience" class="frame section">${heading('Experience & Leadership', 'Community leadership, event organization, judging, and mentorship.')}<div class="timeline">${experience.map((item, index) => `<details class="timeline-event"${index === 0 ? ' open' : ''}><summary><span class="technical">${escape(item.period)}</span><span><strong>${escape(item.role)}</strong><small>${escape(item.organization)}</small></span></summary><p>${escape(item.detail)}</p></details>`).join('')}</div></section>
    ${awards()}${skillExplorer()}
    <section id="entrepreneurship" class="frame section startup">${heading(startup.name, startup.description)}<div class="panel split-panel"><div><h3>Entrepreneurship</h3><p>Services for teams that need a website, app, or a clearer digital presence.</p><div class="inline-links">${button(startup.url, 'Visit Website ↗', true)}${button(`mailto:${profile.email}?subject=LogSagittarius%20enquiry`, 'Business enquiry')}</div></div>${chips(startup.services)}</div></section>
    <section id="github" class="frame section">${heading('GitHub Activity', 'Public repositories and recent activity from GitHub.')}<div id="github-dashboard" aria-live="polite">${external(profile.github, 'View GitHub profile ↗')}</div></section>
    <section id="education" class="frame section">${heading('Education')}<div class="timeline">${rows(education)}</div></section>
    ${credentials()}
    <section id="insights" class="frame section insights">${heading('Engineering Insights', 'Technical writing on machine learning systems, evaluation, and product engineering.')}${button('/blog', 'Explore the blog →')}</section>
    ${gallerySection()}${testimonialsSection()}
    <section id="building" class="frame section"><div id="teams" class="legacy-anchor"></div>${heading('Currently Building')}<div class="panel"><p>${escape(building)}</p>${link(slug('pharmacare-pro'), 'Read the PharmaCare Pro case study →', 'text-link')}</div></section>
    ${contact()}` });
}

function architecture(project) {
  const arrow = '<svg class="stage-connector" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 8h11m-4-4 4 4-4 4"/></svg>';
  return `<section class="detail-block"><h2>System architecture</h2><p>${project.status === 'Project brief' ? 'Conceptual flow from the supplied brief.' : 'High-level flow based on the project documentation.'}</p><ol class="architecture">${project.flow.map((step, index) => `<li><details${index === 0 ? ' open' : ''}><summary><span class="technical">0${index + 1}</span> ${escape(step.name)}</summary><p>${escape(step.detail)}</p></details>${index < project.flow.length - 1 ? arrow : ''}</li>`).join('')}</ol></section>`;
}

export function projectPage(project) {
  const related = projects.filter(item => item.id !== project.id && item.categories.some(category => project.categories.includes(category))).slice(0, 3);
  return renderPage({ route: slug(project.id), title: `${project.name} | ${profile.shortName}`, description: project.description,
    schema: { '@context': 'https://schema.org', '@type': 'CreativeWork', name: project.name, description: project.description, url: profile.origin + slug(project.id), keywords: project.stack.join(', '), sameAs: project.github },
    content: `<article class="frame detail-page"><header class="subhero">${link('/projects', '← All projects', 'text-link')}<p class="technical">${escape(project.domain)} · ${escape(project.status)}</p><h1>${escape(project.name)}</h1><p class="lead">${escape(project.description)}</p><div class="inline-links">${projectLinks(project)}</div></header>
    <div class="case-grid"><div>${details('Problem', project.problem)}${details('Solution', project.solution)}${details('My contribution', project.contribution)}${architecture(project)}
    <section class="detail-block"><h2>Key features</h2><ul class="feature-list">${project.features.map(item => `<li>${escape(item)}</li>`).join('')}</ul></section>
    ${details('Engineering decisions', project.decisions)}${details('Results and evaluation', project.results)}${details('Limitations', project.limitations)}${details('Future improvements', project.next)}</div>
    <aside class="case-aside">${cover(project, true)}${project.stack.length ? `<h2>Technology stack</h2>${chips(project.stack)}` : ''}${project.sources?.length ? `<h2>Sources</h2><ul class="feature-list">${project.sources.map(source => `<li>${link(source.url, source.name, 'text-link')}</li>`).join('')}</ul>` : ''}</aside></div>
    ${related.length ? `<section class="detail-block"><h2>Related projects</h2><ul class="feature-list">${related.map(item => `<li>${link(slug(item.id), item.name, 'text-link')}</li>`).join('')}</ul></section>` : ''}</article>` });
}

export function recruiterPage() {
  const picks = ['campusflow-ai','pharmacare-pro','heart-disease-intelligence','tb-screening'];
  return renderPage({ route: '/recruiter', title: `Recruiter View | ${profile.shortName}`,
    content: `<article class="frame recruiter"><header class="subhero"><p class="technical">RECRUITER VIEW</p><h1>${escape(profile.name)}</h1><p class="lead">${escape(profile.title)}</p><p>${escape(profile.availability)} · ${escape(profile.location)}</p><p>${escape(profile.summary)}</p><div class="inline-links">${resume()}<button type="button" data-print class="button secondary">Print / Save PDF</button>${socials()}</div><a class="text-link" href="mailto:${profile.email}">${profile.email}</a></header>
    <section class="detail-block"><h2>Core skills</h2>${chips(['Python', 'TypeScript', 'FastAPI', 'React', 'Next.js', 'Machine learning', 'Computer vision', 'Multi-agent systems'])}</section>
    <section class="detail-block"><h2>Selected projects</h2><div class="recruiter-projects">${picks.map(id => projects.find(project => project.id === id)).map(project => `<article class="panel"><h3>${link(slug(project.id), project.name)}</h3><p>${escape(project.description)}</p><div class="inline-links">${projectLinks(project)}</div></article>`).join('')}</div></section>
    <section class="detail-block"><h2>Experience</h2>${rows(experience)}</section>
    <section class="detail-block"><h2>Achievements</h2><ul class="feature-list">${achievements.slice(0, 2).map(item => `<li>${escape(item.name)} — ${escape(item.result)}</li>`).join('')}</ul></section>
    <section class="detail-block"><h2>Education</h2>${rows(education)}</section></article>` });
}

const markdown = new Marked({ gfm: true, renderer: {
  html: ({ text }) => escape(text),
  code: ({ text, lang }) => {
    const language = lang?.split(/\s+/)[0];
    const value = language && hljs.getLanguage(language) ? hljs.highlight(text, { language }).value : escape(text);
    return `<pre><code class="hljs">${value}</code></pre>`;
  }
} });

export function blogPage(posts) {
  return renderPage({ route: '/blog', title: `Engineering Insights | ${profile.shortName}`, description: 'Technical articles about machine learning, explainability, and software engineering.',
    content: `<section class="frame detail-page"><header class="subhero"><p class="technical">BLOG</p><h1>Engineering Insights</h1><p class="lead">Notes on building, evaluating, and shipping intelligent software.</p></header>
    ${posts.length ? `<div class="filter-toolbar"><label>Category <select id="blog-category"><option value="">All articles</option>${[...new Set(posts.map(post => post.category))].map(category => `<option>${escape(category)}</option>`).join('')}</select></label><label>Search <input id="blog-search" type="search"></label></div><div class="award-grid">${posts.map(post => `<article class="panel" data-blog-category="${attr(post.category)}" data-blog-text="${attr(post.title + ' ' + post.summary)}"><p class="technical">${escape(post.category)} · ${post.minutes} min read</p><h2>${link('/blog/' + post.slug, post.title)}</h2><p>${escape(post.summary)}</p></article>`).join('')}</div><p id="blog-empty" hidden>No articles match your search.</p>`
    : '<p>Articles will appear here after review. In the meantime, explore the project case studies for architecture, design decisions, and limitations.</p><div class="inline-links"><a class="text-link" href="/#projects">Explore project case studies →</a></div>'}</section>` });
}

export function articlePage(post, posts) {
  const headings = [];
  const html = markdown.parse(post.body).replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_whole, level, text) => {
    const label = text.replace(/<[^>]*>/g, '');
    const id = label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + (headings.length + 1);
    headings.push({ id, label });
    return `<h${level} id="${id}">${text}</h${level}>`;
  });
  const index = posts.indexOf(post);
  const related = posts.filter(item => item !== post && item.category === post.category).slice(0, 3);
  const url = '/blog/' + post.slug;
  return renderPage({ route: url, title: `${post.title} | ${profile.shortName}`, description: post.summary, type: 'article',
    schema: { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: post.title, description: post.summary, datePublished: post.date, author: { '@type': 'Person', name: profile.name }, mainEntityOfPage: profile.origin + url },
    content: `<article class="frame detail-page"><header class="subhero">${link('/blog', '← Blog', 'text-link')}<p class="technical">${escape(post.category)} · ${post.minutes} min read</p><h1>${escape(post.title)}</h1><p class="lead">${escape(post.summary)}</p></header>
    ${headings.length ? `<nav aria-label="Table of contents" class="panel"><h2>Contents</h2><ul>${headings.map(item => `<li>${link('#' + item.id, item.label)}</li>`).join('')}</ul></nav>` : ''}
    <div class="article-prose">${html}</div><div class="inline-links"><button type="button" class="text-link" data-share>Share article</button>${posts[index - 1] ? link('/blog/' + posts[index - 1].slug, '← Previous article', 'text-link') : ''}${posts[index + 1] ? link('/blog/' + posts[index + 1].slug, 'Next article →', 'text-link') : ''}</div>
    ${related.length ? `<section class="detail-block"><h2>Related articles</h2><ul>${related.map(item => `<li>${link('/blog/' + item.slug, item.title)}</li>`).join('')}</ul></section>` : ''}</article>` });
}
