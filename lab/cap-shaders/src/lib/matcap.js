import * as THREE from 'three';

// A studio matcap drawn on a 2D canvas: no file, no licence, 256 px.
// Soft key box top-left, cool fill, warm kick bottom-right, dark core.
export function makeMatcap(size = 256) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const r = size / 2;
  const base = g.createRadialGradient(r * 0.8, r * 0.7, r * 0.1, r, r, r);
  base.addColorStop(0, '#dfe5ff');
  base.addColorStop(0.45, '#5f73ff');
  base.addColorStop(0.8, '#141a66');
  base.addColorStop(1, '#05071a');
  g.fillStyle = base;
  g.fillRect(0, 0, size, size);
  g.filter = `blur(${size * 0.035}px)`;
  g.fillStyle = 'rgba(255,255,255,0.95)';
  g.fillRect(size * 0.22, size * 0.16, size * 0.3, size * 0.12);
  g.fillStyle = 'rgba(255,255,255,0.35)';
  g.fillRect(size * 0.58, size * 0.3, size * 0.06, size * 0.4);
  g.fillStyle = 'rgba(255,120,84,0.85)';
  g.fillRect(size * 0.62, size * 0.8, size * 0.24, size * 0.05);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  return t;
}
