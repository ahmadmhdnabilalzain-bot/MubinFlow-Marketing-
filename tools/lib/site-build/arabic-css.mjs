// The seat's CSS as an Arabic page takes it. A seat designs in English
// values; Arabic needs taller lines, joined letters and body text of at
// least 16 px (LEDGER 4sh-25, 4sh-26). Code sets that on every rule, so
// a design is never refused, or paid for again, over it.
import { HEADISH } from '../ui-bans-type.mjs';

const BODY = { least: 1.6, set: 1.7 };
const HEADING = { least: 1.3, set: 1.4 };
const LEAST_PX = 16;

const taller = (selector) => (all, lead, n, percent) => {
  const { least, set } = HEADISH.test(selector) ? HEADING : BODY;
  const value = percent ? Number(n) / 100 : Number(n);
  return value < least ? `${lead}${set}` : all;
};

const larger = (all, lead, n, unit) => (Number(n)
  * (unit === 'px' ? 1 : LEAST_PX) < LEAST_PX ? `${lead}${LEAST_PX}px` : all);

const bodyOf = (selector, body) => body
  .split(';').filter((d) => !/^\s*letter-spacing\s*:/i.test(d)).join(';')
  .replace(/(line-height\s*:\s*)([\d.]+)(%)?(?=\s*(?:;|!|$))/gi,
    taller(selector))
  .replace(/(font-size\s*:\s*)([\d.]+)(px|rem)(?=\s*(?:;|!|$))/gi, larger);

/** `css` with every rule's line height, spacing and size fit for Arabic. */
export const arabicCss = (css) => String(css ?? '').replace(
  /([^{}]*)\{([^{}]*)\}/g, (_all, selector, body) =>
    `${selector}{${bodyOf(selector, body)}}`);
