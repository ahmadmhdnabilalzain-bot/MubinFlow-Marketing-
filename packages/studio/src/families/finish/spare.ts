import { p } from '../../props';

/** The two properties that name a band of rows to leave alone. */
export const SPARE_SPECS = [
  p.num('spareFrom', 'Top of a band of rows to leave untouched, as a '
    + 'share of the height (where text sits).',
  { min: 0, max: 1, def: 0 }),
  p.num('spareTo', 'Bottom of that band; equal to spareFrom is none.',
    { min: 0, max: 1, def: 0 }),
];
