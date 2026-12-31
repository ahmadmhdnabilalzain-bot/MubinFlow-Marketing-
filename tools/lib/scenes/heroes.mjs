// Hero pieces of the real-time scenes: glass, pearls, arches, dishes,
// stations, crystals, halls. Each returns an Object3D that may carry
// userData.tick(t) for its own motion.
import * as THREE from 'three';
import { fbm } from './layers.mjs';

const std = (c, r = 0.4, m = 0, o = {}) =>
  new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m,
    ...o });
const phys = (c, o) => new THREE.MeshPhysicalMaterial({ color: c, ...o });

export const glassSphere = (r = 1, c = '#dff2ff') => new THREE.Mesh(
  new THREE.SphereGeometry(r, 64, 32),
  phys(c, { roughness: 0.04, metalness: 0, transmission: 0.9, thickness: 0.8,
    ior: 1.45, transparent: true, opacity: 0.9, envMapIntensity: 1.6 }));
export const chromeSphere = (r = 1) => new THREE.Mesh(
  new THREE.SphereGeometry(r, 64, 32), std('#f2f4ff', 0.03, 1,
    { envMapIntensity: 1.8 }));
export const pearl = (r = 0.6, glow = '#fff0e0') => new THREE.Mesh(
  new THREE.SphereGeometry(r, 64, 32), phys('#f6eee8', { roughness: 0.18,
    sheen: 1, sheenColor: new THREE.Color('#ffd8f0'), clearcoat: 1,
    emissive: new THREE.Color(glow), emissiveIntensity: 0.25 }));

/** A planet: a sphere with banded land and cloud tones. */
export function planet(r, a = '#3f6fb0', b = '#d8e4ee') {
  const tex = new THREE.DataTexture(new Uint8Array(256 * 128 * 4), 256, 128);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 256; x++) {
      const k = fbm(x / 28, y / 28, 9);
      const c = new THREE.Color(a).lerp(new THREE.Color(b), k > 0.55
        ? (k - 0.55) * 3 : 0);
      tex.image.data.set([c.r * 255, c.g * 255, c.b * 255, 255],
        (y * 256 + x) * 4);
    }
  }
  tex.needsUpdate = true;
  tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 64, 32),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
  m.userData.tick = (t) => { m.rotation.y = t * 0.02; };
  return m;
}

/** A half ring of frosted glass standing in the scene. */
export function arch(r = 2, tube = 0.22) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 32, 96, Math.PI),
    phys('#dde8ff', { roughness: 0.5, transmission: 0.7, thickness: 0.6,
      transparent: true, opacity: 0.9 }));
  g.add(m);
  for (let i = 1; i <= 3; i++) {
    const e = new THREE.Mesh(new THREE.TorusGeometry(r + i * 0.7, 0.012, 8,
      96, Math.PI), new THREE.MeshBasicMaterial({ color: '#cfd8ff',
      transparent: true, opacity: 0.5 / i }));
    g.add(e);
  }
  return g;
}

export const ring = (r = 2, tube = 0.1, c = '#ffffff') => new THREE.Mesh(
  new THREE.TorusGeometry(r, tube, 24, 128),
  new THREE.MeshBasicMaterial({ color: c }));

/** A radio dish on a mast. */
export function dish() {
  const g = new THREE.Group();
  const w = std('#f2f2f0', 0.35);
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 2.2, 16), w));
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(1.3, 40, 12, 0,
    Math.PI * 2, 0, 0.7), new THREE.MeshStandardMaterial({ color: '#f4f4f2',
    roughness: 0.3, side: THREE.DoubleSide }));
  bowl.position.y = 2.5;
  bowl.rotation.set(-0.9, 0.5, 0);
  g.add(bowl);
  g.userData.tick = (t) => { bowl.rotation.y = 0.5 + Math.sin(t * 0.2) * 0.3; };
  return g;
}

/** A dark sphere station with a truss and tethered pods. */
export function station() {
  const g = new THREE.Group();
  const dark = std('#1b1d22', 0.35, 0.8);
  g.add(new THREE.Mesh(new THREE.SphereGeometry(1.2, 48, 24), dark));
  const truss = new THREE.Mesh(new THREE.BoxGeometry(9, 0.12, 0.12),
    std('#7a7f88', 0.5, 0.7));
  g.add(truss);
  for (let i = 0; i < 6; i++) {
    const x = -3.6 + i * 1.4;
    const pod = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.5, 8, 16),
      std('#d9dde3', 0.4, 0.4));
    pod.position.set(x, -0.9 - (i % 2) * 0.4, 0);
    g.add(pod);
    const tether = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01,
      0.9, 4), std('#ccc'));
    tether.position.set(x, -0.45, 0);
    g.add(tether);
  }
  g.userData.tick = (t) => { g.rotation.y = t * 0.05; };
  return g;
}

/** A cut crystal: a stretched octahedron with clear facets. */
export function crystal(s = 1) {
  const m = new THREE.Mesh(new THREE.OctahedronGeometry(s, 0),
    phys('#cfeaff', { roughness: 0.02, transmission: 1, thickness: 1.4,
      ior: 1.7, transparent: true, flatShading: true }));
  m.scale.y = 1.7;
  m.userData.tick = (t) => { m.rotation.y = t * 0.3; };
  return m;
}

/** A vault or hall: stone walls with arches and a slit of daylight. */
export function hall(o = {}) {
  const g = new THREE.Group();
  const w = o.w ?? 14;
  const h = o.h ?? 12;
  const d = o.d ?? 30;
  const wall = std(o.col ?? '#5a5855', 0.9);
  const box = (x, y, z, sx, sy, sz, m = wall) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), m);
    b.position.set(x, y, z);
    g.add(b);
  };
  box(-w / 2, h / 2, 0, 0.6, h, d);
  box(w / 2, h / 2, 0, 0.6, h, d);
  box(0, h, 0, w, 0.6, d, std('#2b2a28', 1));
  box(0, h / 2, -d / 2, w, h, 0.6);
  for (let i = 0; i < (o.levels ?? 0); i++) {
    const y = 2 + i * 2.6;
    box(-w / 2 + 1.1, y, 0, 1.8, 0.12, d * 0.9, std('#2c2f33', 0.5, 0.8));
    box(w / 2 - 1.1, y, 0, 1.8, 0.12, d * 0.9, std('#2c2f33', 0.5, 0.8));
    box(-w / 2 + 0.2, y + 0.5, 0, 0.05, 1, d * 0.9, std('#3a3d42', 0.6, 0.8));
    box(w / 2 - 0.2, y + 0.5, 0, 0.05, 1, d * 0.9, std('#3a3d42', 0.6, 0.8));
  }
  const col = o.columns ?? 0;
  for (let i = 0; i < col; i++) {
    const z = -d / 2 + (d * (i + 0.5)) / col;
    for (const x of [-w * 0.32, w * 0.32]) {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.7, h, 20),
        wall);
      c.position.set(x, h / 2, z);
      g.add(c);
    }
  }
  if (o.door) {
    const door = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.3, 40),
      std('#6e6a64', 0.5, 0.9));
    door.rotation.x = Math.PI / 2;
    door.position.set(0, 2, -d / 2 + 0.5);
    g.add(door);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.12, 12, 48),
      std('#4a4640', 0.6, 0.8));
    rim.position.copy(door.position);
    g.add(rim);
  }
  return g;
}

/** A beam of dusty light: soft at its edges, fading down its length. */
export function beam(o = {}) {
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { col: { value: new THREE.Color(o.col ?? '#fff2d0') },
      a: { value: o.a ?? 0.14 }, t: { value: 0 } },
    vertexShader: `varying vec3 n,v; varying float y;
      void main(){n=normalize(normalMatrix*normal);
      vec4 mv=modelViewMatrix*vec4(position,1.);v=normalize(-mv.xyz);
      y=uv.y;gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `varying vec3 n,v; varying float y; uniform vec3 col;
      uniform float a,t;
      void main(){float e=pow(abs(dot(normalize(n),normalize(v))),1.6);
      float f=smoothstep(0.,.25,y)*(1.-y*.6);
      gl_FragColor=vec4(col,e*f*a*(.9+.1*sin(t*.7)));}` });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(o.top ?? 0.4,
    o.bottom ?? 2.5, o.h ?? 14, 40, 1, true), mat);
  m.userData.tick = (t) => { mat.uniforms.t.value = t; };
  return m;
}

/** A glowing nebula plate: a plane with moving noise colours. */
export function nebula(w = 8, h = 4.5) {
  const mat = new THREE.ShaderMaterial({ uniforms: { t: { value: 0 } },
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position='
      + 'projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 v; uniform float t;
      float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5);}
      float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
        return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),
        h(i+vec2(1,1)),f.x),f.y);}
      void main(){vec2 q=v*4.+vec2(t*.05,0.);float a=n(q)*.6+n(q*2.)*.3
        +n(q*4.)*.1;vec3 c=mix(vec3(.1,.05,.35),vec3(1.,.4,.7),a);
        c=mix(c,vec3(.3,.8,1.),n(q*1.5+4.)*.6);gl_FragColor=vec4(c*1.3,1.);}`,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.userData.tick = (t) => { mat.uniforms.t.value = t; };
  return m;
}

/** A butterfly of points: two wings that beat and shimmer. */
export function butterfly(n = 9000) {
  const pos = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  const c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const k = Math.sqrt(Math.random());
    const side = i % 2 ? 1 : -1;
    const r = (1 + Math.sin(a * 4) * 0.35) * k;
    pos.set([side * (0.15 + Math.abs(Math.cos(a)) * r * 2.2),
      Math.sin(a) * r * 1.7, (Math.random() - 0.5) * 0.08], i * 3);
    c.setHSL(0.6 + k * 0.25 + Math.random() * 0.05, 0.9, 0.35 + k * 0.4);
    col.set([c.r, c.g, c.b], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const p = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.035,
    vertexColors: true, transparent: true, opacity: 0.95,
    blending: THREE.AdditiveBlending, depthWrite: false }));
  const base = pos.slice();
  p.userData.tick = (t) => {
    const a = geo.attributes.position;
    for (let i = 0; i < n; i++) {
      const bx = base[i * 3];
      const beat = Math.sin(t * 3) * 0.45 * Math.abs(bx);
      a.setZ(i, base[i * 3 + 2] + (bx > 0 ? 1 : -1) * beat * 0.0 + beat
        * 0.4);
      a.setX(i, bx * (1 - Math.abs(Math.sin(t * 3)) * 0.12));
    }
    a.needsUpdate = true;
  };
  return p;
}

/** A command-room floor: a lit grid map with moving signal dots. */
export function commandMap(n = 120, col = '#3dd6c6') {
  const g = new THREE.Group();
  g.add(new THREE.GridHelper(24, 48, col, '#1b3a48'));
  const dots = [];
  for (let i = 0; i < n; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8),
      new THREE.MeshBasicMaterial({ color: i % 5 ? col : '#ffd166' }));
    d.userData = { a: Math.random() * 6.28, r: 2 + Math.random() * 9,
      s: 0.05 + Math.random() * 0.25 };
    g.add(d);
    dots.push(d);
  }
  g.userData.tick = (t) => dots.forEach((d) => {
    const u = d.userData;
    d.position.set(Math.cos(u.a + t * u.s) * u.r, 0.1,
      Math.sin(u.a + t * u.s) * u.r);
  });
  return g;
}
