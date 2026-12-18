// Layers of the real-time scenes (LEDGER 4oa, unit env-3d): sky, ground,
// water, grass, clouds and light. Plain three.js, no other code; every
// scene of presets.mjs is a list of these and of heroes.mjs pieces.
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

const hash = (x, y, s) => {
  let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};
const vnoise = (x, y, s) => {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const a = hash(x0, y0, s);
  const b = hash(x0 + 1, y0, s);
  const c = hash(x0, y0 + 1, s);
  const d = hash(x0 + 1, y0 + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
/** Fractal noise 0..1 over `oct` octaves. */
export const fbm = (x, y, s = 1, oct = 5) => {
  let a = 0.5;
  let f = 1;
  let t = 0;
  for (let i = 0; i < oct; i++) {
    t += a * vnoise(x * f, y * f, s + i);
    a *= 0.5;
    f *= 2.03;
  }
  return t;
};

/** Gradient dome with a sun glow and drifting cloud bands. */
export function sky(o) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      top: { value: new THREE.Color(o.top) },
      mid: { value: new THREE.Color(o.mid) },
      low: { value: new THREE.Color(o.low) },
      sun: { value: new THREE.Vector3(...(o.sun ?? [0, 0.2, -1])).normalize() },
      sunCol: { value: new THREE.Color(o.sunCol ?? '#fff3d0') },
      cloud: { value: o.cloud ?? 0 },
      cloudCol: { value: new THREE.Color(o.cloudCol ?? '#ffffff') },
      t: { value: 0 },
    },
    vertexShader: 'varying vec3 p; void main(){p=normalize(position);'
      + 'gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 p; uniform vec3 top,mid,low,sun,sunCol,
      cloudCol; uniform float cloud,t;
      float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5);}
      float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
        return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),
        h(i+vec2(1,1)),f.x),f.y);}
      float fb(vec2 q){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(q);
        q*=2.03;a*=.5;}return s;}
      void main(){float y=p.y;
        vec3 c=y>0.?mix(mid,top,pow(y,.6)):mix(mid,low,pow(-y,.5));
        float s=max(dot(p,normalize(sun)),0.);
        c+=sunCol*(pow(s,600.)*3.+pow(s,12.)*.35);
        if(cloud>0.&&y>0.02){vec2 q=p.xz/(y+.25)*2.2+vec2(t*.01,0.);
          float k=smoothstep(.5-cloud*.25,.78,fb(q));
          c=mix(c,cloudCol*(.75+.25*s),k*smoothstep(.02,.25,y));}
        gl_FragColor=vec4(c,1.);}`,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), mat);
  m.userData.isSky = true;
  m.userData.tick = (t) => { mat.uniforms.t.value = t; };
  return m;
}

/** A displaced ground; `h(x, z)` gives height, `col(h, slope)` colour. */
export function ground(o) {
  const geo = new THREE.PlaneGeometry(o.size, o.size, o.seg ?? 160, o.seg
    ?? 160);
  geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position;
  const cols = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const y = o.h(p.getX(i), p.getZ(i));
    p.setY(i, y);
  }
  geo.computeVertexNormals();
  const n = geo.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const c = new THREE.Color(o.col(p.getY(i), 1 - n.getY(i), p.getX(i),
      p.getZ(i)));
    cols.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: o.rough ?? 0.9, metalness: o.metal ?? 0,
    flatShading: !!o.flat }));
  m.receiveShadow = true;
  m.position.y = o.y ?? 0;
  m.userData.h = (x, z) => o.h(x, z) + (o.y ?? 0);
  return m;
}

/** A mirror floor of calm water with soft ripple rings. */
export function water(o) {
  const g = new THREE.Group();
  const mir = new Reflector(new THREE.PlaneGeometry(o.size, o.size), {
    color: new THREE.Color(o.tint ?? '#b8c4d4'), textureWidth: 512,
    textureHeight: 512 });
  mir.rotation.x = -Math.PI / 2;
  g.add(mir);
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(o.size, o.size),
    new THREE.MeshBasicMaterial({ color: o.veil ?? '#20304a',
      transparent: true, opacity: o.veilA ?? 0.25 }));
  veil.rotation.x = -Math.PI / 2;
  veil.position.y = 0.01;
  g.add(veil);
  const rings = [];
  for (let i = 0; i < (o.rings ?? 0); i++) {
    const r = new THREE.Mesh(new THREE.RingGeometry(0.97, 1, 96),
      new THREE.MeshBasicMaterial({ color: o.ringCol ?? '#ffffff',
        transparent: true, opacity: 0, depthWrite: false }));
    r.rotation.x = -Math.PI / 2;
    r.position.set(...(o.ringAt ?? [0, 0.03, 0]));
    g.add(r);
    rings.push(r);
  }
  g.userData.tick = (t) => rings.forEach((r, i) => {
    const k = (t * 0.18 + i / rings.length) % 1;
    r.scale.setScalar(0.2 + k * (o.ringMax ?? 8));
    r.material.opacity = (1 - k) * 0.5;
  });
  g.position.y = o.y ?? 0;
  return g;
}

/** Instanced blades of grass that sway in a wind; sits on `h(x, z)`. */
export function grass(o) {
  const blade = new THREE.PlaneGeometry(0.05, 0.9, 1, 4);
  blade.translate(0, 0.45, 0);
  const bp = blade.attributes.position;
  for (let i = 0; i < bp.count; i++) {
    const k = bp.getY(i) / 0.9;
    bp.setX(i, bp.getX(i) * (1 - k * 0.9));
    bp.setZ(i, k * k * 0.12);
  }
  const mat = new THREE.MeshStandardMaterial({ color: '#ffffff',
    roughness: 0.8, side: THREE.DoubleSide });
  const uni = { t: { value: 0 } };
  mat.onBeforeCompile = (s) => {
    s.uniforms.t = uni.t;
    s.vertexShader = `uniform float t;\n${s.vertexShader}`.replace(
      '#include <begin_vertex>', `vec3 transformed = position;
      vec4 ip = instanceMatrix * vec4(0.,0.,0.,1.);
      float k = position.y / 0.9;
      transformed.x += sin(t*1.6 + ip.x*.35 + ip.z*.2) * .09 * k * k;
      transformed.z += cos(t*1.2 + ip.z*.3) * .05 * k * k;`);
  };
  const n = o.count ?? 40000;
  const inst = new THREE.InstancedMesh(blade, mat, n);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const x = (Math.random() - 0.5) * o.size;
    const z = (Math.random() - 0.5) * o.size;
    const s = 0.5 + Math.random() * 0.9;
    q.setFromEuler(new THREE.Euler(0, Math.random() * 6.28, 0));
    m4.compose(new THREE.Vector3(x, o.h(x, z), z), q,
      new THREE.Vector3(1, s * (o.tall ?? 1), 1));
    inst.setMatrixAt(i, m4);
    inst.setColorAt(i, c.set(o.colour ?? '#3f8a2a').offsetHSL(
      (Math.random() - 0.5) * 0.04, 0, (Math.random() - 0.5) * 0.12));
  }
  inst.userData.tick = (t) => { uni.t.value = t; };
  return inst;
}

/** A sun and a soft fill. */
export function lights(o) {
  const g = new THREE.Group();
  const sun = new THREE.DirectionalLight(o.sun ?? '#fff1d6', o.k ?? 2.4);
  sun.position.set(...(o.at ?? [40, 60, -30]));
  g.add(sun, new THREE.HemisphereLight(o.sky ?? '#cfe3ff', o.gnd
    ?? '#6b5a48', o.fill ?? 0.9));
  return g;
}
