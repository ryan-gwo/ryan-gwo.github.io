export type LensBounds = { x: number; y: number; width: number; height: number; radius: number };
const ns = 'http://www.w3.org/2000/svg';
const node = <K extends keyof SVGElementTagNameMap>(tag: K, attributes: Record<string, string> = {}) => {
  const result = document.createElementNS(ns, tag);
  for (const [key, value] of Object.entries(attributes)) result.setAttribute(key, value);
  return result;
};

/** Filter only the small decorative label layer, including in Safari. The real links
 * retain hit areas, names and focus rings. A final clip follows displacement. */
export function createSelectionOptics(container: HTMLElement, accent: HTMLElement, neutral: HTMLElement) {
  const id = `selection-${Math.random().toString(36).slice(2)}`;
  const svg = node('svg', { width: '0', height: '0', 'aria-hidden': 'true', focusable: 'false' });
  svg.style.cssText = 'position:absolute;pointer-events:none;overflow:hidden';
  const defs = node('defs');
  const clip = node('clipPath', { id: `${id}-inside`, clipPathUnits: 'userSpaceOnUse' });
  const rect = node('rect'); clip.append(rect);
  const outside = node('clipPath', { id: `${id}-outside`, clipPathUnits: 'userSpaceOnUse' });
  const path = node('path', { 'clip-rule': 'evenodd', 'fill-rule': 'evenodd' }); outside.append(path);
  const filter = node('filter', { id, filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' });
  const images = Array.from({ length: 9 }, (_, i) => node('feImage', { preserveAspectRatio: 'none', result: `tile${i}` }));
  const merge = node('feMerge', { result: 'field' });
  images.forEach((_, i) => merge.append(node('feMergeNode', { in: `tile${i}` })));
  const displacement = node('feDisplacementMap', { in: 'SourceGraphic', in2: 'field', scale: '0', xChannelSelector: 'R', yChannelSelector: 'G' });
  filter.append(...images, merge, displacement);
  const backdrop = filter.cloneNode(true) as SVGFilterElement;
  backdrop.id = `${id}-backdrop`;
  const backdropImages = [...backdrop.querySelectorAll('feImage')];
  const backdropDisplacement = backdrop.querySelector('feDisplacementMap')!;
  const chromium = /(?:Chrome|Chromium|Edg|OPR)\//.test(navigator.userAgent) && !/(?:iPhone|iPad|iPod)/.test(navigator.userAgent);
  defs.append(clip, outside, filter, backdrop); svg.append(defs); container.append(svg);
  accent.style.clipPath = `url("#${id}-inside")`;
  neutral.style.clipPath = `url("#${id}-outside")`;
  const content = document.createElement('span'); content.className = 'nav-refracted-labels'; accent.append(content);
  let width = 0;
  let height = 0;
  let ready = false;
  let disposed = false;
  let worker: Worker | undefined;
  let last: { lens: LensBounds; elevation: number } | undefined;
  try {
    if (typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined') {
      worker = new Worker(new URL('./edge-refraction.worker.ts', import.meta.url), { type: 'module' });
      worker.onmessage = (event: MessageEvent<{ textures: string[] }>) => {
        if (disposed) return;
        images.forEach((image, i) => {
          image.setAttribute('href', event.data.textures[i]);
          backdropImages[i].setAttribute('href', event.data.textures[i]);
        });
        ready = true;
        if (last) paint(last.lens, last.elevation);
      };
      worker.onerror = () => worker?.terminate();
      worker.postMessage({ kind: 'selector', generation: 1 });
    }
  } catch { /* A clipped sharp label remains legible when worker support is absent. */ }

  function paint(lens: LensBounds, elevation: number) {
    last = { lens, elevation };
    const { x, y, width: w, height: h, radius: r } = lens;
    for (const [key, value] of Object.entries({ x, y, width: w, height: h, rx: r, ry: r })) rect.setAttribute(key, String(value));
    // One even-odd path removes the undistorted glyphs underneath the lens.
    path.setAttribute('d', `M-20 -20H${width + 20}V${height + 20}H-20Z M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`);
    if (!ready || elevation < .002) {
      content.style.filter = 'none'; container.style.removeProperty('--selection-refraction'); return;
    }
    const xs = [x, x + r, x + w - r, x + w];
    const ys = [y, y + r, y + h - r, y + h];
    images.forEach((image, i) => {
      const col = i % 3, row = Math.floor(i / 3);
      image.setAttribute('x', String(xs[col])); image.setAttribute('y', String(ys[row]));
      image.setAttribute('width', String(Math.max(.01, xs[col + 1] - xs[col])));
      image.setAttribute('height', String(Math.max(.01, ys[row + 1] - ys[row])));
      if (chromium) {
        const tile = backdropImages[i];
        tile.setAttribute('x', String(xs[col] - x)); tile.setAttribute('y', String(ys[row] - y));
        tile.setAttribute('width', String(Math.max(.01, xs[col + 1] - xs[col])));
        tile.setAttribute('height', String(Math.max(.01, ys[row + 1] - ys[row])));
      }
    });
    displacement.setAttribute('scale', String(18 * elevation));
    content.style.filter = `url("#${id}")`;
    if (chromium) {
      for (const [key, value] of Object.entries({ x: -12, y: -12, width: w + 24, height: h + 24 })) backdrop.setAttribute(key, String(value));
      backdropDisplacement.setAttribute('scale', String(14 * elevation));
      container.style.setProperty('--selection-refraction', `url("#${backdrop.id}")`);
    }
  }
  return {
    content,
    size(w: number, h: number) {
      width = w; height = h;
      for (const [key, value] of Object.entries({ x: -20, y: -20, width: w + 40, height: h + 40 })) filter.setAttribute(key, String(value));
    },
    paint,
    destroy() { disposed = true; worker?.terminate(); svg.remove(); accent.replaceChildren(); neutral.replaceChildren(); },
  };
}
