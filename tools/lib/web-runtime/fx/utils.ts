// site-utils: reading progress, a header that hides on scroll down, a
// share button and squircle corners. Words come from the mount.
import { mountHide, mountProgress, mountShare, mountSquircle }
  from '@rt/fx/site-utils';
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
