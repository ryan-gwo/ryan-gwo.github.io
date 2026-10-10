import { createEdgeRefraction } from './glass/edge-refraction';
import { createSelection } from './glass/selection';

const STORAGE_KEY = 'nav-glass-tint';
const DEFAULT_TINT = 50;

/** One persistent semantic navigation with native or bounded-mirror optics. */
export function mountNavGlass() {
  const panel = document.querySelector<HTMLElement>('[data-liquid-glass]');
  if (!panel || panel.dataset.glassMounted) return;
  const started = performance.now();
  panel.dataset.glassMounted = 'true';
  const material = panel.querySelector<HTMLElement>('.nav-material')!;
  const lifecycle = new AbortController();
  const { signal } = lifecycle;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const reducedTransparency = matchMedia('(prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)');
  const narrow = matchMedia('(max-width: 759px)');
  let optics: ReturnType<typeof createEdgeRefraction> | undefined;
  const selection = createSelection(panel, reducedMotion, (lens, elevation) => optics?.selection(lens, elevation));
  let nextNav: HTMLElement | null = null;
  const menuAnimations = new Map<HTMLDetailsElement, Animation>();
  let tint = DEFAULT_TINT;
  let geometryFrame = 0;
  let pointerFrame = 0;
  let pointerX = 0;
  let naturalWidth = 0;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved !== null && Number.isFinite(Number(saved))) tint = Math.min(100, Math.max(0, Number(saved)));
  } catch { /* Private browsing may deny storage. The control still works. */ }

  function setTint(value: number, save = false) {
    tint = Math.min(100, Math.max(0, value));
    document.documentElement.style.setProperty('--glass-tint', String(tint / 100));
    optics?.tint(tint);
    panel!.querySelectorAll<HTMLElement>('.nav-appearance').forEach(section => { section.hidden = false; });
    panel!.querySelectorAll<HTMLInputElement>('[data-glass-appearance]').forEach(input => {
      input.value = String(tint);
      input.disabled = reducedTransparency.matches;
    });
    if (save) try { localStorage.setItem(STORAGE_KEY, String(tint)); } catch { /* Session preference remains usable. */ }
  }

  function updateOptics() {
    optics?.destroy();
    optics = undefined;
    setTint(tint);
    if (!reducedTransparency.matches) {
      try { optics = createEdgeRefraction(material, panel!); }
      catch { panel!.dataset.refraction = 'fallback'; }
    }
    optics?.tint(tint);
  }

  function closeMenu(details: HTMLDetailsElement, restoreFocus = false, immediate = false) {
    const toggle = details.querySelector<HTMLElement>('summary')!;
    const content = details.querySelector<HTMLElement>('.nav-popover')!;
    const presented = getComputedStyle(content);
    const from = { opacity: presented.opacity, transform: presented.transform };
    menuAnimations.get(details)?.cancel();
    menuAnimations.delete(details);
    toggle.setAttribute('aria-expanded', 'false');
    const finish = () => {
      details.open = false;
      delete details.dataset.closing;
      menuAnimations.delete(details);
    };
    if (restoreFocus) toggle.focus({ preventScroll: true });
    if (!details.open || immediate || reducedMotion.matches) { finish(); return; }
    details.dataset.closing = 'true';
    const animation = content.animate([
      from,
      { opacity: 0, transform: 'translateY(-4px) scale(.97)' },
    ], { duration: 140, easing: 'ease-out' });
    menuAnimations.set(details, animation);
    animation.finished.then(finish).catch(() => {});
  }

  function closeMenus(restoreFocus = false, immediate = false) {
    panel!.querySelectorAll<HTMLDetailsElement>('details[open]').forEach(menu => closeMenu(menu, restoreFocus, immediate));
  }

  function openMenu(details: HTMLDetailsElement) {
    const content = details.querySelector<HTMLElement>('.nav-popover')!;
    const presented = details.open ? getComputedStyle(content) : null;
    const from = presented
      ? { opacity: presented.opacity, transform: presented.transform }
      : { opacity: '0', transform: 'translateY(-6px) scale(.94)' };
    closeMenus(false, true);
    details.open = true;
    details.querySelector('summary')?.setAttribute('aria-expanded', 'true');
    if (!reducedMotion.matches) {
      const animation = content.animate([
        from,
        { opacity: 1, transform: 'translateY(0) scale(1)' },
      ], { duration: 340, easing: getComputedStyle(panel!).getPropertyValue('--glass-spring').trim() });
      menuAnimations.set(details, animation);
      animation.finished.then(() => menuAnimations.delete(details)).catch(() => {});
    }
  }

  function geometry() {
    // Measure natural desktop width, including translated text and font zoom.
    geometryFrame = 0;
    const wasCompact = panel!.dataset.compact === 'true';
    const inner = panel!.querySelector<HTMLElement>('.nav-inner')!;
    if (!wasCompact && !narrow.matches) naturalWidth = inner.scrollWidth + 12;
    const compact = narrow.matches || naturalWidth > document.documentElement.clientWidth - 32;
    panel!.dataset.compact = String(compact);
    if (wasCompact !== compact) closeMenus(false, true);
    optics?.update();
    selection.refresh();
  }

  function scheduleGeometry() {
    if (!geometryFrame) geometryFrame = requestAnimationFrame(() => geometry());
  }

  panel.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    const summary = event.target.closest<HTMLElement>('summary');
    if (summary) {
      event.preventDefault();
      const details = summary.parentElement as HTMLDetailsElement;
      if (details.open && !details.dataset.closing) closeMenu(details);
      else openMenu(details);
      return;
    }
    if (event.target.closest('[data-glass-reset]')) { setTint(DEFAULT_TINT, true); return; }
    if (event.target.closest('[data-search-open]')) closeMenus(false, true);
    const link = event.target.closest<HTMLAnchorElement>('a');
    if (link) {
      closeMenus(false, true);
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    }
  }, { signal });
  panel.addEventListener('input', event => {
    if (event.target instanceof HTMLInputElement && event.target.matches('[data-glass-appearance]')) setTint(Number(event.target.value), true);
  }, { signal });
  panel.addEventListener('pointermove', event => {
    if (reducedMotion.matches || event.pointerType !== 'mouse') return;
    pointerX = event.clientX;
    if (!pointerFrame) pointerFrame = requestAnimationFrame(() => {
      pointerFrame = 0;
      const rect = panel.getBoundingClientRect();
      panel.style.setProperty('--glass-light-x', `${Math.min(90, Math.max(10, (pointerX - rect.left) / rect.width * 100))}%`);
    });
  }, { signal });
  panel.addEventListener('pointerleave', () => {
    cancelAnimationFrame(pointerFrame);
    pointerFrame = 0;
    panel.style.removeProperty('--glass-light-x');
  }, { signal });
  panel.addEventListener('focusout', event => {
    // FocusEvent.relatedTarget is stable while activeElement can briefly be body.
    // Closing during that gap would remove a clicked link before its click fires.
    if (event.relatedTarget instanceof Node && !panel.contains(event.relatedTarget)) closeMenus(false, true);
  }, { signal });
  document.addEventListener('pointerdown', event => {
    if (event.target instanceof Node && !panel.contains(event.target)) closeMenus();
  }, { signal });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && panel.querySelector('details[open]')) { event.preventDefault(); closeMenus(true); }
    if (event.key === 'ArrowDown' && document.activeElement?.matches('.site-nav summary')) {
      event.preventDefault();
      const details = document.activeElement.parentElement as HTMLDetailsElement;
      if (!details.open) openMenu(details);
      details.querySelector<HTMLElement>('.nav-popover a')?.focus();
    }
  }, { signal });
  window.addEventListener('resize', scheduleGeometry, { signal });
  window.addEventListener('storage', event => {
    if (event.key === STORAGE_KEY || event.key === null) {
      const value = event.newValue === null ? DEFAULT_TINT : Number(event.newValue);
      if (Number.isFinite(value)) setTint(value);
    }
  }, { signal });
  document.fonts.addEventListener('loadingdone', () => {
    // A font change can alter natural desktop width. Measure once after it settles.
    panel.dataset.compact = 'false';
    scheduleGeometry();
  }, { signal });
  reducedTransparency.addEventListener('change', updateOptics, { signal });
  reducedMotion.addEventListener('change', () => { closeMenus(false, true); selection.reset(); }, { signal });

  document.addEventListener('astro:before-preparation', event => {
    const navigation = event as Event & { to: URL; signal: AbortSignal };
    // Other listeners may cancel preparation later in the same dispatch.
    queueMicrotask(() => {
      if (!event.defaultPrevented && !navigation.signal.aborted) selection.begin(navigation.to, navigation.signal);
    });
  }, { signal });

  document.addEventListener('astro:before-swap', event => {
    const newDocument = (event as Event & { newDocument: Document }).newDocument;
    nextNav = newDocument.querySelector<HTMLElement>('[data-liquid-glass]');
    newDocument.documentElement.style.setProperty('--glass-tint', String(tint / 100));
    closeMenus(false, true);
  }, { signal });
  document.addEventListener('astro:after-swap', () => {
    // Keep the shell and selection; SSR supplies exact route/locale attributes.
    if (nextNav) {
      for (const selector of ['.brand', '.nav-links', '.nav-actions', '.mobile-nav-actions']) {
        const current = panel.querySelector(selector);
        const replacement = nextNav.querySelector(selector);
        if (current && replacement) current.replaceWith(replacement.cloneNode(true));
      }
      panel.dataset.locale = nextNav.dataset.locale;
      nextNav = null;
    }
    setTint(tint);
    panel.dataset.compact = 'false';
    geometry();
    optics?.refresh();
    selection.commit();
  }, { signal });
  document.addEventListener('astro:page-load', scheduleGeometry, { signal });
  const observer = new ResizeObserver(scheduleGeometry);
  observer.observe(panel);
  panel.querySelectorAll('summary').forEach(summary => summary.setAttribute('aria-expanded', 'false'));
  setTint(tint);
  geometry();
  updateOptics();
  window.addEventListener('pagehide', event => {
    if (event.persisted) return;
    lifecycle.abort();
    observer.disconnect();
    cancelAnimationFrame(geometryFrame);
    cancelAnimationFrame(pointerFrame);
    selection.destroy();
    menuAnimations.forEach(animation => animation.cancel());
    optics?.destroy();
  }, { signal });
  performance.measure('navigation:init', { start: started });
}
