// site-utils: reading progress, a header that hides on scroll down, a
// share button, squircle corners, keyboard shortcuts and one exit prompt.
// Words come from the mount; for keys they are the help line that names
// the shortcuts, for exit they are the prompt itself.
import { createStore } from '@rt/consent';
import { mountExit, mountHide, mountProgress, mountShare, mountShortcuts,
  mountSquircle } from '@rt/fx/site-utils';
import { clientLine } from '../../../../org/client-arabic/lines';
import type { Adapter } from '../core';
import { langOf } from '../lang';
import { takeover, textOf } from './util';

/** The mount's own words, kept out of sight until the pointer heads for
 * the tab bar once consent is decided; one calm dialog with a close mark. */
function exitPrompt(host: HTMLElement) {
  const doc = host.ownerDocument, kept = host.style.cssText;
  const back = doc.activeElement as HTMLElement | null;
  host.hidden = true;
  const close = host.querySelector('button')
    ?? Object.assign(doc.createElement('button'),
      { type: 'button', textContent: '\u00d7' });
  if (!close.isConnected) {
    close.setAttribute('aria-label',
      clientLine('ui-words.close')[langOf(host)]); host.append(close);
  }
  const shut = () => {
    host.hidden = true; host.style.cssText = kept; host.tabIndex = -1;
    back?.focus?.();
  };
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') shut(); };
  close.addEventListener('click', shut);
  host.addEventListener('keydown', onKey);
  // A store of the page's own cookie, read fresh: the banner may be the
  // one that records the choice, and it keeps its own copy.
  const exit = mountExit(doc, { get: () => createStore(doc).get() }, {
    show() {
      host.setAttribute('role', 'dialog');
      host.setAttribute('aria-label', textOf(host).slice(0, 80));
      host.style.cssText = `${kept};position:fixed;inset-block-start:1rem;`
        + 'inset-inline:0;margin-inline:auto;z-index:2147483000;'
        + 'inline-size:min(28rem,calc(100vw - 2rem))'
        + (getComputedStyle(host).backgroundColor === 'rgba(0, 0, 0, 0)'
          ? ';background:Canvas;color:CanvasText' : '');
      host.hidden = false; host.tabIndex = -1; host.focus();
    },
  });
  return { dispose() {
    exit.dispose(); close.removeEventListener('click', shut);
    host.removeEventListener('keydown', onKey); host.hidden = false;
    host.style.cssText = kept; host.removeAttribute('role');
    host.removeAttribute('aria-label');
  } };
}

export const siteUtils: Adapter = (host, p, env) => {
  const doc = host.ownerDocument;
  if (p.mode === 'progress') {
    const h = mountProgress(doc, env, { colour: p.colour, height: p.height,
      label: textOf(host) || undefined });
    return { dispose: h.dispose };
  }
  if (p.mode === 'exit') return exitPrompt(host);
  if (p.mode === 'hide') return { dispose: mountHide(host, env).dispose };
  if (p.mode === 'keys') {
    const win = doc.defaultView as Window;
    const page = () => Math.round(win.innerHeight * 0.8);
    const field = doc.querySelector<HTMLElement>(
      'input[type=search],input[type=text],input:not([type])');
    const map: Record<string, () => void> = {
      j: () => win.scrollBy({ top: page(), behavior: 'auto' }),
      k: () => win.scrollBy({ top: -page(), behavior: 'auto' }),
    };
    if (field) map['/'] = () => field.focus();
    return { dispose: mountShortcuts(doc, map).dispose };
  }
  if (p.mode === 'squircle') {
    return { dispose: mountSquircle(host, { radius: p.radius }).dispose };
  }
  return takeover(host, (label) => {
    const b = doc.createElement('button');
    b.type = 'button'; b.textContent = label;
    host.append(b);
    const s = mountShare(b, () => ({ title: doc.title, url: location.href }));
    return { dispose() { s.dispose(); b.remove(); } };
  });
};
