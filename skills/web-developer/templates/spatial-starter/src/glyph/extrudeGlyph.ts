// Module 8: any OFL font glyph -> extruded, bevelled geometry.
// Fonts are three.js typeface file (convert with tools/font-to-typeface
// .mjs). Font.generateShapes sorts outer contours from holes, then
// ExtrudeGeometry adds depth and a bevel. No font parser is shipped.
import { ExtrudeGeometry, type BufferGeometry } from 'three';
import { Font, type FontData }
  from 'three/examples/jsm/loaders/FontLoader.js';
import { toCreasedNormals }
  from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export interface GlyphOptions {
  size?: number;
  depth?: number;
  bevel?: number;
  curveSegments?: number;
  /** Radians: edges sharper than this stay crisp (crystal facets). */
  crease?: number;
}

const fonts = new Map<string, Promise<Font>>();

/** Load and cache a typeface file file. */
export function loadFont(url: string): Promise<Font> {
  let hit = fonts.get(url);
  if (!hit) {
    hit = fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(`font ${url}: ${r.status}`);
        return r.json() as Promise<FontData>;
      })
      .then((data) => new Font(data));
    fonts.set(url, hit);
  }
  return hit;
}

export function glyphGeometry(
  font: Font,
  char: string,
  o: GlyphOptions = {},
): BufferGeometry {
  const size = o.size ?? 1;
  const bevel = o.bevel ?? size * 0.02;
  const geo = new ExtrudeGeometry(font.generateShapes(char, size), {
    depth: o.depth ?? size * 0.22,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel * 0.8,
    bevelSegments: 4,
    curveSegments: o.curveSegments ?? 14,
  });
  geo.center();
  const out = toCreasedNormals(geo, o.crease ?? Math.PI / 5);
  geo.dispose();
  return out;
}
