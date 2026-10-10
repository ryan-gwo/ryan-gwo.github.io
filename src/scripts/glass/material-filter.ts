import type { LensBounds } from './selection-optics';
import type { MirrorPadding } from './backdrop-mirror';

const namespace = 'http://www.w3.org/2000/svg';
export function svgNode<K extends keyof SVGElementTagNameMap>(name: K, attributes: Record<string, string | number> = {}) {
  const element = document.createElementNS(namespace, name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
  return element;
}

/** Both rendering backends use the same displacement and bounded tone curve.
 * The mirror clips its source before this filter, then clips the output to the pill. */
export function createMaterialFilter(id: string, width: number, height: number, texture: string, padding?: MirrorPadding) {
  const filter = svgNode('filter', { id, x: 0, y: 0, width: width + (padding ? padding.left + padding.right : 0), height: height + (padding ? padding.top + padding.bottom : 0),
    filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' });
  const blur = svgNode('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: 0, result: 'diffused' });
  const neutral = svgNode('feFlood', { 'flood-color': 'rgb(128 128 128)', result: 'neutral' });
  const image = svgNode('feImage', { href: texture, x: padding?.left ?? 0, y: padding?.top ?? 0, width, height, preserveAspectRatio: 'none', result: 'rim' });
  const field = svgNode('feMerge', { result: 'field' });
  field.append(svgNode('feMergeNode', { in: 'neutral' }), svgNode('feMergeNode', { in: 'rim' }));
  const displacement = svgNode('feDisplacementMap', { in: padding ? 'diffused' : 'SourceGraphic', in2: 'field',
    scale: 27, xChannelSelector: 'R', yChannelSelector: 'G', result: 'refracted' });
  const luminance = svgNode('feColorMatrix', { in: 'refracted', type: 'luminanceToAlpha', result: 'luminance' });
  const transfer = svgNode('feComponentTransfer', { in: 'luminance', result: 'protection' });
  transfer.append(svgNode('feFuncA', { type: 'table', tableValues: '.62 .58 .48 .34 .20 .10 .035 .008 0' }));
  const white = svgNode('feFlood', { 'flood-color': 'white', result: 'white' });
  const backing = svgNode('feComposite', { in: 'white', in2: 'protection', operator: 'in', result: 'backing' });
  const combined = svgNode('feComposite', { in: 'backing', in2: 'refracted', operator: 'over', result: 'lit' });
  filter.append(blur, neutral, image, field, displacement, luminance, transfer, white, backing, combined);

  // A neutral field outside the moving lens avoids moving the rest of the capsule.
  const selectorImages = Array.from({ length: 9 }, (_, index) => svgNode('feImage', { preserveAspectRatio: 'none', result: `selector-${index}` }));
  const selectorField = svgNode('feMerge', { result: 'selector-field' });
  selectorField.append(svgNode('feMergeNode', { in: 'neutral' }), ...selectorImages.map((_, index) => svgNode('feMergeNode', { in: `selector-${index}` })));
  const selectorDisplacement = svgNode('feDisplacementMap', { in: 'lit', in2: 'selector-field', scale: 0,
    xChannelSelector: 'R', yChannelSelector: 'G', result: 'raised' });
  if (padding) filter.append(...selectorImages, selectorField, selectorDisplacement);
  filter.append(svgNode('feComposite', { in: padding ? 'raised' : 'lit', in2: 'SourceGraphic', operator: 'in' }));
  let selectorReady = false;
  return {
    filter,
    tint(value: number) { blur.setAttribute('stdDeviation', String((value / 100) ** 2 * 18)); },
    textures(textures: string[]) {
      selectorImages.forEach((node, index) => node.setAttribute('href', textures[index]));
      selectorReady = true;
    },
    selection(lens: LensBounds, elevation: number) {
      if (!padding) return;
      const { x, y, width: w, height: h, radius: r } = lens;
      const xs = [x, x + r, x + w - r, x + w].map(value => value + padding.left);
      const ys = [y, y + r, y + h - r, y + h].map(value => value + padding.top);
      selectorImages.forEach((node, index) => {
        const col = index % 3, row = Math.floor(index / 3);
        node.setAttribute('x', String(xs[col])); node.setAttribute('y', String(ys[row]));
        node.setAttribute('width', String(Math.max(.01, xs[col + 1] - xs[col])));
        node.setAttribute('height', String(Math.max(.01, ys[row + 1] - ys[row])));
      });
      selectorDisplacement.setAttribute('scale', String(selectorReady ? 14 * elevation : 0));
    },
  };
}
