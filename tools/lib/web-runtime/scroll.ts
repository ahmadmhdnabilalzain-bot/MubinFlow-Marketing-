// The scroll blocks (parity-scroll-block): each works over the mount's
// own children, which are the page's real content. Each block wraps
// them in the one element its package function needs and puts them
// back when it is disposed; without script nothing is wrapped.
import { chooseForm, mountClipReveal, mountHScroll, mountMarquee, mountPin }
  from '@rt/scroll';
import { held as pagePaused } from '@rt/held';
import { PAUSE_LOOK, paintPause }
  from '@src/site-shaders/src/pause-icon';
import { clientLine } from '../../../org/client-arabic/lines';
import type { Adapter, Done } from './core';
import { langOf } from './lang';

const wrap = (host: HTMLElement, css = ''): HTMLElement => {
  const box = document.createElement('div');
  box.style.cssText = css;
  box.append(...host.childNodes);
  host.append(box);
  return box;
};
const unwrap = (_host: HTMLElement, box: HTMLElement): void => {
  box.replaceWith(...box.childNodes);
};
const kidsOf = (box: HTMLElement): HTMLElement[] =>
  Array.from(box.children) as HTMLElement[];
const clamp = (v: number): number => Math.min(1, Math.max(0, v));

/** The stop button's words. Until the marquee's own Arabic is filed,
 * an Arabic page takes the store's plain pause and play. */
function stopWords(k: 'pause' | 'play', lang: 'en' | 'ar'): string {
  const own = clientLine(`fx-marquee.${k}`);
  if (lang === 'en') return own.en;
  return own.ar === own.en ? clientLine(`ui-words.${k}`).ar : own.ar;
}

export const clipReveal: Adapter = (host, p, env) => {
  const b = mountClipReveal(host, env, { selector: ':scope > *',
    kind: p.kind });
  return { dispose: b.dispose };
};

export const marquee: Adapter = (host, p, env) => {
  const still = chooseForm(env) === 'still';
  const strip = wrap(host, still ? 'display:flex;overflow-x:auto'
    : 'display:flex;width:max-content');
  for (const k of kidsOf(strip)) {
    k.style.flex = '0 0 auto';
    k.style.marginInlineEnd = `32px`;
  }
  const saved = host.style.overflow;
  if (!still) host.style.overflow = 'hidden';
  // moving content needs a way to stop it: a visible, labelled button
  let held = false;
  const b = mountMarquee(strip, env, { speed: 60,
    held: () => held || pagePaused() });
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.style.cssText = `${PAUSE_LOOK}margin-block-end:8px`;
  // it has its own stop button, so it does not ask for the page's
  host.setAttribute('data-mf-own-pause', '');
  const say = (): void => {
    paintPause(btn, held, (['pause', 'play'] as const).map((k) =>
      stopWords(k, langOf(host))));
  };
  say();
  btn.addEventListener('click', () => {
    held = !held; say();
    for (const a of strip.getAnimations()) held ? a.pause() : a.play();
  });
  if (!still) host.prepend(btn);
  return { dispose: () => {
    b.dispose(); btn.remove(); host.style.overflow = saved;
    unwrap(host, strip);
  } };
};

export const scrollHscroll: Adapter = (host, p, env) => {
  const view = wrap(host);
  const track = wrap(view, 'display:flex;gap:24px');
  for (const k of kidsOf(track)) k.style.flex = '0 0 auto';
  const b = mountHScroll(host, track, env);
  return { dispose: () => { b.dispose(); unwrap(view, track);
    unwrap(host, view); } };
};

/** Children that appear one after another as the pin progresses. */
function steps(host: HTMLElement, box: HTMLElement): () => void {
  const kids = kidsOf(box), n = kids.length;
  const at = (i: number): number => (i / Math.max(1, n)) * 0.8;
  const show = (pr: number): void => kids.forEach((k, i) => {
    const o = i === 0 ? 1 : clamp((pr - at(i)) / 0.08);
    k.style.opacity = String(o);
    k.style.transform = `translateY(${(1 - o) * 24}px)`;
  });
  show(0);
  // a keyboard user who reaches a hidden child scrolls it into view:
  // the pin never holds a focus the reader cannot see
  const focus = (e: FocusEvent): void => {
    const i = kids.findIndex((k) => k.contains(e.target as Node));
    if (i < 0 || Number(kids[i]!.style.opacity) > 0.5) return;
    const r = host.getBoundingClientRect();
    const room = host.offsetHeight - innerHeight;
    scrollTo({ top: scrollY + r.top + room * (at(i) + 0.1) });
  };
  host.addEventListener('focusin', focus);
  host.addEventListener('mf:pin', ((e: CustomEvent) => show(e.detail)) as
    EventListener);
  return () => {
    host.removeEventListener('focusin', focus);
    kids.forEach((k) => { k.style.opacity = ''; k.style.transform = ''; });
  };
}

export const scrollPin: Adapter = (host, p, env) => {
  const box = wrap(host);
  const off = p.steps === true && chooseForm(env) !== 'still'
    ? steps(host, box) : () => undefined;
  const pin = mountPin(host, box, env, { length: 3,
    onProgress: (v) => host.dispatchEvent(new CustomEvent('mf:pin',
      { detail: v })) });
  // content taller than the screen would be clipped by the pin: it is
  // left as written instead, so nothing is out of reach
  if (pin.form !== 'still' && box.scrollHeight > innerHeight) {
    pin.dispose(); off();
    host.style.removeProperty('--pin');
    unwrap(host, box);
    return;
  }
  const done: Done = { dispose: () => { pin.dispose(); off();
    host.style.removeProperty('--pin'); unwrap(host, box); } };
  return done;
};
