// The air: a soft glow for a lit station and slow dust along the path.
import * as THREE from "three";

let glowTex = null;
function glowTexture() {
  if (glowTex) return glowTex;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const x = c.getContext("2d");
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(245,212,66,0.5)");
  g.addColorStop(0.25, "rgba(245,212,66,0.16)");
  g.addColorStop(1, "rgba(245,212,66,0)");
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  glowTex = new THREE.CanvasTexture(c);
  glowTex.colorSpace = THREE.SRGBColorSpace;
  return glowTex;
}

export function glowSprite(at) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(),
    blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  s.scale.setScalar(9);
  s.position.copy(at);
  return s;
}

function dot() {
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const x = c.getContext("2d");
  const g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g; x.fillRect(0, 0, 32, 32);
  return new THREE.CanvasTexture(c);
}

export function dust(n, curve) {
  const pos = new Float32Array(n * 3), seed = new Float32Array(n);
  const p = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    curve.getPointAt(Math.random(), p);
    const r = 3 + Math.random() * 16, a = Math.random() * 6.283;
    pos.set([p.x + (Math.random() - 0.5) * 8, p.y + Math.sin(a) * r * 0.6,
      p.z + Math.cos(a) * r], i * 3);
    seed[i] = Math.random() * 6.283;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ size: 0.35, map: dot(), color: 0xc9d2dd,
    transparent: true, opacity: 0.45, depthWrite: false,
    blending: THREE.AdditiveBlending });
  const points = new THREE.Points(geo, mat);
  const base = pos.slice();
  return { points, update(t) {
    const a = geo.attributes.position.array;
    for (let i = 0; i < n; i++) {
      a[i * 3 + 1] = base[i * 3 + 1] + Math.sin(t * 0.3 + seed[i]) * 0.6;
    }
    geo.attributes.position.needsUpdate = true;
  } };
}
