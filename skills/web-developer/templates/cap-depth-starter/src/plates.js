// Decode each plate at the tier's width into a texture.
import { CanvasTexture, LinearFilter, SRGBColorSpace } from 'three';
import { ART_RATIO } from './config.js';

function load(url) {
  return new Promise((ok, fail) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => fail(new Error(`plate failed: ${url}`));
    img.src = url;
  });
}

export async function plateTexture(name, width) {
  const img = await load(`${import.meta.env.BASE_URL}art/${name}.webp`);
  const c = document.createElement('canvas');
  c.width = width;
  c.height = Math.round(width / ART_RATIO);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.minFilter = LinearFilter;
  tex.generateMipmaps = false;
  return tex;
}
