// The words a composed page may never hold, in either language: the same
// rules the copy document is made under, checked again on what is built.
// The order's fact sheet comes with it, so a feature the client listed
// (insurers' price quotes) is not taken for a price of ours. Figures are
// left to the document gate.
import { copyFaults } from '../../site-copy-gates.mjs';

const KEYS = ['english', 'arabic'];
const CODE = { english: 'en', arabic: 'ar' };

/** Every banned word of the page's copy, by language. */
export const wordFaults = (page, facts = {}) => KEYS.flatMap((key) =>
  copyFaults({ [key]: page.copy.text[CODE[key]]?.body }, facts)
    .filter((f) => !/^the figure /.test(f.fault))
    .map((f) => `website-copy page "${page.name}" ${f.field}: ${f.fault}`));
