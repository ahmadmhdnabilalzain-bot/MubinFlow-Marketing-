// One scale of corner sizes for the whole site. Our own styles use these
// three; a seat's odd size is set to the nearest by code, so a design is
// never refused, or paid for again, over a corner (LEDGER 4se-B05).
export const CORNERS = [4, 8, 16];
// from here up a corner is a pill, not a size
const PILL = 99;

const nearest = (n) => CORNERS.reduce((a, b) =>
  (Math.abs(b - n) < Math.abs(a - n) ? b : a));

const onScale = (all, n) => (Number(n) === 0 || Number(n) >= PILL ? all
  : `${nearest(Number(n))}px`);

/** `css` with every corner size on the scale. */
export const oneScale = (css) => String(css ?? '').replace(
  /(radius\s*:)([^;}]*)/gi, (_all, prop, value) =>
    prop + value.replace(/([\d.]+)px/g, onScale));
