/** Geometry-only textures. No DOM capture or main-thread pixel encoding.
 * Dome gradient and meniscus profile adapt the MIT-licensed displacement module. */
import { computeDomeConstants, domeGradient } from './displacement';

const cache = new Map<string, string[]>();
type Request = { generation: number; width: number; height: number; radius: number; kind?: 'selector' };

async function encode(canvas: OffscreenCanvas) {
  const bytes = new Uint8Array(await (await canvas.convertToBlob({ type: 'image/png' })).arrayBuffer());
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return `data:image/png;base64,${btoa(binary)}`;
}

self.onmessage = async (event: MessageEvent<Request>) => {
  const { generation, kind } = event.data;
  // A reusable nine-slice field bends with the selector without creating textures per frame.
  const { width, height, radius } = kind === 'selector'
    ? { width: 128, height: 128, radius: 48 } : event.data;
  const key = `${kind ?? 'bar'}:${width}:${height}:${radius}`;
  let textures = cache.get(key);
  if (!textures) {
    const resolution = Math.min(1.5, 1600 / width, 300 / height);
    const canvas = new OffscreenCanvas(Math.round(width * resolution), Math.round(height * resolution));
    const context = canvas.getContext('2d');
    if (!context) return;
    const pixels = context.createImageData(canvas.width, canvas.height);
    const dome = computeDomeConstants(radius * .32, radius, radius);
    const band = radius * .62;
    for (let y = 0; y < canvas.height; y++) {
      for (let x = 0; x < canvas.width; x++) {
        const px = (x + .5) / resolution;
        const py = (y + .5) / resolution;
        const dx = px - Math.max(radius, Math.min(width - radius, px));
        const dy = py - Math.max(radius, Math.min(height - radius, py));
        const length = Math.hypot(dx, dy);
        const depth = radius - length;
        const s = Math.max(0, Math.min(1, 1 - depth / band));
        const lip = 6.75 * s * s * (1 - s);
        const body = domeGradient(Math.min(length, radius), dome.Rx, dome.scaleX);
        const feather = Math.max(0, Math.min(1, depth / 1.25));
        const bend = (body * .035 + lip * (kind === 'selector' ? .43 : .34)) * feather;
        const offset = (y * canvas.width + x) * 4;
        pixels.data[offset] = Math.round(127.5 - (length ? dx / length : 0) * bend * 255);
        pixels.data[offset + 1] = Math.round(127.5 - (length ? dy / length : 0) * bend * 255);
        pixels.data[offset + 2] = 128;
        pixels.data[offset + 3] = 255;
      }
    }
    context.putImageData(pixels, 0, 0);
    if (kind === 'selector') {
      const cuts = [0, radius, width - radius, width];
      textures = [];
      for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) {
        const tile = new OffscreenCanvas((cuts[col + 1] - cuts[col]) * resolution, (cuts[row + 1] - cuts[row]) * resolution);
        tile.getContext('2d')!.drawImage(canvas, cuts[col] * resolution, cuts[row] * resolution, tile.width, tile.height, 0, 0, tile.width, tile.height);
        textures.push(await encode(tile));
      }
    } else textures = [await encode(canvas)];
    if (cache.size >= 6) cache.delete(cache.keys().next().value!);
    cache.set(key, textures);
  }
  self.postMessage({ generation, width, height, texture: textures[0], textures });
};
