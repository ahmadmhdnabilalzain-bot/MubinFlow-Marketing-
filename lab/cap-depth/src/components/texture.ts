// Decode a rendered WebP plate at a chosen width into a CanvasTexture, so the
// phone tier can ask for 1024 px and desktop for 2048 px of the same art.
import { CanvasTexture, LinearFilter, SRGBColorSpace } from 'three';
import { ART_RATIO } from './layers';

function load(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`layer failed: ${url}`));
    img.src = url;
  });
}

export async function layerTexture(name: string, width: number) {
  const img = await load(`/art/${name}.webp`);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = Math.round(width / ART_RATIO);
  canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.minFilter = LinearFilter; // no mip chain: halves texture memory
  tex.generateMipmaps = false;
  return tex;
}
