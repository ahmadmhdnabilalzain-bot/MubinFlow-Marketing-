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
