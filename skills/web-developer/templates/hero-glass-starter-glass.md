# Hero starter: Glass letter and fragments

Verified: 2026-12-14

The letter geometry, glass material and the second depth layer.
Part of the [hero starter](hero-glass-starter.md). Write each
file to the path shown, byte for byte.

`src/Glyph.jsx`

```jsx
import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MeshTransmissionMaterial } from '@react-three/drei';
import { makeNoonGeometry } from './glyph.js';
import { introTime, pointer, ease } from './clock.js';
import { scroll } from './scroll.js';
import { reduced } from './params.js';

// Injects a pointer-and-time vertex ripple into the glass material.
function patchDisplacement(mat, uniforms) {
  const orig = mat.onBeforeCompile;
  mat.onBeforeCompile = (shader, renderer) => {
    orig?.call(mat, shader, renderer);
    shader.uniforms.uDispT = uniforms.t;
    shader.uniforms.uDispP = uniforms.p;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>',
        '#include <common>\nuniform float uDispT;\nuniform vec2 uDispP;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float w = sin(position.y * 11.0 + uDispT * 1.3 + uDispP.x * 5.0)
          * cos(position.x * 8.0 - uDispT * 0.9 + uDispP.y * 4.0);
        transformed += normal * w * 0.007;`);
  };
  mat.needsUpdate = true;
}

export default function Glyph() {
  const { viewport } = useThree();
  const geo = useMemo(makeNoonGeometry, []);
  const group = useRef();
  const mat = useRef();
  const uniforms = useMemo(() => ({
    t: { value: 0 }, p: { value: [0, 0] } }), []);
  const spring = useRef({ rx: 0, ry: 0, vx: 0, vy: 0 });
  useLayoutEffect(() => patchDisplacement(mat.current, uniforms), [uniforms]);

  const tall = viewport.width / viewport.height < 0.8;
  const H = viewport.height * (tall ? 0.36 : 0.8);
  const baseX = tall ? 0 : viewport.width * 0.17;
  const baseY = tall ? viewport.height * 0.2 : viewport.height * 0.015;

  useFrame(({ clock }, dtRaw) => {
    const dt = Math.min(dtRaw, 0.033);
    const s = spring.current;
    const tx = (pointer.sx - 0.5) * 1.1;
    const ty = (pointer.sy - 0.5) * 0.8;
    // Damped spring with inertia: overshoots a little, then settles.
    s.vy += ((tx - s.ry) * 34 - s.vy * 5.2) * dt;
    s.vx += ((ty - s.rx) * 34 - s.vx * 5.2) * dt;
    s.ry += s.vy * dt;
    s.rx += s.vx * dt;
    const t = introTime();
    const rise = ease.out((t - 0.15) / 1.4);
    const idle = reduced ? 0 : clock.elapsedTime;
    const sc = scroll.value;
    group.current.position.set(baseX,
      baseY - (1 - rise) * viewport.height * 0.35
        + Math.sin(idle * 0.6) * 0.07, 0);
    group.current.rotation.set(s.rx + Math.sin(idle * 0.4) * 0.05 + sc * 0.6,
      s.ry + sc * 2.6 - 0.18, Math.sin(idle * 0.3) * 0.03);
    group.current.scale.setScalar(H * (0.9 + 0.1 * rise));
    uniforms.t.value = clock.elapsedTime;
    uniforms.p.value = [pointer.sx - 0.5, pointer.sy - 0.5];
  });

  return (
    <group ref={group}>
      <mesh geometry={geo}>
        <MeshTransmissionMaterial ref={mat} samples={6} resolution={640}
          transmission={1} thickness={1.0} roughness={0.03} ior={1.5}
          chromaticAberration={0.22} anisotropy={0.3} distortion={0.18}
          distortionScale={0.4} temporalDistortion={0.06} flatShading
          color="#ffffff" attenuationColor="#f3e2d0"
          attenuationDistance={9} envMapIntensity={3.2} />
      </mesh>
    </group>
  );
}
```

`src/glyph.js`

```js
// Build the noon (ن) from its real outline: extruded, with bevels.
import { ShapePath, ExtrudeGeometry } from 'three';
import noon from './noon.json';

function outline() {
  const sp = new ShapePath();
  for (const c of noon.commands) {
    if (c.type === 'M') sp.moveTo(c.x, -c.y);
    else if (c.type === 'L') sp.lineTo(c.x, -c.y);
    else if (c.type === 'Q') sp.quadraticCurveTo(c.x1, -c.y1, c.x, -c.y);
    else if (c.type === 'C') {
      sp.bezierCurveTo(c.x1, -c.y1, c.x2, -c.y2, c.x, -c.y);
    }
  }
  return sp;
}

// Returns a geometry about one unit tall, centred on the origin.
export function makeNoonGeometry() {
  const shapes = outline().toShapes(false);
  const geo = new ExtrudeGeometry(shapes, {
    depth: 70, bevelEnabled: true, bevelThickness: 34, bevelSize: 26,
    bevelSegments: 2, curveSegments: 9,
  });
  geo.computeBoundingBox();
  const bb = geo.boundingBox;
  geo.translate(-(bb.max.x + bb.min.x) / 2, -(bb.max.y + bb.min.y) / 2,
    -(bb.max.z + bb.min.z) / 2);
  geo.scale(1 / (bb.max.y - bb.min.y), 1 / (bb.max.y - bb.min.y),
    1 / (bb.max.y - bb.min.y));
  return geo;
}
```

`src/Fragments.jsx`

```jsx
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';
import { Vector3, MeshPhysicalMaterial, EdgesGeometry, LineBasicMaterial,
  ShaderMaterial, AdditiveBlending } from 'three';
import { shaftVert, shaftFrag } from './shaders.js';
import { introTime, ease } from './clock.js';
import { scroll } from './scroll.js';

// Deterministic pseudo-random so every load is the same picture.
function rng(seed) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}

function shard(rand) {
  const pts = [];
  for (let i = 0; i < 9; i += 1) {
    pts.push(new Vector3((rand() - 0.5) * 0.5, (rand() - 0.5) * 1.1,
      (rand() - 0.5) * 0.28));
  }
  return new ConvexGeometry(pts).toNonIndexed();
}

const N = 44;

// The second depth layer: small crystal fragments receding in Z.
export function Fragments() {
  const mesh = useRef();
  const data = useMemo(() => {
    const rand = rng(7);
    const geos = [shard(rand), shard(rand), shard(rand)];
    geos.forEach((g) => g.computeVertexNormals());
    const edges = geos.map((g) => new EdgesGeometry(g, 18));
    const items = Array.from({ length: N }, (_, i) => {
      const a = rand() * Math.PI * 2;
      const r = 0.9 + rand() ** 1.4 * 6.2;
      return {
        g: i % 3, pos: new Vector3(Math.cos(a) * r, Math.sin(a) * r * 0.7,
          -5 - rand() * 40),
        spin: new Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5),
        s: 0.8 + rand() * 1.5, phase: rand() * 6,
      };
    });
    return { geos, edges, items };
  }, []);
  // Thin glass: transmission with dispersion, plus bright edge lines.
  const mat = useMemo(() => new MeshPhysicalMaterial({
    color: '#e6f0f6', roughness: 0.04, metalness: 0, transmission: 1,
    thickness: 0.4, ior: 1.52, dispersion: 0.8, flatShading: true,
    envMapIntensity: 4, clearcoat: 1, attenuationColor: '#cfe4f2',
    attenuationDistance: 2,
  }), []);
  const lineMat = useMemo(() => new LineBasicMaterial({
    color: '#d4e8ff', transparent: true, opacity: 0.6,
    blending: AdditiveBlending, depthWrite: false,
  }), []);
  const meshes = useRef([]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    // The second layer arrives with the scroll; the hero stays clean.
    const k = ease.io((scroll.value - 0.03) / 0.2);
    lineMat.opacity = 0.6 * k;
    mesh.current.visible = k > 0.004;
    data.items.forEach((it, i) => {
      const m = meshes.current[i];
      if (!m) return;
      m.position.set(it.pos.x, it.pos.y + Math.sin(t * 0.3 + it.phase) * 0.12,
        it.pos.z);
      m.scale.setScalar(it.s * k);
      m.rotation.set(it.spin.x * t * 0.35 + it.phase,
        it.spin.y * t * 0.35, it.spin.z * t * 0.3);
    });
  });
  return (
    <group ref={mesh}>
      {data.items.map((it, i) => (
        <mesh key={i} ref={(el) => { meshes.current[i] = el; }}
          geometry={data.geos[it.g]} material={mat}>
          <lineSegments geometry={data.edges[it.g]} material={lineMat} />
        </mesh>
      ))}
    </group>
  );
}

const SHAFTS = [
  { c: [1.0, 0.5, 0.25], x: -3.5, z: -16, a: 0.5, w: 1.6, al: 0.09 },
  { c: [0.35, 0.6, 1.0], x: 4.0, z: -20, a: -0.45, w: 1.2, al: 0.08 },
  { c: [1.0, 0.55, 0.3], x: 1.5, z: -26, a: 0.2, w: 2.2, al: 0.07 },
  { c: [0.3, 0.55, 1.0], x: -5.0, z: -30, a: -0.3, w: 1.8, al: 0.08 },
  { c: [1.0, 0.5, 0.28], x: 5.5, z: -34, a: 0.6, w: 2.4, al: 0.06 },
  { c: [0.4, 0.65, 1.0], x: -1.0, z: -40, a: -0.15, w: 3.0, al: 0.06 },
];

// Soft beams of light behind the glass, deeper as you scroll.
export function Shafts() {
  const mats = useMemo(() => SHAFTS.map((s, i) => new ShaderMaterial({
    vertexShader: shaftVert, fragmentShader: shaftFrag,
    transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { uColor: { value: s.c }, uAlpha: { value: s.al },
      uTime: { value: 0 }, uSeed: { value: i / SHAFTS.length } },
  })), []);
  useFrame(({ clock }) => mats.forEach((m, i) => {
    m.uniforms.uTime.value = clock.elapsedTime;
    m.uniforms.uAlpha.value = SHAFTS[i].al * ease.io((introTime() - 0.3) / 1.2);
  }));
  return (
    <group>
      {SHAFTS.map((s, i) => (
        <mesh key={i} position={[s.x, 0, s.z]} rotation={[0, 0, s.a]}
          material={mats[i]} renderOrder={-5}>
          <planeGeometry args={[s.w, 34]} />
        </mesh>
      ))}
    </group>
  );
}
```
