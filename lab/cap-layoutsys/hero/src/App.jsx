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
