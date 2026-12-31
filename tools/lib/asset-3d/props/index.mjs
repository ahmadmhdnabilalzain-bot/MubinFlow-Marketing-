// The prop library: one catalogue item per row of the 3d-prop-library
// gap unit, each made by a family builder at the row's real-world size.
import fs from 'node:fs';
import { asItem } from '../shapes.mjs';
import { BUILDERS } from './builders.mjs';
import { classify } from './classify.mjs';
import { ground, rng, seedOf } from './kit.mjs';

const SPEC = JSON.parse(
  fs.readFileSync(new URL('./spec.json', import.meta.url), 'utf8'),
);

export const MARKETING_PROP_SPECS = SPEC.map(([id, name, w, d, h, mat]) =>
  ({ id, name, w, d, h, mat }));

/** The builder name and options of a spec (an error when none fits). */
export const familyOf = (s) => classify(s.id, s.name);

/** Build one prop: its family builder at its size, grounded. */
export function buildProp(spec) {
  const [builder, opts] = familyOf(spec);
  const make = BUILDERS[builder];
  if (!make) throw new Error(`${spec.id}: no builder ${builder}`);
  const r = rng(seedOf(spec.id));
  return ground(make({ ...spec, ...opts }, r));
}

export const MARKETING_PROPS = MARKETING_PROP_SPECS.map((s) =>
  asItem(s.id, s.name, 'prop', s.mat.split(/,| and /)
    .map((t) => t.trim()).filter(Boolean), () => buildProp(s)),
);

export function pickProps(ids) {
  if (!ids.length) return MARKETING_PROPS;
  const out = ids.map((id) => MARKETING_PROPS.find((p) => p.id === id));
  const bad = ids.filter((_, k) => !out[k]);
  if (bad.length) throw new Error(`unknown prop: ${bad.join(', ')}`);
  return out;
}
