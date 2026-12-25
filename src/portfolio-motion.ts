import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
gsap.ticker.lagSmoothing(0);

const progressBar = document.querySelector<HTMLElement>('.page-progress');
if (progressBar) {
  gsap.fromTo(progressBar, { scaleX: 0 }, {
    scaleX: 1,
    ease: 'none',
    scrollTrigger: { start: 0, end: 'max', scrub: true }
  });
}

const motion = gsap.matchMedia();
motion.add('(prefers-reduced-motion: no-preference)', context => {
  const lenis = new Lenis({ autoRaf: false, lerp: 0.105, syncTouch: false });
  const advanceScroll = (time: number) => lenis.raf(time * 1000);
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(advanceScroll);

  const events = new AbortController();
  const { signal } = events;
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
    if (!link || link.target || link.hasAttribute('download') || link.hash.length < 2) return;
    if (link.origin !== location.origin || link.pathname !== location.pathname || link.search !== location.search) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;

    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    lenis.scrollTo(target, {
      onComplete: () => {
        if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
        target.focus({ preventScroll: true });
      }
    });
  }, { signal });

  const dialogs = document.querySelectorAll('dialog');
  const dialogObserver = new MutationObserver(() => {
    if (document.querySelector('dialog[open]')) lenis.stop();
    else lenis.start();
  });
  dialogs.forEach(dialog => dialogObserver.observe(dialog, { attributes: true, attributeFilter: ['open'] }));
  window.addEventListener('portfolio:layout', () => ScrollTrigger.refresh(), { signal });
  document.addEventListener('toggle', event => {
    if (event.target instanceof HTMLDetailsElement) ScrollTrigger.refresh();
  }, { signal, capture: true });

  const targets = gsap.utils.toArray<HTMLElement>([
    '.section-heading', '.project-card', '.about-grid > div:first-child', '.stat-box',
    '.timeline-row', '.timeline-event', '.skill-cat-card', '.certificate-card', '.award-card', '.contact-grid > div', 'footer'
  ].join(', '));

  // Leave the current viewport readable during initial loads and deep links.
  ScrollTrigger.batch(targets.filter(target => target.getBoundingClientRect().top >= window.innerHeight), {
    start: 'top 94%',
    once: true,
    batchMax: 5,
    onEnter: items => context.add(() => {
      const visible = items.filter(item => item.getBoundingClientRect().height > 0 && item.getBoundingClientRect().bottom > 0);
      if (!visible.length) return;
      gsap.fromTo(visible, { opacity: 0.45, y: 20, scale: 0.992 }, {
        opacity: 1, y: 0, scale: 1, duration: 0.62, stagger: 0.07, ease: 'power3.out',
        overwrite: 'auto'
      });
    })
  });

  const hero = document.getElementById('home');
  const portrait = hero?.querySelector('.hero-img-wrap');
  const orbit = hero?.querySelector('.hero-orbit');
  if (hero && window.scrollY < hero.offsetTop + hero.clientHeight * 0.45) {
    gsap.fromTo(
      hero.querySelectorAll('.hero-tag, .hero-hello, .hero-name, .hero-role-wrap, .hero-bio, .hero-btns, .hero-socials'),
      { opacity: 0, y: 19 },
      { opacity: 1, y: 0, duration: 0.66, stagger: 0.075, ease: 'power3.out' }
    );
  }
  if (hero && portrait && orbit) {
    const depth = gsap.timeline({
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
    });
    depth.to(portrait, { y: -26, ease: 'none' }, 0)
      .to(orbit, { y: 26, scale: 1.06, ease: 'none' }, 0);
  }

  let disposeScene: (() => void) | undefined;
  if (hero && 'IntersectionObserver' in window && 'WebGL2RenderingContext' in window) {
    const sceneTrigger = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      sceneTrigger.disconnect();
      void import('./hero-scene').then(({ mountHeroScene }) => {
        if (!signal.aborted) disposeScene = mountHeroScene(hero);
      }).catch(() => {
        // The static orbital artwork remains available when WebGL cannot start.
      });
    }, { rootMargin: '120px' });
    sceneTrigger.observe(hero);
    signal.addEventListener('abort', () => sceneTrigger.disconnect(), { once: true });
  }

  return () => {
    events.abort();
    dialogObserver.disconnect();
    disposeScene?.();
    gsap.ticker.remove(advanceScroll);
    lenis.destroy();
  };
});

motion.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', () => {
  const events = new AbortController();
  const { signal } = events;
  const cards = gsap.utils.toArray<HTMLElement>('.project-card, .skill-cat-card, .award-card');

  for (const card of cards) {
    card.classList.add('motion-tilt');
    gsap.set(card, { transformPerspective: 950 });
    const rotateX = gsap.quickTo(card, 'rotationX', { duration: 0.34, ease: 'power3.out' });
    const rotateY = gsap.quickTo(card, 'rotationY', { duration: 0.34, ease: 'power3.out' });
    let bounds: DOMRect | undefined;

    card.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse') return;
      bounds = card.getBoundingClientRect();
      card.classList.add('motion-tilt-active');
    }, { signal });
    card.addEventListener('pointermove', event => {
      if (!bounds) return;
      const x = gsap.utils.clamp(-1, 1, ((event.clientX - bounds.left) / bounds.width - 0.5) * 2);
      const y = gsap.utils.clamp(-1, 1, ((event.clientY - bounds.top) / bounds.height - 0.5) * 2);
      rotateX(-y * 3);
      rotateY(x * 4);
      card.style.setProperty('--glare-offset', `${x * 32}%`);
    }, { signal, passive: true });

    const resetTilt = () => {
      bounds = undefined;
      rotateX(0);
      rotateY(0);
      card.classList.remove('motion-tilt-active');
    };
    card.addEventListener('pointerleave', resetTilt, { signal });
    card.addEventListener('pointercancel', resetTilt, { signal });
  }

  return () => {
    events.abort();
    for (const card of cards) {
      card.classList.remove('motion-tilt', 'motion-tilt-active');
      card.style.removeProperty('--glare-offset');
    }
  };
});

// Font metrics can shift scroll-trigger positions after the initial paint.
void document.fonts.ready.then(() => ScrollTrigger.refresh());
