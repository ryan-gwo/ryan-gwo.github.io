import { createBackdropMirror } from './backdrop-mirror';
import { createMaterialFilter, svgNode } from './material-filter';
import type { LensBounds } from './selection-optics';

/** Chromium samples the live backdrop. Safari uses an ordinary SVG filter on a
 * bounded decorative DOM mirror. Both share the worker's geometry and tone curve. */
export function createEdgeRefraction(material: HTMLElement, host: HTMLElement) {
  const noop = { update() {}, refresh() {}, tint(_value: number) {}, selection(_lens: LensBounds, _elevation: number) {}, destroy() {} };
  if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') return noop;
  const chromium = /(?:Chrome|Chromium|Edg|OPR)\//.test(navigator.userAgent)
    && !/(?:iPhone|iPad|iPod)/.test(navigator.userAgent)
    && CSS.supports('backdrop-filter', 'url("#glass-probe")');
  const mirror = chromium ? undefined : createBackdropMirror(host);
  const worker = new Worker(new URL('./edge-refraction.worker.ts', import.meta.url), { type: 'module' });
  const id = `nav-refraction-${Math.random().toString(36).slice(2)}`;
  const svg = svgNode('svg', { width: 0, height: 0, 'aria-hidden': 'true', focusable: 'false' });
  svg.style.cssText = 'position:absolute;pointer-events:none;overflow:hidden';
  const defs = svgNode('defs'); svg.append(defs); host.append(svg);
  let active: ReturnType<typeof createMaterialFilter> | undefined;
  type OpticalMap = { generation: number; width: number; height: number; texture: string; textures: string[] };
  let prepared: OpticalMap | undefined;
  let selectorTextures: string[] | undefined;
  let signature = '';
  let generation = 0;
  let destroyed = false;
  let tint = 50;
  let offset = { x: 0, y: 0 };
  let lastSelection: { lens: LensBounds; elevation: number } | undefined;

  function selection(lens: LensBounds, elevation: number) {
    lastSelection = { lens, elevation };
    active?.selection({ ...lens, x: lens.x + offset.x, y: lens.y + offset.y }, elevation);
  }
  function replaceFilter() {
    if (!prepared || prepared.generation !== generation || (mirror && !selectorTextures)) return;
    const next = createMaterialFilter(`${id}-${generation}`, prepared.width, prepared.height, prepared.texture, mirror?.padding());
    next.tint(tint);
    if (selectorTextures) next.textures(selectorTextures);
    defs.append(next.filter);
    const previous = active;
    active = next;
    if (mirror) mirror.filter(next.filter.id);
    else {
      material.style.setProperty('--glass-refraction', `url("#${next.filter.id}")`);
      host.dataset.refraction = 'svg';
    }
    previous?.filter.remove();
    prepared = undefined;
    if (lastSelection) selection(lastSelection.lens, lastSelection.elevation);
  }
  worker.onmessage = async (event: MessageEvent<OpticalMap>) => {
    const result = event.data;
    if (destroyed || (result.generation !== -1 && result.generation !== generation)) return;
    // Decode before replacing a valid filter, including after a viewport change.
    try {
      await Promise.all(result.textures.map(async texture => { const image = new Image(); image.src = texture; await image.decode(); }));
      if (destroyed || (result.generation !== -1 && result.generation !== generation)) return;
      if (result.generation === -1) {
        selectorTextures = result.textures;
      } else {
        prepared = result;
      }
      // WebKit can cache an empty feImage. Attach a complete, decoded filter
      // once, with a fresh identity for every geometry/texture replacement.
      replaceFilter();
    } catch { /* Keep a valid previous filter if a replacement cannot decode. */ }
  };
  worker.onerror = () => {
    worker.terminate();
    if (!active) { mirror?.destroy(); host.dataset.refraction = 'fallback'; }
  };

  function update() {
    if (destroyed) return;
    const bounds = material.getBoundingClientRect();
    const segments = host.querySelector<HTMLElement>('.nav-segments')!.getBoundingClientRect();
    offset = { x: segments.left - bounds.left, y: segments.top - bounds.top };
    mirror?.update();
    const width = Math.round(bounds.width), height = Math.round(bounds.height);
    if (width < 2 || height < 2) return;
    const radius = Math.min(width, height) / 2;
    const nextSignature = `${width}:${height}:${radius}:${JSON.stringify(mirror?.padding())}`;
    if (signature === nextSignature) return;
    signature = nextSignature;
    worker.postMessage({ generation: ++generation, width, height, radius });
  }
  update();
  if (mirror) worker.postMessage({ kind: 'selector', generation: -1 });
  return {
    update,
    refresh() { mirror?.refresh(); update(); },
    tint(value: number) { tint = value; active?.tint(value); },
    selection,
    destroy() {
      destroyed = true; worker.terminate(); mirror?.destroy(); svg.remove();
      material.style.removeProperty('--glass-refraction'); delete host.dataset.refraction;
    },
  };
}
