// glow-surfaces: a spotlight or a glare that follows the pointer over
// the mount. The light is capped so the text keeps its contrast.
import { glowCss, mountGlare, mountSpotlight } from '@rt/fx/glow-surfaces';
import type { Adapter } from '../core';
import { rgbOf } from './util';

export const glowSurfaces: Adapter = (host, p, env) => {
  const css = document.createElement('style');
  const text = rgbOf(p.text), base = rgbOf(p.base), glow = rgbOf(p.glow);
  css.textContent = glowCss('[data-mf-block="glow-surfaces"]',
    { text, base, glow });
  document.head.append(css);
  host.dataset.glow = p.mode;
  host.style.background ||= p.base;
  host.style.color ||= p.text;
  const s = p.mode === 'glare' ? mountGlare(host, env)
    : mountSpotlight(host, env, p.radius);
  return { dispose() { s.dispose(); css.remove(); delete host.dataset.glow; } };
};
