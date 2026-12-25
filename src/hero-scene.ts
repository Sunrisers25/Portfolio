import {
  BufferGeometry, EdgesGeometry, Group, IcosahedronGeometry, LineBasicMaterial, LineLoop,
  LineSegments, OrthographicCamera, Points, PointsMaterial, Scene, Vector3, WebGLRenderer
} from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function mountHeroScene(hero: HTMLElement): (() => void) | undefined {
  const canvas = hero.querySelector<HTMLCanvasElement>('.hero-canvas');
  if (!canvas || !('ResizeObserver' in window)) return;

  const compact = window.matchMedia('(max-width: 700px), (pointer: coarse)').matches;
  const lightweight = compact || (navigator.hardwareConcurrency || 4) <= 4;
  const settings = {
    alpha: true,
    antialias: !lightweight,
    failIfMajorPerformanceCaveat: true,
    powerPreference: 'low-power'
  } as const;
  const context = canvas.getContext('webgl2', settings);
  if (!(context instanceof WebGL2RenderingContext)) return;

  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, context, ...settings });
  } catch {
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lightweight ? 1 : 1.5));
  const scene = new Scene();
  const camera = new OrthographicCamera(-4, 4, 2.6, -2.6, 0.1, 30);
  camera.position.z = 10;

  const events = new AbortController();
  const { signal } = events;
  const model = new Group();
  scene.add(model);

  const color = getComputedStyle(hero).getPropertyValue('--primary').trim();
  const core = new IcosahedronGeometry(1.42, lightweight ? 0 : 1);
  const edges = new EdgesGeometry(core);
  const meshInk = new LineBasicMaterial({ color, transparent: true, opacity: 0.25 });
  const wireframe = new LineSegments(edges, meshInk);
  model.add(wireframe);

  const nodeInk = new PointsMaterial({ color, transparent: true, opacity: 0.48, size: lightweight ? 1.35 : 2.3 });
  if (!lightweight) model.add(new Points(core, nodeInk));

  const orbitInk = new LineBasicMaterial({ color, transparent: true, opacity: 0.17 });
  const ringSegments = lightweight ? 48 : 96;
  const ringGeometry = new BufferGeometry().setFromPoints(
    Array.from({ length: ringSegments }, (_, i) => {
      const angle = i / ringSegments * Math.PI * 2;
      return new Vector3(Math.cos(angle) * 1.98, Math.sin(angle) * 1.98, 0);
    })
  );
  const ring = new LineLoop(ringGeometry, orbitInk);
  ring.rotation.set(0.86, -0.29, 0.45);
  model.add(ring);
  if (!lightweight) {
    const crossRing = new LineLoop(ringGeometry, orbitInk);
    crossRing.rotation.set(1.09, 0.72, -0.43);
    model.add(crossRing);
  }

  const pointer = { x: 0, y: 0 };
  let centerX = 0;
  let tiltX = 0;
  let tiltY = 0;
  let phase = 0;
  let scrollDepth = 0;
  let frameBudget = 0;
  let inView = false;
  let rendering = false;
  let contextLost = false;

  function resize() {
    const { clientWidth: width, clientHeight: height } = hero;
    if (!width || !height) return;
    const halfWidth = (width / height) * 2.6;
    camera.left = -halfWidth;
    camera.right = halfWidth;
    camera.updateProjectionMatrix();
    centerX = halfWidth * (width < 700 ? 0.27 : 0.09);
    model.position.x = centerX;
    model.position.y = width < 700 ? -0.2 : 0.05;
    renderer.setSize(width, height, false);
  }

  if (!compact) {
    hero.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse') return;
      const bounds = hero.getBoundingClientRect();
      pointer.x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
      pointer.y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
    }, { signal, passive: true });
    hero.addEventListener('pointerleave', () => {
      pointer.x = 0;
      pointer.y = 0;
    }, { signal });
  }

  const scrollTrigger = ScrollTrigger.create({
    trigger: hero,
    start: 'top top',
    end: 'bottom top',
    onUpdate: ({ progress }) => { scrollDepth = progress; }
  });
  scrollDepth = scrollTrigger.progress;

  function render(_time: number, delta: number) {
    frameBudget += delta;
    if (lightweight && frameBudget < 1000 / 30) return;
    const seconds = Math.min(frameBudget, 50) / 1000;
    frameBudget = 0;
    phase += seconds;
    const damping = 1 - Math.exp(-seconds * 5);
    tiltX += (pointer.y - tiltX) * damping;
    tiltY += (pointer.x - tiltY) * damping;

    model.rotation.set(0.16 + tiltX * 0.18, phase * 0.15 + tiltY * 0.27 + scrollDepth * 0.75, -0.1);
    model.position.x = centerX + tiltY * 0.2;
    model.scale.setScalar(1 + scrollDepth * 0.11);
    wireframe.rotation.z = Math.sin(phase * 0.35) * 0.16;
    renderer.render(scene, camera);
  }

  function syncRendering() {
    const shouldRender = inView && !document.hidden && !contextLost;
    if (shouldRender === rendering) return;
    rendering = shouldRender;
    if (rendering) gsap.ticker.add(render);
    else gsap.ticker.remove(render);
  }

  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    contextLost = true;
    hero.classList.remove('hero-webgl');
    syncRendering();
  }, { signal });
  canvas.addEventListener('webglcontextrestored', () => {
    contextLost = false;
    resize();
    hero.classList.add('hero-webgl');
    syncRendering();
  }, { signal });
  document.addEventListener('visibilitychange', syncRendering, { signal });

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(hero);
  const visibility = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncRendering();
  });
  visibility.observe(hero);
  resize();
  renderer.render(scene, camera);
  hero.classList.add('hero-webgl');

  return () => {
    events.abort();
    gsap.ticker.remove(render);
    resizeObserver.disconnect();
    visibility.disconnect();
    scrollTrigger.kill();
    hero.classList.remove('hero-webgl');
    edges.dispose();
    core.dispose();
    ringGeometry.dispose();
    meshInk.dispose();
    nodeInk.dispose();
    orbitInk.dispose();
    renderer.dispose();
  };
}
