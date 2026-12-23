// The client's logo file the site's icons are cut from: an icon or symbol
// among the kept logo files first, then the concept's mark.
import path from 'node:path';
import { keptLogos, wordmarkFile } from './preview-image.mjs';

const SQUARE = /icon|symbol/i;

export function iconSource(order, brandDir, concept) {
  const kept = keptLogos(order);
  const named = [...kept.filter((n) => SQUARE.test(path.basename(n))),
    ...[concept?.logo ?? []].flat(), ...kept];
  for (const logo of named) {
    const file = wordmarkFile(order, { 'brand-dir': brandDir }, { logo });
    if (file) return file;
  }
  return null;
}
