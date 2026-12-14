# Hero starter: Bar, cursor and app

Verified: 2026-12-14

Navigation, the cursor follower, magnetic pull, app and entry.
Part of the [hero starter](hero-glass-starter.md). Write each
file to the path shown, byte for byte.

`src/Nav.jsx`

```jsx
import { useEffect, useRef } from 'react';
import { COPY } from './copy.js';
import { lang, freeze } from './params.js';
import { magnet } from './magnet.js';

const delay = (s) => ({
  animationDelay: `${s - (freeze ?? 0)}s`,
  animationPlayState: freeze !== null ? 'paused' : 'running',
});

function Link({ children, href = '#', cta }) {
  const ref = useRef();
  useEffect(() => magnet(ref.current,
    { radius: cta ? 150 : 110, pull: cta ? 0.4 : 0.3, max: cta ? 16 : 12 }),
  []);
  return (
    <a ref={ref} href={href} className={cta ? 'link cta' : 'link'}>
      <span className="label">{children}</span>
      {cta && (
        <svg className="arrow" viewBox="0 0 24 12" aria-hidden="true">
          <path d="M0 6h22M17 1l5 5-5 5" />
        </svg>
      )}
    </a>
  );
}

export default function Nav() {
  const c = COPY[lang];
  return (
    <header className="nav appear" style={delay(1.15)}>
      <a className="mark" href="#">{c.brand}</a>
      <nav className="links">
        {c.links.map((l) => <Link key={l}>{l}</Link>)}
      </nav>
      <Link cta>{c.cta}</Link>
    </header>
  );
}
```

`src/Cursor.jsx`

```jsx
import { useEffect, useRef } from 'react';
import { pointer } from './clock.js';
import { coarse, reduced } from './params.js';

// A dot that sticks to the pointer and a ring that trails it.
export default function Cursor() {
  const dot = useRef();
  const ring = useRef();
  useEffect(() => {
    if (coarse || reduced) return undefined;
    document.documentElement.classList.add('has-cursor');
    const r = { x: innerWidth / 2, y: innerHeight / 2, s: 1 };
    let hot = false;
    const over = (e) => { hot = !!e.target.closest('a, [data-hot]'); };
    addEventListener('pointerover', over, { passive: true });
    let id = 0;
    const loop = () => {
      r.x += (pointer.px - r.x) * 0.16;
      r.y += (pointer.py - r.y) * 0.16;
      r.s += ((hot ? 2.6 : 1) - r.s) * 0.14;
      dot.current.style.transform = `translate3d(${pointer.px}px,`
        + `${pointer.py}px,0)`;
      ring.current.style.transform = `translate3d(${r.x}px,${r.y}px,0)`
        + ` scale(${r.s.toFixed(3)})`;
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(id);
      removeEventListener('pointerover', over);
      document.documentElement.classList.remove('has-cursor');
    };
  }, []);
  if (coarse || reduced) return null;
  return (
    <>
      <div ref={dot} className="cur-dot" aria-hidden="true" />
      <div ref={ring} className="cur-ring" aria-hidden="true" />
    </>
  );
}
```

`src/magnet.js`

```js
// Magnetic pull: elements drift toward the pointer inside a radius.
import { pointer } from './clock.js';
import { coarse, reduced } from './params.js';

const items = new Set();
let running = false;

function frame() {
  for (const it of items) {
    const r = it.el.getBoundingClientRect();
    const cx = r.left + r.width / 2 - it.x;
    const cy = r.top + r.height / 2 - it.y;
    const dx = pointer.px - cx;
    const dy = pointer.py - cy;
    const d = Math.hypot(dx, dy);
    const on = pointer.active && d < it.radius;
    const f = on ? 1 - d / it.radius : 0;
    const tx = Math.max(-it.max, Math.min(it.max, dx * it.pull * f));
    const ty = Math.max(-it.max, Math.min(it.max, dy * it.pull * f));
    it.x += (tx - it.x) * 0.16;
    it.y += (ty - it.y) * 0.16;
    it.el.style.transform = `translate3d(${it.x.toFixed(2)}px,`
      + `${it.y.toFixed(2)}px,0)`;
  }
  requestAnimationFrame(frame);
}

export function magnet(el, { radius = 120, pull = 0.35, max = 14 } = {}) {
  if (coarse || reduced) return () => {};
  const it = { el, radius, pull, max, x: 0, y: 0 };
  items.add(it);
  if (!running) { running = true; requestAnimationFrame(frame); }
  return () => items.delete(it);
}
```

`src/App.jsx`

```jsx
import { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { NoToneMapping } from 'three';
import Scene from './Scene.jsx';
import Nav from './Nav.jsx';
import Headline from './Headline.jsx';
import Cursor from './Cursor.jsx';
import { COPY } from './copy.js';
import { lang, reduced, freeze } from './params.js';
import { startScroll } from './scroll.js';

function useVisible() {
  const [on, setOn] = useState(true);
  useEffect(() => {
    const f = () => setOn(!document.hidden);
    document.addEventListener('visibilitychange', f);
    return () => document.removeEventListener('visibilitychange', f);
  }, []);
  return on;
}

export default function App() {
  const visible = useVisible();
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.fonts.ready.then(() => { window.__fonts = true; });
    return startScroll();
  }, []);
  const c = COPY[lang];
  const loop = !visible ? 'never' : reduced ? 'demand' : 'always';
  return (
    <>
      <div className="stage">
        <Canvas frameloop={loop} dpr={[1, 2]} camera={{ fov: 32,
          position: [0, 0, 10], near: 0.1, far: 90 }}
        gl={{ antialias: false, toneMapping: NoToneMapping,
          powerPreference: 'high-performance' }}
        onCreated={() => { window.__ready = true; }}>
          <Scene />
        </Canvas>
      </div>
      <div className="veil" style={{ animationDelay: `${-(freeze ?? 0)}s`,
        animationPlayState: freeze !== null ? 'paused' : 'running' }} />
      <Headline />
      <p className="sub appear" style={{
        animationDelay: `${1.3 - (freeze ?? 0)}s`,
        animationPlayState: freeze !== null ? 'paused' : 'running' }}>
        {c.sub}
      </p>
      <Nav />
      <Cursor />
    </>
  );
}
```

`src/main.jsx`

```jsx
import { createRoot } from 'react-dom/client';
import '@fonts/bricolage-grotesque/standard.css';
import '@kufi/wght.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
```
