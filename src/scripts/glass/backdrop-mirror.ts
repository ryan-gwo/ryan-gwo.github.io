/*! DOM mirror adapted from simple-liquid-glass 5.3.0, MIT, lucaperullo.
 * See THIRD_PARTY_NOTICES.md. No raster capture or React runtime. */

export const MIRROR_PADDING = 72;
export type MirrorPadding = { left: number; top: number; right: number; bottom: number };
let copyId = 0;

const yieldTask = () => new Promise<void>(resolve => setTimeout(resolve, 0));

async function copySource(source: HTMLElement, current: () => boolean) {
  const copy = source.cloneNode(true) as HTMLElement;
  const computed = getComputedStyle(source);
  for (const property of Array.from(computed)) copy.style.setProperty(property, computed.getPropertyValue(property));
  // Source styles already apply document-wide. Copying MathJax's @font-face
  // sheets would reload font faces and repeatedly invalidate this mirror.
  copy.querySelectorAll('script, style, link[rel="stylesheet"], iframe, object, embed, dialog, [data-liquid-glass], .back-to-top').forEach(node => node.remove());
  const prefix = `nav-mirror-${++copyId}-`;
  const elements = [copy, ...copy.querySelectorAll('*')];
  const ids = new Map<string, string>();
  let checkpoint = performance.now();
  for (const element of elements) {
    if (element.id) { const id = `${prefix}${ids.size}`; ids.set(element.id, id); element.id = id; }
    for (const attribute of [...element.attributes]) {
      if (/^on/i.test(attribute.name) || /^(autofocus|name|data-pagefind)/.test(attribute.name)
        || (attribute.name.startsWith('data-astro-') && !attribute.name.startsWith('data-astro-cid-'))) element.removeAttribute(attribute.name);
    }
    if (element.matches('a, button, input, select, textarea, [tabindex], [contenteditable]')) {
      element.setAttribute('tabindex', '-1'); element.setAttribute('contenteditable', 'false');
    }
    if (performance.now() - checkpoint > 4) {
      await yieldTask();
      if (!current()) return;
      checkpoint = performance.now();
    }
  }
  for (const element of elements) {
    for (const attribute of [...element.attributes]) {
      let value = attribute.value.replace(/url\(['"]?#([^)'" ]+)['"]?\)/g, (match, id: string) => ids.has(id) ? `url(#${ids.get(id)})` : match);
      if ((attribute.name === 'href' || attribute.name === 'xlink:href') && value.startsWith('#') && ids.has(value.slice(1))) value = `#${ids.get(value.slice(1))}`;
      if (value !== attribute.value) element.setAttribute(attribute.name, value);
    }
    if (performance.now() - checkpoint > 4) {
      await yieldTask();
      if (!current()) return;
      checkpoint = performance.now();
    }
  }
  copy.inert = true;
  copy.setAttribute('aria-hidden', 'true');
  copy.classList.add('nav-mirror-source');
  Object.assign(copy.style, { position: 'absolute', inset: 'auto', margin: '0', transform: 'none', translate: 'none', minHeight: '0' });
  return copy;
}

/** Source DOM stays untouched. Clip BEFORE filtering to bound Safari's SourceGraphic.
 * Normal scrolling only translates cached roots; the site's one sticky sidebar is
 * measured separately. Nothing scans text or rebuilds DOM in the scroll path. */
export function createBackdropMirror(host: HTMLElement) {
  const root = document.querySelector<HTMLElement>('.nav-backdrop-mirror');
  if (!root) throw new Error('Missing navigation mirror shell');
  const filtered = document.createElement('div'); filtered.className = 'nav-mirror-filter';
  const crop = document.createElement('div'); crop.className = 'nav-mirror-crop';
  filtered.append(crop); root.replaceChildren(filtered);
  root.style.display = 'block'; root.style.visibility = 'hidden';
  const lifecycle = new AbortController();
  const { signal } = lifecycle;
  type Source = { element: HTMLElement; copy: HTMLElement; x: number; y: number };
  type Sticky = { element: HTMLElement; copy: HTMLElement; naturalY: number };
  let sources: Source[] = [];
  let sticky: Sticky[] = [];
  let box = { x: 0, y: 0, width: 0, height: 0 };
  let padding: MirrorPadding = { left: 0, top: 0, right: 0, bottom: 0 };
  let frame = 0;
  let dirty = false;
  let disposed = false;
  let revision = 0;
  let requested = 0;
  let filterId = '';
  const mutations = new MutationObserver(() => schedule(true));
  const resize = new ResizeObserver(() => schedule());

  function align() {
    // Read the bounded set of sticky elements before writing any transforms.
    const offsets = sticky.map(item => item.element.getBoundingClientRect().top - (item.naturalY - window.scrollY));
    sources.forEach(item => { item.copy.style.transform = `translate(${item.x - window.scrollX - box.x + padding.left}px,${item.y - window.scrollY - box.y + padding.top}px)`; });
    sticky.forEach((item, index) => { item.copy.style.transform = `translateY(${offsets[index]}px)`; });
  }
  function measure() {
    const bounds = host.getBoundingClientRect();
    const rows = sources.map(item => ({ item, bounds: item.element.getBoundingClientRect() }));
    const bodyColor = getComputedStyle(document.body).backgroundColor;
    const stickyRows = sources.flatMap(item => [...item.element.querySelectorAll<HTMLElement>('.cv-side')].map((element, index) => ({
      element, copy: item.copy.querySelectorAll<HTMLElement>('.cv-side')[index], position: getComputedStyle(element).position,
    })));
    box = { x: bounds.left, y: bounds.top, width: bounds.width, height: bounds.height };
    // WebKit shifts SourceGraphic coordinates if a filtered surface starts outside
    // the viewport. There are no backdrop pixels there: trim only that unused guard.
    padding = { left: Math.min(MIRROR_PADDING, Math.max(0, bounds.left)), top: Math.min(MIRROR_PADDING, Math.max(0, bounds.top)),
      right: Math.min(MIRROR_PADDING, Math.max(0, innerWidth - bounds.right)), bottom: Math.min(MIRROR_PADDING, Math.max(0, innerHeight - bounds.bottom)) };
    Object.assign(root!.style, {
      left: `${box.x - padding.left}px`, top: `${box.y - padding.top}px`,
      width: `${box.width + padding.left + padding.right}px`, height: `${box.height + padding.top + padding.bottom}px`,
      clipPath: `inset(${padding.top}px ${padding.right}px ${padding.bottom}px ${padding.left}px round ${box.height / 2}px)`,
    });
    Object.assign(filtered.style, { inset: '0', width: '100%', height: '100%' });
    crop.style.backgroundColor = bodyColor;
    sticky = [];
    for (const { item, bounds: bounds } of rows) {
      item.x = bounds.left + window.scrollX; item.y = bounds.top + window.scrollY;
      item.copy.style.width = `${bounds.width}px`; item.copy.style.height = `${bounds.height}px`;
    }
    for (const row of stickyRows) {
      if (!row.copy) continue;
      row.copy.style.transform = 'none';
      row.copy.style.position = row.position === 'sticky' ? 'relative' : row.position;
      row.copy.style.top = 'auto';
    }
    align();
    // One layout measurement per resize/route, never per animation frame.
    sticky = stickyRows.filter(row => row.position === 'sticky' && row.copy).map(row => ({
      element: row.element, copy: row.copy, naturalY: row.copy.getBoundingClientRect().top + window.scrollY,
    }));
    align();
  }
  function reveal() {
    if (!filterId || !sources.length) return;
    filtered.style.filter = `url("#${filterId}")`;
    root!.style.visibility = 'visible';
    root!.dataset.ready = '';
    host.dataset.refraction = 'mirror';
  }
  async function refresh() {
    if (disposed) return;
    const request = ++requested;
    const current = () => !disposed && request === requested;
    const started = performance.now();
    dirty = false;
    mutations.disconnect(); resize.disconnect();
    const originals = [...document.body.children].filter((element): element is HTMLElement => element instanceof HTMLElement && element.matches('main, .site-footer'));
    for (const element of originals) {
      mutations.observe(element, { subtree: true, childList: true, attributes: true, characterData: true });
      resize.observe(element);
    }
    // Sanitize detached copies in small tasks. Keep the previous source visible
    // until the entire replacement is ready, including long MathJax articles.
    const replacement: Source[] = [];
    for (const element of originals) {
      const copy = await copySource(element, current);
      if (!copy || !current()) return;
      replacement.push({ element, copy, x: 0, y: 0 });
      await yieldTask();
      if (!current()) return;
    }
    sources = replacement;
    crop.replaceChildren(...sources.map(item => item.copy));
    measure();
    reveal();
    root!.dataset.revision = String(++revision);
    performance.clearMeasures('navigation:mirror-refresh');
    performance.measure('navigation:mirror-refresh', { start: started });
  }
  function schedule(rebuild = false) {
    dirty ||= rebuild;
    if (!frame) frame = requestAnimationFrame(() => { frame = 0; if (dirty) void refresh(); else measure(); });
  }
  let scrollFrame = 0;
  function scroll() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(() => { scrollFrame = 0; align(); });
  }
  window.addEventListener('scroll', scroll, { passive: true, signal });
  window.addEventListener('resize', () => schedule(), { signal });
  window.visualViewport?.addEventListener('resize', () => schedule(), { signal });
  window.visualViewport?.addEventListener('scroll', scroll, { passive: true, signal });
  document.fonts.addEventListener('loadingdone', () => schedule(true), { signal });
  document.addEventListener('load', event => {
    if (event.target instanceof Node && sources.some(item => item.element.contains(event.target as Node))) schedule(true);
  }, { capture: true, signal });
  // The semantic navigation and SSR selection are usable before enhancement.
  schedule(true);
  return {
    update: measure,
    refresh,
    padding: () => padding,
    filter(id: string) {
      filterId = id;
      reveal();
    },
    destroy() {
      disposed = true; lifecycle.abort(); mutations.disconnect(); resize.disconnect();
      cancelAnimationFrame(frame); cancelAnimationFrame(scrollFrame);
      root!.replaceChildren(); root!.removeAttribute('style'); delete root!.dataset.ready; delete root!.dataset.revision;
    },
  };
}
