// The logo gates (LEDGER 4ta) as one run. Each gate is a function of
// the files of a logo order's delivery; the items it enforces are
// listed in GATES (and in org/logo-bans.json, which a test keeps in
// step). A fault is a string "ban-<item> <code>: <why>". The judges'
// rubric covers the rest of the 150 (docs/standards/logo-bans.md).
import { clicheFaults, routeSectorFaults } from './logo-ban-cliche.mjs';
import { colourFaults } from './logo-ban-colour.mjs';
import { guideFaults, kitFaults } from './logo-ban-kit.mjs';
import { lockupFaults } from './logo-ban-lockup.mjs';
import { reuseFaults } from './logo-ban-reuse.mjs';
import { sizeFaults } from './logo-ban-size.mjs';
import { strokeFaults, wordmarkWeightFaults } from './logo-ban-stroke.mjs';
import { surfaceFaults } from './logo-ban-surface.mjs';
import { svgHygieneFaults } from './logo-ban-svg.mjs';

/** Gate name -> the owner's items it enforces. */
export const GATES = {
  svg: [50, 110, 111, 114, 116, 124, 125, 136, 137],
  colour: [51, 58, 61, 62, 67, 74, 130],
  stroke: [33, 80],
  size: [99, 106, 121, 144],
  lockup: [105, 108, 109, 115, 142],
  surface: [60, 75],
  kit: [146],
  guide: [119],
  cliche: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 22, 24,
    44],
  reuse: [17, 18, 143, 145],
};

const none = (x) => (x ? x : '');

/** Runs every gate over a delivery:
 * { master, wordmark, light, dark, files, palette, manifest, guide,
 *   mark: { id, tags }, route: { sector }, client, spec, library,
 *   delivered }. Returns { faults, byGate }. */
export async function logoBansGate(d) {
  const files = d.files ?? {};
  const run = {
    svg: () => svgHygieneFaults(none(d.master)),
    colour: () => colourFaults(none(d.master), d.palette),
    stroke: async () => [...await strokeFaults(none(d.master), 'mark'),
      ...(d.wordmark ? await wordmarkWeightFaults(d.wordmark, d.spec) : [])],
    size: () => sizeFaults(none(d.master)),
    lockup: () => lockupFaults(files, d.languages),
    surface: () => surfaceFaults({ light: d.light, dark: d.dark }),
    kit: () => kitFaults(files, d.manifest),
    guide: () => guideFaults(d.guide),
    cliche: () => [...routeSectorFaults(d.route),
      ...clicheFaults(d.mark ?? {}, d.route)],
    reuse: () => reuseFaults({ svg: none(d.master), client: d.client,
      spec: d.spec }, d.library, d.delivered),
  };
  const byGate = {};
  for (const [name, fn] of Object.entries(run)) {
    byGate[name] = d.master || name === 'lockup' || name === 'kit'
      || name === 'guide' || name === 'surface' || name === 'cliche'
      ? await fn() : [`ban-0 no-master: ${name} needs a master svg`];
  }
  return { faults: Object.values(byGate).flat(), byGate };
}
