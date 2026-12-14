'use client';
// Lives in the layout, so it survives every navigation: the canvas,
// the audio element, the header and the HUD are mounted exactly once.
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { createScene } from '../../shared/scene.js';
import { ROUTES, BRAND, routeForPath } from '../../shared/routes.js';
import { wireSound } from '../../shared/audio.js';
import { startHud } from '../../shared/hud.js';
import { resetFocus } from '../../shared/a11y.js';
import { magnetise } from '../../shared/magnet.js';
import { jump, smooth } from '../../shared/smooth.js';
import { INTENT } from '../lib/route-intent';
import TransitionLink from './TransitionLink';

type Scene = ReturnType<typeof createScene>;
const href = (slug: string) => (slug ? `/${slug}` : '/');

export default function Stage({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const route = routeForPath(path);
  const scene = useRef<Scene | null>(null);
  const first = useRef(true);

  useEffect(() => {
    const canvas = document.getElementById('scene') as HTMLCanvasElement;
    const audio = document.getElementById('bed') as HTMLAudioElement;
    const s = createScene(canvas, { route: routeForPath(location.pathname) });
    scene.current = s;
    wireSound(document.querySelector('.snd') as HTMLElement, audio);
    const timer = startHud(document.getElementById('hud')!, s, audio);
    document.body.classList.toggle('no-gl', s.tier === 'none');
    document.documentElement.classList.add('js');
    magnetise(document.querySelectorAll('nav.menu a, .snd'));
    smooth();
    const onIntent = (e: Event) => s.setRoute(
      routeForPath(String((e as CustomEvent).detail)));
    addEventListener(INTENT, onIntent);
    return () => {
      removeEventListener(INTENT, onIntent);
      clearInterval(timer); s.dispose();
    };
  }, []);

  useEffect(() => {
    scene.current?.setRoute(route);
    if (first.current) { first.current = false; return; }
    // Next ships its own route announcer: only move focus here.
    resetFocus();
    jump(0);
  }, [route]);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <canvas id="scene" aria-hidden="true" />
      <audio id="bed" src="/audio/bed.wav" loop preload="none" />
      <header className="bar">
        <TransitionLink className="brand" href="/">{BRAND}</TransitionLink>
        <nav className="menu" aria-label="Main">
          {ROUTES.map((r) => (
            <TransitionLink key={r.key} href={href(r.slug)} data-nav={r.key}
              aria-current={r.key === route.key ? 'page' : undefined}>
              {r.no} {r.label}
            </TransitionLink>
          ))}
        </nav>
        <button className="snd" type="button" aria-pressed="false">
          <span data-label>Sound off</span>
        </button>
      </header>
      <main id="main" tabIndex={-1} className={route.tall ? 'tall' : ''}>
        {children}
      </main>
      <div className="hud" id="hud" aria-hidden="true" />
    </>
  );
}
