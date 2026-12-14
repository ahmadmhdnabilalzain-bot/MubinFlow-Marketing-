// Shown when WebGL is unavailable or the context cannot be created: a
// composed still of the scene, with real alt text. The still is a
// screenshot of the live scene (see tools/shoot.mjs), so the page keeps
// its look instead of falling back to a flat block.
import { COPY } from '../copy';
import type { Locale } from '../types';

export function Fallback({ locale }: { locale: Locale }) {
  return (
    <picture className="fallback">
      <source media="(max-width: 700px)"
        srcSet="/stills/hero-phone.jpg" />
      <img src="/stills/hero-desktop.jpg" alt={COPY[locale].stillAlt}
        width={1440} height={900} decoding="async" />
    </picture>
  );
}
