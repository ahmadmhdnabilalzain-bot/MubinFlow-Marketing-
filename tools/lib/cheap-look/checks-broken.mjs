// Code checks of what is broken or unfinished (facts: probe-more.mjs).
const uniq = (a) => [...new Set(a)];
const NOTES = new RegExp('\\b\\d{2,4} ?px\\b|lorem ipsum|stand-?in\\b'
  + '|\\bplaceholder\\b|\\bTODO\\b|\\bhero (section|image|area)\\b'
  + '|above the fold|\\bwireframe\\b', 'i');

export const C124 = (p) => uniq(p.pics.filter((s, i) => p.pics
  .indexOf(s) !== i)).map((s) => `${s.slice(-40)} used twice`);
export const C125 = (p) => uniq(p.dead).map((d) => `"${d}" goes nowhere`);
export const C126 = (p) => uniq(p.silent).map((e) => `${e} on focus`);
export const C127 = (p) => [...uniq(p.overlaps).map((o) => `${o} overlap`),
  ...uniq(p.cut).map((c) => `${c} cut`)];
export function C128(p) {
  const found = NOTES.exec(p.text);
  return found ? [`"${found[0]}" is shown`] : [];
}
export const C129 = (p) => uniq(p.tiles).map((t) => `${t}: one-word tiles`);
export const C130 = (p) => uniq(p.split).map((w) => `"${w}" broken`);
