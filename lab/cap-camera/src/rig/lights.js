// Per-chapter light change: the key light's colour, power and direction,
// the HDRI level and the backdrop colour are Theatre tracks, applied once
// per frame. Copy colour follows the backdrop so text never loses contrast.
import { SRGBColorSpace } from 'three';

const root = document.documentElement.style;

export function applyLight(v, { key, lamp }, scene, floor) {
  lamp.intensity = v.lamp;
  key.color.setRGB(v.keyC.r, v.keyC.g, v.keyC.b);
  key.intensity = v.keyI;
  key.position.set(Math.cos(v.keyAz) * 6.4, 6, Math.sin(v.keyAz) * 6.4);
  scene.environmentIntensity = v.env;
  const { r, g, b } = v.bgC;
  scene.background.setRGB(r, g, b, SRGBColorSpace);
  floor.material.uniforms.bg.value.setRGB(r, g, b, SRGBColorSpace);
  tone(0.2126 * r + 0.7152 * g + 0.0722 * b);
}

// Light copy on a dark backdrop: blend ink and mute by luminance.
function tone(lum) {
  const k = Math.min(1, Math.max(0, (0.5 - lum) / 0.25));
  const mix = (a, c) => Math.round(a + (c - a) * k);
  const rgb = (a, b) => `rgb(${mix(a[0], b[0])} ${mix(a[1], b[1])} `
    + `${mix(a[2], b[2])})`;
  root.setProperty('--ink', rgb([20, 22, 27], [238, 241, 247]));
  root.setProperty('--mute', rgb([90, 96, 112], [170, 179, 200]));
}
