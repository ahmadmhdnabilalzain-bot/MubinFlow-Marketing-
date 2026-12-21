// cursor-image: the mount's own pictures follow the pointer, or one of
// them is burnt through to colour. The pictures are the client's files.
import { mountBurnThrough, mountImageTrail } from '@rt/fx/cursor-image';
import type { Adapter } from '../core';

export const cursorImage: Adapter = async (host, p, env) => {
  const imgs = Array.from(host.querySelectorAll('img'));
  const urls = imgs.map((i) => i.getAttribute('src') ?? '');
  if (p.mode === 'trail') {
    const t = mountImageTrail(host, urls, env,
      { size: p.size, life: p.life, cap: p.cap });
    return t ? { dispose: t.dispose } : undefined;
  }
  const b = await mountBurnThrough(host, urls[0]!, env,
    { mode: p.veil, cell: p.cell, radius: p.radius });
  const cv = host.querySelector('canvas');
  if (cv) Object.assign(cv.style, { position: 'absolute', inset: '0' });
  imgs.forEach((i) => { i.style.visibility = 'hidden'; });
  return { dispose: b.dispose };
};
