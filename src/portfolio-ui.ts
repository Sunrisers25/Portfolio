import { profile, projects } from './data';
import { localAnswer, lookupTopic } from './assistant';
import { normalize, searchScore } from './search';

const query = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T>(selector);
const all = <T extends Element = HTMLElement>(selector: string) => [...document.querySelectorAll<T>(selector)];
const status = query('#site-status');
const announce = (text: string) => { if (status) status.textContent = text; };
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

function node<K extends keyof HTMLElementTagNameMap>(tag: K, text = '', css = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  if (css) element.className = css;
  return element;
}
function anchor(label: string, href: string) {
  const element = node('a', label, 'text-link');
  element.href = href;
  return element;
}
function toggleTheme() {
  const theme = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem('portfolio-theme', theme); } catch { /* Current theme remains applied. */ }
  announce(`${theme === 'dark' ? 'Dark' : 'Light'} theme selected.`);
}
all('[data-theme-toggle]').forEach(button => button.addEventListener('click', toggleTheme));
async function copy(value: string, result: string) {
  try { await navigator.clipboard.writeText(value); announce(result); }
  catch { announce('Clipboard is unavailable. You can copy the text from this page.'); }
}
all('[data-copy-email]').forEach(button => button.addEventListener('click', () => void copy(profile.email, 'Email address copied.')));
all('[data-print]').forEach(button => button.addEventListener('click', () => window.print()));
all('[data-share]').forEach(button => button.addEventListener('click', () => {
  if (navigator.share) void navigator.share({ title: document.title, url: location.href }).catch(() => {});
  else void copy(location.href, 'Article link copied.');
}));

const menu = query<HTMLButtonElement>('.nav-menu');
const navigation = query('#nav-links');
function setMenu(open: boolean) {
  menu?.setAttribute('aria-expanded', String(open));
  navigation?.classList.toggle('open', open);
}
menu?.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
navigation?.addEventListener('click', event => {
  if (event.target instanceof Element && event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu?.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
if (location.pathname === '/') {
  const links = all<HTMLAnchorElement>('#nav-links a[href^="/#"]');
  let scheduled = false;
  const update = () => {
    scheduled = false;
    let current = links[0]?.hash;
    for (const link of links) {
      const item = document.getElementById(link.hash.slice(1));
      if (item && item.getBoundingClientRect().top <= 125) current = link.hash;
    }
    links.forEach(link => {
      if (link.hash === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };
  update();
  window.addEventListener('scroll', () => {
    if (!scheduled) { scheduled = true; requestAnimationFrame(update); }
  }, { passive: true });
}

const progress = query('.page-progress');
if (progress && !query('script[src="/portfolio-motion.js"]')) {
  const updateProgress = () => {
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    progress.style.transform = `scaleX(${Math.max(0, Math.min(1, scrollY / max))})`;
  };
  updateProgress();
  window.addEventListener('scroll', updateProgress, { passive: true });
}

const projectSearch = query<HTMLInputElement>('#project-search');
const projectCards = all('[data-project]');
const categoryButtons = all<HTMLButtonElement>('[data-project-filters] button');
let selectedCategory = 'All';
function filterProjects() {
  let visible = 0;
  for (const card of projectCards) {
    const match = selectedCategory === 'All' || (selectedCategory === 'Featured'
      ? card.dataset.featured === 'true'
      : card.dataset.category?.split('|').includes(selectedCategory));
    card.hidden = !match || searchScore(projectSearch?.value || '', card.dataset.keywords || '') < 0;
    if (!card.hidden) visible++;
  }
  const result = query('#project-results');
  if (result) result.textContent = `${visible} ${visible === 1 ? 'project' : 'projects'} shown.`;
  const empty = query('#project-empty');
  if (empty) empty.hidden = visible > 0;
  window.dispatchEvent(new Event('portfolio:layout'));
}
categoryButtons.forEach(button => button.addEventListener('click', () => {
  selectedCategory = button.dataset.category || 'All';
  categoryButtons.forEach(candidate => candidate.setAttribute('aria-pressed', String(candidate === button)));
  filterProjects();
}));
projectSearch?.addEventListener('input', filterProjects);

for (const [id, dataKey] of [['award-year', 'award-year'], ['certificate-category', 'certificate-category']]) {
  const select = query<HTMLSelectElement>('#' + id);
  select?.addEventListener('change', () => {
    all(`[data-${dataKey}]`).forEach(card => {
      card.hidden = Boolean(select.value && card.getAttribute('data-' + dataKey) !== select.value);
    });
    window.dispatchEvent(new Event('portfolio:layout'));
  });
}

all('[data-photo-gallery]').forEach(gallery => {
  const eventFilter = gallery.querySelector<HTMLSelectElement>('[data-photo-event]');
  const categoryFilter = gallery.querySelector<HTMLSelectElement>('[data-photo-category]');
  const photos = [...gallery.querySelectorAll<HTMLElement>('[data-gallery]')];
  const groups = [...gallery.querySelectorAll<HTMLElement>('[data-gallery-group]')];
  const empty = gallery.querySelector<HTMLElement>('[data-photo-empty]');
  const requestedEvent = new URLSearchParams(location.search).get('event');
  if (eventFilter && [...eventFilter.options].some(option => option.value === requestedEvent)) {
    eventFilter.value = requestedEvent || '';
  }
  const filterPhotos = () => {
    for (const photo of photos) {
      photo.hidden = Boolean(
        (eventFilter?.value && photo.dataset.galleryEvent !== eventFilter.value) ||
        (categoryFilter?.value && photo.dataset.gallery !== categoryFilter.value)
      );
    }
    for (const group of groups) {
      group.hidden = !group.querySelector('[data-gallery]:not([hidden])');
    }
    if (empty) empty.hidden = photos.some(photo => !photo.hidden);
    window.dispatchEvent(new Event('portfolio:layout'));
  };
  eventFilter?.addEventListener('change', filterPhotos);
  categoryFilter?.addEventListener('change', filterPhotos);
  filterPhotos();
});

const blogFilter = query<HTMLSelectElement>('#blog-category');
const blogSearch = query<HTMLInputElement>('#blog-search');
function filterBlog() {
  let found = false;
  all('[data-blog-category]').forEach(article => {
    article.hidden = Boolean(blogFilter?.value && article.dataset.blogCategory !== blogFilter.value) ||
      searchScore(blogSearch?.value || '', article.dataset.blogText || '') < 0;
    found ||= !article.hidden;
  });
  const empty = query('#blog-empty');
  if (empty) empty.hidden = found;
}
blogFilter?.addEventListener('change', filterBlog);
blogSearch?.addEventListener('input', filterBlog);

const skillResults = query('#skill-results');
all<HTMLButtonElement>('[data-skill]').forEach(button => button.addEventListener('click', () => {
  if (!skillResults) return;
  const skill = button.dataset.skill || '';
  const results = projects.filter(project => project.stack.some(item => normalize(item) === normalize(skill)));
  skillResults.replaceChildren(node('h3', skill), results.length ? node('p', 'Related case studies') : node('p', 'No case study in the portfolio is linked to this technology yet.'));
  if (results.length) {
    const links = node('div', '', 'inline-links');
    results.forEach(project => links.append(anchor(project.name + ' ↗', '/projects/' + project.id)));
    skillResults.append(links);
  }
  skillResults.hidden = false;
  window.dispatchEvent(new Event('portfolio:layout'));
  skillResults.focus({ preventScroll: true });
  skillResults.scrollIntoView({ block: 'nearest' });
}));

const dialogTriggers = new WeakMap<HTMLDialogElement, HTMLElement>();
let movingDialog = false;
function openDialog(dialog: HTMLDialogElement | null, trigger?: HTMLElement) {
  if (!dialog || dialog.open) return;
  const opener = trigger ?? (document.activeElement as HTMLElement);
  const previous = query<HTMLDialogElement>('dialog[open]');
  if (previous) {
    movingDialog = true;
    previous.close();
    movingDialog = false;
  }
  setMenu(false);
  dialogTriggers.set(dialog, opener);
  dialog.showModal();
  const field = dialog.querySelector<HTMLInputElement>('input');
  field?.focus();
}
all<HTMLDialogElement>('dialog').forEach(dialog => {
  dialog.querySelector('[data-close]')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    if (!movingDialog && !query('dialog[open]')) dialogTriggers.get(dialog)?.focus();
  });
});

const assetViewer = query<HTMLDialogElement>('#asset-viewer');
const assetContent = query('#asset-content');
let currentPhoto: HTMLAnchorElement | undefined;
function galleryLinks(link: HTMLAnchorElement) {
  const scope = link.closest('[data-photo-gallery]') || document;
  return [...scope.querySelectorAll<HTMLAnchorElement>('a[data-preview="photo"]')].filter(item => !item.closest('[hidden]'));
}
function openAsset(link: HTMLAnchorElement) {
  if (!assetViewer || !assetContent) return;
  const title = link.dataset.title || 'Preview';
  const label = query('#asset-viewer-title');
  if (label) label.textContent = title;
  const photo = link.dataset.preview === 'photo';
  currentPhoto = photo ? link : undefined;
  const content = photo ? node('img') : node('iframe');
  content.src = link.href;
  if (content instanceof HTMLImageElement) content.alt = link.querySelector('img')?.alt || title;
  else content.title = title;
  assetContent.replaceChildren(content, anchor(photo ? 'Open image ↗' : 'Open PDF ↗', link.href));
  if (photo && galleryLinks(link).length > 1) {
    const previous = node('button', '← Previous', 'button secondary');
    const next = node('button', 'Next →', 'button secondary');
    previous.dataset.photoStep = 'previous';
    next.dataset.photoStep = 'next';
    previous.addEventListener('click', () => stepPhoto(-1));
    next.addEventListener('click', () => stepPhoto(1));
    const controls = node('div', '', 'inline-links');
    controls.append(previous, next);
    assetContent.append(controls);
  }
  openDialog(assetViewer, link);
}
function stepPhoto(direction: number) {
  if (!currentPhoto) return;
  const files = galleryLinks(currentPhoto);
  if (files.length < 2) return;
  const index = files.indexOf(currentPhoto);
  const restoreFocus = document.activeElement instanceof HTMLButtonElement && document.activeElement.dataset.photoStep;
  openAsset(files[(index + direction + files.length) % files.length]);
  if (restoreFocus) assetContent?.querySelector<HTMLButtonElement>(`[data-photo-step="${restoreFocus}"]`)?.focus();
}
all<HTMLAnchorElement>('a[data-preview]').forEach(link => link.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  openAsset(link);
}));
assetViewer?.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') stepPhoto(-1);
  if (event.key === 'ArrowRight') stepPhoto(1);
});
assetViewer?.addEventListener('close', () => { assetContent?.replaceChildren(); currentPhoto = undefined; });
let touchStart = 0;
assetViewer?.addEventListener('touchstart', event => { touchStart = event.changedTouches[0]?.clientX || 0; }, { passive: true });
assetViewer?.addEventListener('touchend', event => {
  const difference = (event.changedTouches[0]?.clientX || 0) - touchStart;
  if (Math.abs(difference) > 65) stepPhoto(difference > 0 ? -1 : 1);
}, { passive: true });

const palette = query<HTMLDialogElement>('#command-palette');
const commandSearch = query<HTMLInputElement>('#command-search');
const commandResults = query('#command-results');
const assistant = query<HTMLDialogElement>('#ask-naveen');
type Command = { name: string; hint?: string; href?: string; download?: boolean; action?: () => void };
const commands: Command[] = [
  { name: 'Go to Home', href: '/#home' }, { name: 'View Projects', href: '/projects' },
  { name: 'View Experience', href: '/#experience' }, { name: 'View Achievements', href: '/#achievements' },
  { name: 'Open Achievement Gallery', href: '/achievements/gallery', hint: 'Hackathon and award photos' },
  { name: 'Open Recruiter View', href: '/recruiter', hint: 'Summary and printable profile' },
  { name: 'Download Résumé', href: profile.resume, download: true },
  { name: 'Open GitHub', href: profile.github }, { name: 'Open LinkedIn', href: profile.linkedin },
  { name: 'Copy Email', action: () => void copy(profile.email, 'Email address copied.') },
  { name: 'Toggle Theme', action: toggleTheme },
  { name: 'Ask Naveen AI', action: () => openAssistant(palette ? dialogTriggers.get(palette) : undefined) },
  { name: 'Contact Me', href: '/#contact' }, { name: 'Read the Blog', href: '/blog' }
];
let selectedCommand = 0;
function commandItems() { return all<HTMLElement>('#command-results [data-command-item]'); }
function highlightCommand(index: number) {
  const items = commandItems();
  if (!items.length) return;
  selectedCommand = (index + items.length) % items.length;
  items.forEach((item, position) => item.classList.toggle('selected', position === selectedCommand));
  items[selectedCommand].scrollIntoView({ block: 'nearest' });
}
function renderCommands() {
  if (!commandResults) return;
  const matches = commands.map(command => ({ command, score: searchScore(commandSearch?.value || '', command.name + ' ' + (command.hint || ''), true) }))
    .filter(item => item.score >= 0).sort((a,b) => b.score - a.score);
  selectedCommand = 0;
  commandResults.replaceChildren();
  for (const { command } of matches) {
    const item = command.href ? anchor(command.name, command.href) : node('button', command.name);
    if (item instanceof HTMLAnchorElement && command.download) item.download = '';
    if (item instanceof HTMLButtonElement) item.type = 'button';
    item.dataset.commandItem = '';
    if (command.hint) item.append(node('small', command.hint));
    item.addEventListener('click', () => { palette?.close(); command.action?.(); });
    commandResults.append(item);
  }
  if (!matches.length) commandResults.append(node('p', 'No matching commands.'));
  else highlightCommand(0);
}
function openPalette(trigger?: HTMLElement) {
  if (commandSearch) commandSearch.value = '';
  openDialog(palette, trigger);
  renderCommands();
}
all('[data-command]').forEach(button => button.addEventListener('click', () => openPalette(button)));
document.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    if (palette?.open) palette.close();
    else openPalette();
  }
});
commandSearch?.addEventListener('input', renderCommands);
palette?.addEventListener('keydown', event => {
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    highlightCommand(selectedCommand + (event.key === 'ArrowDown' ? 1 : -1));
  } else if (event.key === 'Enter' && document.activeElement === commandSearch) {
    event.preventDefault();
    commandItems()[selectedCommand]?.click();
  }
});

const chatLog = query('#chat-log');
const chatForm = query<HTMLFormElement>('#assistant-form');
const chatInput = query<HTMLInputElement>('#assistant-input');
const chatSuggestions = query('#chat-suggestions');
let optionalRouting: Promise<boolean> | undefined;
let chatRequest: AbortController | undefined;
let speaking = false;
const chatActions = assistant?.querySelector('.inline-links');
if ('speechSynthesis' in window && chatActions) {
  const speak = node('button', 'Read replies aloud', 'text-link');
  speak.type = 'button';
  speak.setAttribute('aria-pressed', 'false');
  speak.addEventListener('click', () => {
    speaking = !speaking;
    speak.setAttribute('aria-pressed', String(speaking));
    if (!speaking) speechSynthesis.cancel();
  });
  chatActions.append(speak);
  assistant?.addEventListener('close', () => speechSynthesis.cancel());
}
type Recognition = { lang: string; onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onerror: () => void; start(): void; abort(): void };
const voiceWindow = window as Window & { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
const SpeechInput = voiceWindow.SpeechRecognition || voiceWindow.webkitSpeechRecognition;
if (SpeechInput && chatActions && chatInput) {
  const voice = node('button', 'Voice input', 'text-link');
  voice.type = 'button';
  let recognition: Recognition | undefined;
  voice.addEventListener('click', () => {
    recognition?.abort();
    recognition = new SpeechInput();
    recognition.lang = 'en-IN';
    recognition.onresult = event => { chatInput.value = (event.results[0]?.[0]?.transcript || '').slice(0,240); chatInput.focus(); };
    recognition.onerror = () => announce('Voice input is unavailable. You can type your question.');
    try { recognition.start(); } catch { recognition.onerror(); }
  });
  assistant?.addEventListener('close', () => recognition?.abort());
  chatActions.append(voice);
}
function addAnswer(text: string, links: [string,string][] = []) {
  const reply = node('div', '', 'chat-reply');
  reply.append(node('p', text));
  if (links.length) {
    const sources = node('div', '', 'inline-links');
    links.forEach(([label, href]) => {
      const source = anchor(label, href);
      if (href === profile.resume) source.download = '';
      source.addEventListener('click', () => assistant?.close());
      sources.append(source);
    });
    reply.append(sources);
  }
  chatLog?.append(reply);
}
function suggest(questions: string[]) {
  chatSuggestions?.replaceChildren(...questions.map(question => {
    const button = node('button', question, 'filter');
    button.type = 'button';
    button.addEventListener('click', () => void ask(question));
    return button;
  }));
}
async function ask(question: string) {
  const trimmed = question.trim();
  if (!trimmed || trimmed.length > 240 || chatRequest) return;
  const controller = new AbortController();
  chatRequest = controller;
  chatLog?.append(node('p', trimmed, 'chat-question'));
  const pending = node('p', 'Searching the portfolio…', 'chat-reply');
  chatLog?.append(pending);
  if (chatLog) chatLog.scrollTop = chatLog.scrollHeight;
  const readAloud: string[] = [];
  try {
    if (await optionalRouting && !controller.signal.aborted) {
      const response = await fetch('/api/assistant', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: trimmed }),
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(14000)])
      });
      if (!response.ok || !response.body) throw new Error('Assistant routing unavailable');
      let buffer = '';
      const seen = new Set();
      for await (const chunk of response.body.pipeThrough(new TextDecoderStream())) {
        buffer += chunk;
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (const line of lines) {
          if (!line || controller.signal.aborted || seen.size === 3) continue;
          const item = JSON.parse(line);
          const topic = typeof item.id === 'string' ? lookupTopic(item.id) : undefined;
          if (!topic || seen.has(topic.id)) continue;
          seen.add(topic.id);
          pending.remove();
          addAnswer(topic.text, topic.links);
          readAloud.push(topic.text);
          if (chatLog) chatLog.scrollTop = chatLog.scrollHeight;
        }
      }
    }
  } catch {
    // A rate limit, timeout, or invalid stream falls back to local search.
  } finally {
    pending.remove();
    if (chatRequest === controller) chatRequest = undefined;
  }
  if (controller.signal.aborted) return;
  if (!readAloud.length) {
    const reply = localAnswer(trimmed);
    addAnswer(reply.text, reply.links);
    readAloud.push(reply.text);
  }
  if (speaking) {
    speechSynthesis.cancel();
    speechSynthesis.speak(new SpeechSynthesisUtterance(readAloud.join(' ')));
  }
  suggest(['Show me his best projects', 'What hackathons has he won?', 'How can I contact him?']);
  if (chatLog) chatLog.scrollTop = chatLog.scrollHeight;
}
function resetChat() {
  chatRequest?.abort();
  chatRequest = undefined;
  chatLog?.replaceChildren();
  addAnswer('Ask me about Naveen’s projects, leadership, skills, or how to contact him.');
  suggest(['Tell me about Naveen', 'Show me his best projects', 'Download his resume']);
}
resetChat();
function openAssistant(trigger?: HTMLElement) {
  optionalRouting ??= fetch('/api/assistant', { signal: AbortSignal.timeout(3500) })
    .then(async response => response.ok && (await response.json()).available === true)
    .catch(() => false);
  void optionalRouting.then(available => {
    const note = query('#assistant-mode');
    if (note && available) note.textContent = 'AI-assisted search · Avoid sharing private information';
  });
  openDialog(assistant, trigger);
}
all('[data-ask]').forEach(button => button.addEventListener('click', () => openAssistant(button)));
query('[data-clear-chat]')?.addEventListener('click', () => { if (speaking) speechSynthesis.cancel(); resetChat(); });
chatForm?.addEventListener('submit', event => {
  event.preventDefault();
  if (!chatInput) return;
  if (!chatRequest) {
    void ask(chatInput.value);
    chatInput.value = '';
  }
});

const contactForm = query<HTMLFormElement>('#contact-form');
if (contactForm) {
  const result = query('#contact-status');
  const submit = contactForm.querySelector<HTMLButtonElement>('button[type="submit"]');
  let enabled = false;
  void fetch('/api/contact', { signal: AbortSignal.timeout(5000) }).then(async response => {
    enabled = response.ok && (await response.json()).available === true;
  }).catch(() => {}).finally(() => {
    if (!enabled && submit) submit.textContent = 'Open email app';
  });
  contactForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;
    const entries = Object.fromEntries(new FormData(contactForm)) as Record<string, string>;
    if (entries.website) return;
    if (!enabled) {
      location.href = `mailto:${profile.email}?subject=${encodeURIComponent(entries.subject)}&body=${encodeURIComponent(`${entries.message}\n\n${entries.name}\n${entries.email}`)}`;
      if (result) result.textContent = 'Your email app can open a draft. Send it there to complete your message.';
      return;
    }
    if (submit) submit.disabled = true;
    if (result) result.textContent = 'Sending your message…';
    try {
      const response = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(entries), signal: AbortSignal.timeout(16000) });
      const data = await response.json();
      if (response.ok && data.accepted === true) {
        contactForm.reset();
        if (result) result.textContent = 'Your message was accepted by the mail service.';
      } else if (result) result.textContent = data.error || 'Message could not be sent. Please use the direct email link.';
    } catch {
      if (result) result.textContent = 'Could not confirm delivery. Please use the direct email link if needed.';
    } finally {
      if (submit) submit.disabled = false;
    }
  });
}

type Dashboard = {
  count?: number; stars?: number; languages: { name: string; count: number }[];
  featured: { name: string; url: string; stars: number; language?: string }[];
  activity: { repository: string; url: string; type: string; date: string }[];
};
const dashboard = query('#github-dashboard');
if (dashboard) {
  const fallback = () => anchor('View GitHub profile ↗', profile.github);
  const loading = node('div', 'Loading public GitHub activity…', 'dashboard-loading');
  dashboard.prepend(loading);
  void fetch('/api/github', { signal: AbortSignal.timeout(15000) }).then(async response => {
    if (!response.ok) throw new Error('Unavailable');
    const data: Dashboard = await response.json();
    const cards = node('div', '', 'dashboard-grid');
    for (const [label, count] of [['Public repositories', data.count], ['Stars on original repositories', data.stars]] as const) {
      if (typeof count !== 'number') continue;
      const card = node('div', '', 'panel');
      card.append(node('strong', count.toLocaleString(), 'metric'), node('p', label));
      cards.append(card);
    }
    if (data.languages.length) {
      const card = node('div', '', 'panel');
      card.append(node('h3', 'Primary languages'));
      const list = node('ul', '', 'chips');
      for (const language of data.languages) list.append(node('li', `${language.name} · ${language.count}`));
      card.append(list);
      cards.append(card);
    }
    if (data.featured.length) {
      const card = node('div', '', 'panel');
      card.append(node('h3', 'Featured repositories'));
      for (const repo of data.featured) card.append(anchor(repo.name + ' ↗', repo.url));
      cards.append(card);
    }
    if (data.activity.length) {
      const card = node('div', '', 'panel');
      card.append(node('h3', 'Recent public activity'));
      for (const event of data.activity) {
        const row = node('p', event.type + ' · ', 'event');
        row.append(anchor(event.repository, event.url), document.createTextNode(' · ' + event.date.slice(0,10)));
        card.append(row);
      }
      cards.append(card);
    }
    dashboard.replaceChildren(cards, fallback());
    window.dispatchEvent(new Event('portfolio:layout'));
  }).catch(() => dashboard.replaceChildren(node('p', 'Public GitHub activity is temporarily unavailable.'), fallback()));
}

const rotatingRole = query('#rotating-role');
if (rotatingRole) {
  let index = 0;
  const timer = window.setInterval(() => {
    if (reduced.matches || document.hidden || rotatingRole.getBoundingClientRect().bottom < 0) return;
    index = (index + 1) % profile.roles.length;
    rotatingRole.textContent = profile.roles[index];
  }, 3000);
  window.addEventListener('pagehide', () => clearInterval(timer), { once: true });
}
if ('IntersectionObserver' in window && !reduced.matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const element = entry.target as HTMLElement;
      observer.unobserve(element);
      const value = Number(element.dataset.counter);
      const start = performance.now();
      const prefix = element.dataset.prefix || '';
      const step = (time: number) => {
        const progress = Math.min(1, (time - start) / 620);
        element.textContent = prefix + Math.round(value * (1 - (1 - progress) ** 3));
        if (progress < 1 && !reduced.matches) requestAnimationFrame(step);
        else element.textContent = prefix + value;
      };
      requestAnimationFrame(step);
    }
  }, { threshold: 0.55 });
  all('[data-counter]').forEach(element => observer.observe(element));
}
