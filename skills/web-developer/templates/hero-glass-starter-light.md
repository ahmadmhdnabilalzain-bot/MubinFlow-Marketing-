# Hero starter: Light and backdrop

Verified: 2026-12-14

The canvas root, the light and the full-screen shader.
Part of the [hero starter](hero-glass-starter.md). Write each
file to the path shown, byte for byte.

`src/Scene.jsx`

```jsx
import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { EffectComposer, Bloom, Noise, Vignette, ToneMapping }
  from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import Backdrop from './Backdrop.jsx';
import Glyph from './Glyph.jsx';
import { Fragments, Shafts } from './Fragments.jsx';
import { stepPointer, pointer, introTime, ease } from './clock.js';
import { stepScroll } from './scroll.js';


// Camera flies through Z with the scroll; the light follows the cursor.
function Rig() {
  const { camera, viewport, scene } = useThree();
  const key = useRef();
  useFrame(({ clock }, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    stepPointer(dt, clock.elapsedTime);
    const sc = stepScroll(dt);
    const e = ease.io(sc);
    camera.position.set(-e * 2.2, e * 0.6, 10 - e * 36);
    camera.lookAt(-e * 1.6, e * 0.2, 10 - e * 36 - 10);
    const l = key.current;
    l.position.set((pointer.sx - 0.5) * viewport.width * 1.3,
      -(pointer.sy - 0.5) * viewport.height * 1.3 + 0.4, 3.6);
    const bloom = ease.out(introTime() / 1.2);
    l.intensity = 520 * bloom;
    scene.environmentIntensity = 1.3 * bloom;
  });
  return (
    <>
      <spotLight ref={key} color="#ffb98a" angle={0.7} penumbra={0.9}
        distance={30} decay={2} />
      <pointLight position={[-6, 3.5, 2]} color="#6aa6ff" intensity={90}
        decay={2} />
      <spotLight position={[7, 6, 5]} color="#ffffff" intensity={340}
        angle={0.22} penumbra={0.5} decay={2} distance={16} />
      <spotLight position={[-5, -5, 5]} color="#dfeaff" intensity={200}
        angle={0.2} penumbra={0.6} decay={2} distance={16} />
      <pointLight position={[6, -3, 3]} color="#ff8a5a" intensity={50}
        decay={2} />
      <pointLight position={[2, 1, -12]} color="#ffb48a"
        intensity={70} distance={16} decay={2} />
      <pointLight position={[-3, -1, -24]} color="#7fb2ff"
        intensity={110} distance={16} decay={2} />
      <pointLight position={[2, 2, -36]} color="#ffb48a"
        intensity={150} distance={16} decay={2} />
    </>
  );
}

export default function Scene() {
  return (
    <>
      <fogExp2 attach="fog" args={['#0a0706', 0.03]} />
      <Backdrop />
      <Rig />
      <Environment resolution={256} frames={1} environmentIntensity={1.4}>
        <Lightformer form="rect" intensity={7} color="#fff1e0"
          position={[0, 5, -2]} scale={[14, 2.2, 1]} />
        <Lightformer form="rect" intensity={4} color="#cfe0ff"
          position={[-7, 1, 1]} rotation-y={Math.PI / 2} scale={[9, 3, 1]} />
        <Lightformer form="rect" intensity={3.2} color="#ffb98a"
          position={[7, 0, 1]} rotation-y={-Math.PI / 2} scale={[9, 3, 1]} />
        <Lightformer form="ring" intensity={3} color="#ffffff"
          position={[0, -3, 4]} scale={4} />
        <Lightformer form="rect" intensity={2} color="#ffffff"
          position={[0, 0, 7]} scale={[10, 1, 1]} />
      </Environment>
      <Glyph />
      <Fragments />
      <Shafts />
      <EffectComposer multisampling={4}>
        <Bloom intensity={0.55} luminanceThreshold={0.62} mipmapBlur />
        <Noise opacity={0.05} premultiply />
        <Vignette offset={0.3} darkness={0.7} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </>
  );
}
```

`src/Backdrop.jsx`

```jsx
import { useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { ShaderMaterial } from 'three';
import { backdropFrag, backdropVert } from './shaders.js';
import { introTime, pointer, ease } from './clock.js';

// Full-screen light: sits behind everything and is seen through glass.
export default function Backdrop() {
  const { size } = useThree();
  const mat = useMemo(() => new ShaderMaterial({
    vertexShader: backdropVert, fragmentShader: backdropFrag,
    depthTest: false, depthWrite: false,
    uniforms: {
      uTime: { value: 0 }, uIntro: { value: 0 }, uAspect: { value: 1 },
      uMouse: { value: [0.5, 0.5] },
    },
  }), []);
  useFrame(({ clock }) => {
    const u = mat.uniforms;
    u.uTime.value = clock.elapsedTime;
    u.uIntro.value = ease.io(introTime() / 1.1);
    u.uAspect.value = size.width / size.height;
    u.uMouse.value = [pointer.sx, 1 - pointer.sy];
  });
  return (
    <mesh renderOrder={-10} frustumCulled={false}>
      <planeGeometry args={[1, 1]} />
      <primitive object={mat} attach="material" />
    </mesh>
  );
}
```

`src/shaders.js`

```js
// Backdrop: warm key at the cursor, cool rim, haze, film grain.
export const backdropVert = /* glsl */`
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy * 2.0, 0.0, 1.0); }
`;

export const backdropFrag = /* glsl */`
precision highp float;
varying vec2 vUv;
uniform float uTime, uIntro, uAspect;
uniform vec2 uMouse;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.02; a *= 0.5; }
  return v;
}

void main() {
  vec2 uv = vUv;
  vec2 p = (uv - 0.5) * vec2(uAspect, 1.0);
  vec2 m = (uMouse - 0.5) * vec2(uAspect, 1.0);
  vec3 col = vec3(0.020, 0.014, 0.013);           // warm near-black

  // Haze drifts slowly; density is thicker near the light.
  vec2 q = p * 1.6 + vec2(uTime * 0.02, -uTime * 0.015);
  float haze = fbm(q + noise(q * 1.3 + uTime * 0.03) * 0.8);
  float dm = length(p - m);

  // Warm key: a core, a wide bloom, and shafts that fan from it.
  float core = exp(-dm * dm * 14.0);
  float wide = exp(-dm * 3.0);
  float ang = atan(p.y - m.y, p.x - m.x);
  float shafts = pow(noise(vec2(ang * 3.0, uTime * 0.05)) , 2.0);
  float key = core * 0.55 + wide * (0.16 + 0.34 * haze) + shafts * wide * 0.2;
  col += vec3(0.95, 0.36, 0.14) * key * 0.34;

  // Cool rim: grazes the top-right edge, deepens into the haze.
  float rim = smoothstep(0.1, 1.0, dot(normalize(vec2(0.7, 0.8)), p) + 0.35);
  col += vec3(0.04, 0.12, 0.24) * rim * (0.4 + 0.8 * haze);

  // Vignette and the intro: light blooms in from nothing.
  col *= 1.0 - 0.45 * smoothstep(0.35, 1.1, length(p));
  float bloom = smoothstep(0.0, 1.0, uIntro);
  col *= bloom * bloom;

  // Film grain, re-seeded every frame.
  float g = hash(gl_FragCoord.xy + fract(uTime) * 91.7) - 0.5;
  col += g * 0.028 * (0.4 + col.r * 3.0);
  gl_FragColor = vec4(max(col, 0.0), 1.0);
}
`;

// Light shaft: soft across its width, fading along its length.
export const shaftVert = /* glsl */`
varying vec2 vUv;
void main() { vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
export const shaftFrag = /* glsl */`
precision highp float;
varying vec2 vUv;
uniform vec3 uColor;
uniform float uAlpha, uTime, uSeed;
void main() {
  float across = 1.0 - abs(vUv.x - 0.5) * 2.0;
  across = pow(max(across, 0.0), 2.2);
  float along = smoothstep(0.0, 0.25, vUv.y)
    * (1.0 - smoothstep(0.55, 1.0, vUv.y));
  float flick = 0.8 + 0.2 * sin(uTime * 0.5 + uSeed * 6.2831);
  gl_FragColor = vec4(uColor, across * along * uAlpha * flick);
}
`;
```
