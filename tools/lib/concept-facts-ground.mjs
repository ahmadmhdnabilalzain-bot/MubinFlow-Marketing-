// am-12: the palette is exactly the kept colours (the concept's own
// order first) and the logo is the kept file for the concept's ground
// (the contract's rule). Without a kept brand: unchanged. Pure.
import { withInkAndGround } from './brand-pair.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const HEX6 = /^#?([0-9A-Fa-f]{6})$/;

export function groundFacts(c, brand, rule) {
  if (!brand || !rule) return c;
  const hex = (x) => (HEX6.exec(String(x).trim()) ?? [])[1]?.toUpperCase();
  const mine = list(c.palette).map(hex).filter(Boolean);
  // a brand of one colour brings its ink and ground: a palette needs two
  const must = withInkAndGround([...new Set(brand.colours.map((x) =>
    hex(x)))]);
  const own = [...new Set(mine)].filter((x) => must.includes(x));
  const palette = [...own, ...must.filter((x) => !own.includes(x))];
  const logo = rule.marketingLogoForGround(brand, mine[0], c.logo);
  return { ...c, palette, logo };
}
