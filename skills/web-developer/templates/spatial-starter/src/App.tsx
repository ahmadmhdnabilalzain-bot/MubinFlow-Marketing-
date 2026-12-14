// App wiring. Everything visual lives in the modules; this file only
// starts the scroll rig and pointer, picks the locale and mounts layers.
import { lazy, Suspense, useEffect } from 'react';
import { DEFAULT_LOCALE, SCROLL_SCREENS } from './config';
import { COPY } from './copy';
import { Cursor } from './interaction/Cursor';
import { Magnetic } from './interaction/Magnetic';
import { startPointer } from './interaction/pointer';
import { useReducedMotion } from './motion/reduced';
import { startNativeScroll, startScroll } from './scroll/scrollStore';
import { Overlay } from './type/Overlay';
import type { Locale } from './types';

// The 3D bundle loads after first paint: type and nav show immediately.
const CanvasShell = lazy(() => import('./shell/CanvasShell'));
const Scene = lazy(() =>
  import('./scene/Scene').then((m) => ({ default: m.Scene })));

function readLocale(): Locale {
  const q = new URLSearchParams(location.search).get('lang');
  return q === 'ar' || q === 'en' ? q : DEFAULT_LOCALE;
}

export function App() {
  const locale = readLocale();
  const reduced = useReducedMotion();
  const copy = COPY[locale];

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
  }, [locale]);

  useEffect(() => {
    document.documentElement.classList.toggle('reduced', reduced);
  }, [reduced]);

  useEffect(() => {
    const stopPointer = startPointer();
    const stopScroll = reduced ? startNativeScroll() : startScroll();
    return () => { stopPointer(); stopScroll(); };
  }, [reduced]);

  return (
    <>
      <a className="skip" href="#main">{copy.skip}</a>
      <Suspense fallback={null}>
        <CanvasShell locale={locale}>
          <Scene />
        </CanvasShell>
      </Suspense>
      <header className="nav">
        <span className="brand">{copy.brand}</span>
        <nav>
          {copy.nav.map((label) => (
            <Magnetic key={label} href="#main" className="nav-link">
              {label}
            </Magnetic>
          ))}
        </nav>
      </header>
      <Overlay locale={locale} />
      <main id="main" className="rail"
        style={reduced ? undefined
          : { height: `${SCROLL_SCREENS * 100}svh` }} />
      <Cursor />
    </>
  );
}
