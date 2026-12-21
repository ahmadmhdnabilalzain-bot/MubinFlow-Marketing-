// electric: a hairline bolt or border drawn behind the mount's words.
import { mountElectric, neutralColour } from '@rt/fx/electric';
import { layer, type Adapter } from '../core';

const hex = (rgb: string): string => '#' + (rgb.match(/\d+/g) ?? ['244',
  '246', '248']).slice(0, 3).map((n) => (+n).toString(16)
  .padStart(2, '0')).join('');

export const electric: Adapter = (host, p, env) => {
  const cv = layer(host);
  // the stroke takes the words' own colour when it has no hue
  const colour = neutralColour(hex(getComputedStyle(host).color));
  const e = mountElectric(cv, { kind: p.kind, seed: p.seed, amp: p.amp,
    radius: p.radius, colour }, env);
  return { dispose: () => e.stop() };
};
