import type { CanvasRenderingContext2D } from "canvas";

const BLUR_RADIUS = 12;

export function boxBlurRegion(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number = BLUR_RADIUS
) {
  if (w <= 0 || h <= 0) return;

  const imageData = ctx.getImageData(x, y, w, h);
  const { data, width, height } = imageData;
  const copy = new Uint8ClampedArray(data);

  for (let pass = 0; pass < 3; pass++) {
    // horizontal pass
    for (let row = 0; row < height; row++) {
      for (let col = 0; col < width; col++) {
        let r = 0, g = 0, b = 0, a = 0, count = 0;
        for (let dx = -radius; dx <= radius; dx++) {
          const sx = Math.min(width - 1, Math.max(0, col + dx));
          const idx = (row * width + sx) * 4;
          r += copy[idx];
          g += copy[idx + 1];
          b += copy[idx + 2];
          a += copy[idx + 3];
          count++;
        }
        const idx = (row * width + col) * 4;
        data[idx] = r / count;
        data[idx + 1] = g / count;
        data[idx + 2] = b / count;
        data[idx + 3] = a / count;
      }
    }
    copy.set(data);

    // vertical pass
    for (let col = 0; col < width; col++) {
      for (let row = 0; row < height; row++) {
        let r = 0, g = 0, b = 0, a = 0, count = 0;
        for (let dy = -radius; dy <= radius; dy++) {
          const sy = Math.min(height - 1, Math.max(0, row + dy));
          const idx = (sy * width + col) * 4;
          r += copy[idx];
          g += copy[idx + 1];
          b += copy[idx + 2];
          a += copy[idx + 3];
          count++;
        }
        const idx = (row * width + col) * 4;
        data[idx] = r / count;
        data[idx + 1] = g / count;
        data[idx + 2] = b / count;
        data[idx + 3] = a / count;
      }
    }
    copy.set(data);
  }

  ctx.putImageData(imageData, x, y);
}
