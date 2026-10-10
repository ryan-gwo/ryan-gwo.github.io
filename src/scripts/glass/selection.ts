import { advanceSpring, type SpringValue } from './spring';
import { createSelectionOptics, type LensBounds } from './selection-optics';

type Bounds = { x: number; y: number; width: number; height: number };
const spring = (value: number): SpringValue => ({ value, velocity: 0 });
const energizeDuration = 185;
const animationRate = .8;

/** One velocity-preserving spring response drives geometry, optics and the text mask. */
export function createSelection(panel: HTMLElement, reducedMotion: MediaQueryList, onPaint?: (lens: LensBounds, elevation: number) => void) {
  const container = panel.querySelector<HTMLElement>('.nav-segments')!;
  const accent = panel.querySelector<HTMLElement>('.nav-accent-layer')!;
  const neutral = panel.querySelector<HTMLElement>('.nav-neutral-layer')!;
  const optics = createSelectionOptics(container, accent, neutral);
  const reducedTransparency = matchMedia('(prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)');
  const bounds = new Map<string, Bounds>();
  const state = { x: spring(0), y: spring(22), width: spring(0), height: spring(44), swell: spring(0) };
  let target: Bounds = { x: 0, y: 0, width: 0, height: 44 };
  let containerWidth = 0;
  let frame = 0;
  let lastTime = 0;
  let animationTime = performance.now();
  let energizedAt = -Infinity;
  let ready = false;
  let pending = false;
  let destination: string | undefined;
  let committed: string | undefined;
  let navigation = 0;
  let phase = 'rest';

  function paint() {
    const elevation = Math.max(0, Math.min(1, state.swell.value));
    // Optical swelling is independent of tab width interpolation. End tabs may
    // extend to the capsule boundary but never into the search/language controls.
    const width = Math.min(containerWidth + 12, state.width.value * (1 + .38 * elevation));
    const height = state.height.value * (1 + .32 * elevation);
    const x = Math.max(-6, Math.min(containerWidth + 6 - width, state.x.value - width / 2));
    const y = state.y.value - height / 2;
    const radius = Math.min(width / 2, height / 2 * (1 - .18 * elevation));
    const lens: LensBounds = { x, y, width, height, radius };
    for (const [name, value] of Object.entries(lens)) container.style.setProperty(`--selection-${name}`, `${value}px`);
    container.style.setProperty('--selection-elevation', String(elevation));
    panel.dataset.selectionPhase = phase;
    optics.paint(lens, reducedTransparency.matches ? 0 : elevation);
    onPaint?.(lens, reducedTransparency.matches ? 0 : elevation);
  }
  function tick(now: number) {
    frame = 0;
    const previousAnimationTime = animationTime;
    const realDt = Math.max(0, now - lastTime);
    const dt = realDt / 1000 * animationRate;
    lastTime = now;
    animationTime += realDt * animationRate;
    const elapsed = animationTime - energizedAt;
    const swellTarget = pending || elapsed < energizeDuration ? 1 : 0;
    advanceSpring(state.x, target.x + target.width / 2, dt);
    advanceSpring(state.y, target.y + target.height / 2, dt);
    advanceSpring(state.width, target.width, dt);
    advanceSpring(state.height, target.height, dt);
    const release = energizedAt + energizeDuration;
    if (!pending && previousAnimationTime < release && animationTime > release) {
      advanceSpring(state.swell, 1, (release - previousAnimationTime) / 1000, 20, .86);
      advanceSpring(state.swell, 0, (animationTime - release) / 1000, 30, .86);
    } else advanceSpring(state.swell, swellTarget, dt, swellTarget ? 20 : 30, .86);
    const distance = Math.abs(state.x.value - target.x - target.width / 2);
    const settled = distance < .08 && Math.abs(state.x.velocity) < 1
      && Math.abs(state.width.value - target.width) < .08 && Math.abs(state.width.velocity) < 1;
    if (settled && !pending && elapsed > 350 && Math.abs(state.swell.value) < .008 && Math.abs(state.swell.velocity) < .3) {
      place(destination ?? committed); return;
    }
    phase = pending && settled && elapsed > 350 ? 'hold' : elapsed < energizeDuration ? 'travel' : 'settle';
    paint();
    if (phase !== 'hold' || Math.abs(state.swell.velocity) > .03) frame = requestAnimationFrame(tick);
  }
  function start() {
    if (frame) return;
    lastTime = performance.now();
    frame = requestAnimationFrame(tick);
  }
  function hide() {
    cancelAnimationFrame(frame); frame = 0; ready = false; phase = 'rest';
    delete panel.dataset.selectionReady;
    panel.dataset.selectionPhase = phase;
  }
  function place(route = committed) {
    const rect = route && bounds.get(route);
    if (!rect) { hide(); return; }
    cancelAnimationFrame(frame); frame = 0;
    target = rect;
    const values = { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2, width: rect.width, height: rect.height, swell: 0 };
    for (const key of Object.keys(state) as (keyof typeof state)[]) Object.assign(state[key], { value: values[key], velocity: 0 });
    phase = 'rest'; paint(); ready = true; panel.dataset.selectionReady = 'true';
  }
  function move(route: string | undefined, energize = true) {
    destination = route;
    const rect = route && bounds.get(route);
    if (!rect) { hide(); return; }
    target = rect;
    if (!ready || reducedMotion.matches) { place(route); return; }
    if (energize) energizedAt = animationTime;
    phase = 'travel';
    start();
  }
  function refresh() {
    // Batch layout reads. Font and route swaps rebuild these small DOM copies;
    // animation frames only update cached geometry and SVG attributes.
    const parent = container.getBoundingClientRect();
    const links = [...container.querySelectorAll<HTMLElement>('a[data-route]')];
    const rows = links.filter(link => link.getClientRects().length).map(link => {
      const rect = link.getBoundingClientRect(), style = getComputedStyle(link);
      return { route: link.dataset.route!, text: link.textContent, font: style.font, letterSpacing: style.letterSpacing,
        rect: { x: rect.left - parent.left, y: rect.top - parent.top, width: rect.width, height: rect.height } };
    });
    committed = links.find(link => link.getAttribute('aria-current') === 'page')?.dataset.route;
    containerWidth = parent.width;
    bounds.clear();
    const labels = rows.map(row => {
      bounds.set(row.route, row.rect);
      const label = document.createElement('span'); label.className = 'nav-accent-label'; label.textContent = row.text;
      label.style.cssText = `left:${row.rect.x}px;top:${row.rect.y}px;width:${row.rect.width}px;height:${row.rect.height}px;font:${row.font};letter-spacing:${row.letterSpacing}`;
      return label;
    });
    neutral.replaceChildren(...labels.map(label => label.cloneNode(true)));
    optics.content.replaceChildren(...labels);
    optics.size(parent.width, parent.height);
    const route = pending ? destination : committed;
    const rect = bounds.get(route ?? '');
    if (!rect) { hide(); return; }
    if (!ready || phase === 'rest' || reducedMotion.matches) { place(route); return; }
    target = rect;
    // Preserve both velocity and optical phase through route/font/resize changes.
    start();
  }
  function begin(url: URL, signal: AbortSignal) {
    const id = ++navigation;
    const links = [...container.querySelectorAll<HTMLAnchorElement>('a[data-route]')];
    const link = links.filter(link => {
      const path = new URL(link.href).pathname;
      return url.pathname === path || (link.dataset.route !== 'home' && (url.pathname.startsWith(path) || (link.dataset.route === 'writings' && url.pathname.startsWith(path.replace('/writings/', '/writing/')))));
    }).sort((a, b) => b.pathname.length - a.pathname.length)[0];
    if (!link || link.dataset.route === committed) {
      if (pending) { pending = false; move(committed); }
      return;
    }
    pending = true;
    move(link.dataset.route);
    signal.addEventListener('abort', () => {
      queueMicrotask(() => { if (id === navigation && pending) { pending = false; move(committed); } });
    }, { once: true });
  }
  function commit() {
    pending = false;
    refresh();
    destination = committed;
    if (ready && phase !== 'rest') start();
  }
  function reset() { pending = false; refresh(); place(); }
  function destroy() { cancelAnimationFrame(frame); optics.destroy(); }
  return { refresh, begin, commit, reset, destroy };
}
