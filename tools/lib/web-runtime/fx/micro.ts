// micro-tactile: a press-and-hold button, a slide-to-confirm track, a
// squish switch over the mount's own checkbox or a scrub control over its
// own range. The label is the mount's own text. Hold and slide go to
// `href` (a page of the same order) when one is given; squish and scrub
// write to the real input and fire its events, so a form or a script of
// the page reads them as it would a plain control.
import { mountHold, mountScrub, mountSlide, mountSquish }
  from '@rt/fx/micro-tactile';
import type { Adapter } from '../core';
import { takeover, textOf } from './util';

const HIDDEN = 'position:absolute;inline-size:1px;block-size:1px;'
  + 'overflow:hidden;clip-path:inset(50%);white-space:nowrap';

/** The real input stays in the page, out of sight and out of the tab
 * order; the control stands in front of it. */
function overInput(host: HTMLElement, type: string,
  go: (input: HTMLInputElement, label: string, box: HTMLElement) =>
    { destroy: () => void }) {
  const input = host.querySelector<HTMLInputElement>(
    `input[type=${type}]`);
  if (!input) throw new Error(`this mode needs an <input type="${type}">`);
  const kept = Array.from(host.childNodes), css = input.style.cssText;
  const label = textOf(host) || input.getAttribute('aria-label') || '';
  const box = host.ownerDocument.createElement('div');
  host.textContent = '';
  input.style.cssText += `;${HIDDEN}`;
  input.tabIndex = -1; input.setAttribute('aria-hidden', 'true');
  host.append(input, box);
  const send = () => ['input', 'change'].forEach((n) =>
    input.dispatchEvent(new Event(n, { bubbles: true })));
  try {
    const c = go(input, label, box);
    return { dispose() {
      c.destroy(); box.remove(); input.style.cssText = css;
      input.removeAttribute('aria-hidden'); input.removeAttribute('tabindex');
      host.textContent = ''; host.append(...kept);
    }, send };
  } catch (e) {
    host.textContent = ''; host.append(...kept);
    input.style.cssText = css;
    throw e;
  }
}

export const microTactile: Adapter = (host, p, env) => {
  const reduced = env.reducedMotion;
  if (p.mode === 'squish') {
    let send = () => {};
    const o = overInput(host, 'checkbox', (input, label, box) => {
      const c = mountSquish(box, { label, on: input.checked, lang: p.lang,
        reduced, onChange: (on) => { input.checked = on; send(); } });
      return c;
    });
    send = o.send;
    return { dispose: o.dispose };
  }
  if (p.mode === 'scrub') {
    let send = () => {};
    const o = overInput(host, 'range', (input, label, box) => {
      const num = (v: string, d: number) =>
        Number.isFinite(parseFloat(v)) ? parseFloat(v) : d;
      return mountScrub(box, { label, lang: p.lang, reduced,
        value: num(input.value, 0), min: num(input.min, 0),
        max: num(input.max, 100), step: num(input.step, 1),
        onChange: (v) => { input.value = String(v); send(); } });
    });
    send = o.send;
    return { dispose: o.dispose };
  }
  return takeover(host, (label) => {
    const o = { label, lang: p.lang, reduced,
      onConfirm: () => { if (p.href) location.href = p.href; } };
    const c = p.mode === 'slide' ? mountSlide(host, o)
      : mountHold(host, { ...o, ms: p.ms });
    return { dispose: () => c.destroy() };
  });
};
