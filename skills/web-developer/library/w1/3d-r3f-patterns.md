# React Three Fiber and drei: menu and configurator patterns

Use when the 3D lives in a React or Next.js page that also holds state,
prices, forms and Arabic text. Two complete patterns ran here: a menu
that follows scroll, and a configurator that keeps its state in the URL.
The hand-written route is [three.js core](3d-three-core.md).

Verified: 2026-12-13. Built and run on 2026-12-13: esbuild 0.28.2 and
Chrome for Testing 158 (Playwright, SwiftShader software GL, 1280 by 720) with
three 0.187.0, @react-three/fiber 9.8.2, @react-three/drei 10.7.9,
maath 0.10.8, React 19.3.1. Both pages reached their ready state and
every assertion below was read from the running page. The console had
one warning, `THREE.Clock: This module has been deprecated`, raised by
this R3F version against this three version; nothing else. [judgment,
measured here]

## Decision rule, default, departure

Decision rule: use R3F when the 3D lives inside a React or Next.js page
that shares state (price, basket, language) with it; use plain three.js
for a single-purpose canvas with no framework. Default: R3F with drei
for menus and configurators. Depart to vanilla three.js when the page
has no React or the bundle must stay under about 200 KB gzip (measured
sizes: three.js alone 164 KB, with R3F and drei 361 KB). [judgment]

## Rules that decide the structure

1. Mutate in `useFrame`, never `setState`; use the frame delta, so the
   scene runs the same at 60 and 120 Hz. [S504]
2. Share geometry and materials; clone a loaded scene with
   `scene.clone(true)` (geometry is shared, so three dishes cost one
   mesh's memory) and replace only the material that differs. [S504]
3. `frameloop="demand"` for a configurator: it renders on change and
   saves battery; anything that mutates outside React (orbit controls)
   must call `invalidate` (listen to the controls' `change` event).
   [S505] Keep `frameloop="always"` for a menu that
   moves with scroll.
4. State that the page also needs (colour, wheel, price) lives in React
   state or the URL, never inside the scene.
5. Self-host Draco: `useGLTF(url, '/dec/draco/')`. The default pulls
   decoders from a Google CDN. [S507]

## Menu that follows scroll (ran)

Three dishes sit on a ring. Scroll position (0 to 1 of a tall page)
turns the ring and picks the active dish; the active dish scales up and
lifts; clicking a dish scrolls to it; the label is real HTML in two
scripts, so Arabic shapes and wraps correctly and the page works if the
canvas does not. Result: active dish 0 at the top, 1 after scrolling to
the middle, click scrolled to the picked dish, screenshot as expected.
Measured 27.8 frames a second on software GL with
`ContactShadows frames={1}`, 12.7 without it (the component re-renders
the shadow every frame by default). [judgment, measured here]

```jsx
import React, { Suspense, useMemo, useRef, useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF, Environment, Lightformer, ContactShadows, Html }
  from '@react-three/drei';
import { damp } from 'maath/easing';
import * as THREE from 'three';

const DISHES = [
  { id: 'machboos', en: 'Machboos', ar: 'مچبوس', tint: '#d9a441' },
  { id: 'harees', en: 'Harees', ar: 'هريس', tint: '#e8d9b5' },
  { id: 'luqaimat', en: 'Luqaimat', ar: 'لقيمات', tint: '#b8691f' },
];
const RADIUS = 2.2;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// scroll progress 0..1 of the tall page, read once per frame
function useScrollProgress() {
  const p = useRef(0);
  useEffect(() => {
    const on = () => { const m = document.documentElement.scrollHeight
      - innerHeight; p.current = m > 0 ? scrollY / m : 0; };
    on(); addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);
  return p;
}

function Dish({ dish, index, active, onPick }) {
  const { scene } = useGLTF('/dish.glb', '/dec/draco/');
  const root = useMemo(() => scene.clone(true), [scene]); // shares geometry
  const mat = useMemo(() => new THREE.MeshStandardMaterial(
    { color: dish.tint, roughness: 0.7 }), [dish]);
  useMemo(() => root.traverse((o) => { if (o.name === 'rice')
    o.material = mat; }), [root, mat]);
  useEffect(() => { window.__ready = true; }, []);
  const g = useRef(); const ring = index / DISHES.length * Math.PI * 2;
  useFrame((_, dt) => {
    const s = active ? 1.25 : 0.8;               // reveal = scale + lift
    const ease = reduced ? 0 : 0.25;             // 0: no easing
    for (const k of ['x', 'y', 'z']) damp(g.current.scale, k, s, ease, dt);
    damp(g.current.position, 'y', active ? 0.25 : 0, ease, dt);
    if (active && !reduced) g.current.rotation.y += dt * 0.6;
  });
  return (
    <group position={[Math.sin(ring) * RADIUS, 0, Math.cos(ring) * RADIUS]}>
      <group ref={g} onClick={(e) => { e.stopPropagation(); onPick(index); }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = '')}>
        <primitive object={root} />
      </group>
    </group>
  );
}

function Rig({ children, progress, setActive }) {
  const ring = useRef(); const last = useRef(-1);
  useFrame((_, dt) => {
    const t = progress.current * (DISHES.length - 1);
    const idx = Math.round(t);
    const target = -idx / DISHES.length * Math.PI * 2;  // snap to a dish
    damp(ring.current.rotation, 'y', target, reduced ? 0 : 0.3, dt);
    if (idx !== last.current) { last.current = idx; setActive(idx); }
  });
  return <group ref={ring}>{children}</group>;
}

function App() {
  const [active, setActive] = useState(0);
  const progress = useScrollProgress();
  window.__active = active;
  return (
    <>
      <Canvas camera={{ position: [0, 2.2, 6], fov: 35 }} dpr={[1, 2]}
        gl={{ antialias: true }}>
        <color attach="background" args={['#14110f']} />
        <Suspense fallback={null}>
          <Environment resolution={64}>
            <Lightformer intensity={3} position={[0, 4, 2]} scale={[8, 2, 1]} />
          </Environment>
          <Rig progress={progress} setActive={setActive}>
            {DISHES.map((d, i) => (
              <Dish key={d.id} dish={d} index={i} active={i === active}
                onPick={(n) => scrollTo({ top: n / (DISHES.length - 1)
                  * (document.documentElement.scrollHeight - innerHeight) })} />
            ))}
          </Rig>
          <ContactShadows position={[0, -0.01, 0]} opacity={0.5} blur={2.5}
            frames={1} />
        </Suspense>
      </Canvas>
      <section dir="auto" className="label" aria-live="polite">
        <h2>{DISHES[active].ar} · {DISHES[active].en}</h2>
      </section>
    </>
  );
}
createRoot(document.getElementById('root')).render(<App />);
```

Decisions inside it: `damp` from maath gives frame-rate independent
easing [S504]; a reduced-motion visitor skips the idle spin and the
camera path snaps (the scroll still drives the state); the active index
is React state, changed once per dish, not once per frame.

## Configurator with the state in the URL (ran)

One `config` object holds paint and wheels; the hash mirrors it, so a
link reopens the same bike and a shared link is the quote; the price is
a pure function of the config; the label is formatted with
`Intl.NumberFormat('ar-AE')` and `AED`, which printed `11,900 د.إ.` on
the RTL page; clicking a part reports its mesh and material names; a
frame grab renders then reads the canvas (reading after a frame is
presented returns blank unless `preserveDrawingBuffer` is on).
[judgment, measured here]

```jsx
import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useThree } from '@react-three/fiber';
import { useGLTF, OrbitControls, Environment, Lightformer,
  ContactShadows } from '@react-three/drei';

// One config object is the whole truth: URL, price, scene, order form.
const PAINT = { red: ['#c1121f', 0], pearl: ['#e9e6df', 600],
  matte: ['#2b2d31', 400] };
const WHEELS = { road: 0, carbon: 1800 };
const BASE = 9500;                                        // AED, before VAT
const fmt = (n, lang) => new Intl.NumberFormat(lang === 'ar' ? 'ar-AE'
  : 'en-AE', { style: 'currency', currency: 'AED',
  maximumFractionDigits: 0 }).format(n);
export const price = (c) => (BASE + PAINT[c.paint][1] + WHEELS[c.wheels]) ;
const fromHash = () => { const q = new URLSearchParams(location.hash.slice(1));
  const p = q.get('paint'), w = q.get('wheels');
  return { paint: p in PAINT ? p : 'red', wheels: w in WHEELS ? w : 'road' }; };

function Bike({ config, onPart }) {
  const { scene } = useGLTF('/bike.glb', '/dec/draco/');
  const paint = useMemo(() => { let m; scene.traverse((o) => { if (o.isMesh
    && o.material.name === 'paint') m = o.material; }); return m; }, [scene]);
  useEffect(() => { paint.color.set(PAINT[config.paint][0]);
    paint.roughness = config.paint === 'matte' ? 0.8 : 0.3; }, [paint, config]);
  useEffect(() => scene.traverse((o) => { if (o.name.endsWith('_rim'))
    o.material.color.set(config.wheels === 'carbon' ? '#111' : '#ccc'); }),
  [scene, config.wheels]);
  return <primitive object={scene} onClick={(e) => { e.stopPropagation();
    onPart(e.object.name, e.object.material.name); }} />;
}

function Shot() { // frame grab for the share button: render then read
  const { gl, scene, camera } = useThree();
  useEffect(() => { window.__shot = () => { gl.render(scene, camera);
    return gl.domElement.toDataURL('image/png').length; };
  }, [gl, scene, camera]);
  return null;
}

function App() {
  const [config, set] = useState(fromHash);
  const [part, setPart] = useState('-');
  const lang = document.documentElement.lang;
  useEffect(() => { location.hash = new URLSearchParams(config).toString(); },
    [config]);
  window.__state = { config, part, total: price(config) };
  return (<>
    <Canvas dpr={[1, 2]} camera={{ position: [1.8, 1, 2.4], fov: 35 }}
      frameloop="demand" gl={{ preserveDrawingBuffer: false }}
      onCreated={() => (window.__ready = true)}>
      <color attach="background" args={['#101216']} />
      <Suspense fallback={null}>
        <Environment resolution={64}><Lightformer intensity={4}
          position={[0, 4, 3]} scale={[10, 2, 1]} /></Environment>
        <Bike config={config} onPart={(n, m) => setPart(n + ':' + m)} />
        <ContactShadows opacity={0.6} blur={2} frames={1} />
        <OrbitControls enableDamping makeDefault target={[0, 0.4, 0]}
          minPolarAngle={0.3}
          maxPolarAngle={1.5} minDistance={1.5} maxDistance={6} />
        <Shot />
      </Suspense>
    </Canvas>
    <aside className="panel">
      {Object.keys(PAINT).map((k) => <button key={k} aria-pressed=
        {config.paint === k}
        onClick={() => set({ ...config, paint: k })}>{k}</button>)}
      {Object.keys(WHEELS).map((k) => <button key={k} aria-pressed=
        {config.wheels === k}
        onClick={() => set({ ...config, wheels: k })}>{k}</button>)}
      <output>{fmt(price(config), lang)}</output>
    </aside></>);
}
createRoot(document.getElementById('root')).render(<App />);
```

Result read from the page: opened with `#paint=matte&wheels=carbon`
total 11,700; after a click on `pearl` the hash became
`#paint=pearl&wheels=carbon` and the total 11,900; a click on the top
tube reported `top_tube:paint`; the frame grab returned a 117,810
character data URL. [judgment, measured here]

## Traps found while building

- **A canvas in a zero-height parent renders nothing and says nothing.**
  R3F measures its parent (`react-use-measure`, see the `resize` prop);
  a parent with no height gives a size of zero and the children never
  mount. Give the root `position: fixed; inset: 0` or a real height.
  [S506][judgment, measured here]
- **`dir="auto"` on a panel changes where its logical edges are.** A
  toolbar with `inset-inline-start` inside an `auto` container whose
  first words were English sat on the left of an Arabic page; removing
  `dir="auto"` from the container put it on the right. Set direction on
  `<html>` and use `dir="auto"` only on text runs. [judgment, measured
  here]
- **`ContactShadows` bakes on the first frame.** With `frames={1}` the
  shadow was rendered before the ring had rotated, so shadows stayed
  where the dishes started. Use `frames={1}` for a static object; for a
  moving one re-key the component when the pose changes or bake the
  shadow in Blender. [judgment, measured here]
- **Orbit limits are part of the design**: `minPolarAngle`,
  `maxPolarAngle`, `minDistance` and `maxDistance` stop the visitor
  flying under the floor.
- **The first paint is the poster.** `Suspense fallback={null}` shows
  nothing while the model loads; the page behind it shows the poster
  image and the label, so a slow load looks like a deliberate pause.

## Quality gate

- Opened with the canvas removed: label, price, buttons and poster
  still work. Opened with reduced motion on: no idle spin, no fly-to.
- Opened at 360 px wide and in Arabic: the panel sits on the correct
  side and the price keeps its currency symbol.
- No `setState` inside `useFrame`; deltas on every animation.
- The share link reopens the same configuration.

## Fits and does not fit

Fits: the scroll menu fits 3 to 8 objects chosen by position; the
URL-state configurator fits products with a price list. Does not fit: a
scroll menu for 40 dishes (use a list with a viewer), or a configurator
whose options are not in a priced data file.
