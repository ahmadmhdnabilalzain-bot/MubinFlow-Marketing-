// The one list of widths a page is checked and pictured at (org/settled:
// 320, 390, 768, 1024, 1440 and 1920 px, plus a phone held sideways).
// Plain JavaScript, so the .mjs tools and the packages read the same
// list. A gate may run a subset, asked for with `someWidths`; the
// release checks run all of it. No other file keeps widths of its own.

/** Narrow to wide. 844 is the phone held sideways. */
export const SITE_WIDTHS = Object.freeze([320, 390, 768, 844, 1024, 1440,
  1920]);
export const PHONE = 390;
export const DESK = 1440;
export const SIDEWAYS = 844;
const SIDEWAYS_HEIGHT = 390;

/** A window's height: `upright`, but low for the sideways phone. */
export const pageHeight = (width, upright) =>
  width === SIDEWAYS ? SIDEWAYS_HEIGHT : upright;

export const isPhoneWidth = (width) => width < 768 || width === SIDEWAYS;

/** A subset of the list, narrow to wide; refuses a width not in it. */
export function someWidths(...widths) {
  const off = widths.filter((w) => !SITE_WIDTHS.includes(w));
  if (off.length) throw new Error(`not a settled width: ${off.join(', ')}`);
  return Object.freeze(SITE_WIDTHS.filter((w) => widths.includes(w)));
}
