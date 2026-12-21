// site-utils: reading progress, a header that hides on scroll down, a
// share button, squircle corners and keyboard shortcuts. Words come from
// the mount; for keys they are the help line that names the shortcuts.
import { mountHide, mountProgress, mountShare, mountShortcuts,
  mountSquircle } from '@rt/fx/site-utils';
import type { Adapter } from '../core';
import { takeover, textOf } from './util';

export const siteUtils: Adapter = (host, p, env) => {
  const doc = host.ownerDocument;
  if (p.mode === 'progress') {
    const h = mountProgress(doc, env, { colour: p.colour, height: p.height,
      label: textOf(host) || undefined });
    return { dispose: h.dispose };
  }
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
