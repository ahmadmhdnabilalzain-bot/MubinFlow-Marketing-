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
