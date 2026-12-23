// gallery-fx: the mount's own children become a masonry, pictures that
// open with FLIP, or accordion panels.
import { mountGalleryFx } from '@rt/fx/gallery-fx';
import type { Adapter } from '../core';

export const galleryFx: Adapter = (host, p, env) => {
  const e = { reducedMotion: env.reducedMotion };
  const h = p.mode === 'masonry' ? mountGalleryFx(host, 'masonry', e,
    { gap: p.gap, minColumn: p.minColumn, maxColumns: p.maxColumns })
    : p.mode === 'expand' ? mountGalleryFx(host, 'expand', e,
      { duration: p.duration })
      : mountGalleryFx(host, 'panels', e, { single: p.single });
  return { dispose: h.dispose };
};
