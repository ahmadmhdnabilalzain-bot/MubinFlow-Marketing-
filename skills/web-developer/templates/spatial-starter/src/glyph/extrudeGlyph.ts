// Module 8: any OFL font glyph -> extruded, bevelled geometry.
// opentype.js reads the outline, three ShapePath sorts outer contours
// from holes by winding, ExtrudeGeometry gives depth and a bevel.
import opentype, { type Font } from 'opentype.js';
import { ExtrudeGeometry, ShapePath, type BufferGeometry } from 'three';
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

/** Load and cache a font file (.woff, .ttf or .otf; not .woff2). */
export function loadFont(url: string): Promise<Font> {
  let hit = fonts.get(url);
  if (!hit) {
    hit = fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(`font ${url}: ${r.status}`);
        return r.arrayBuffer();
      })
      .then((buf) => opentype.parse(buf));
    fonts.set(url, hit);
  }
  return hit;
}

function toShapePath(font: Font, char: string, size: number): ShapePath {
  const sp = new ShapePath();
  // opentype y points down; three y points up, so flip y once here.
  for (const c of font.getPath(char, 0, 0, size).commands) {
    if (c.type === 'M') sp.moveTo(c.x, -c.y);
    else if (c.type === 'L') sp.lineTo(c.x, -c.y);
    else if (c.type === 'Q') sp.quadraticCurveTo(c.x1, -c.y1, c.x, -c.y);
    else if (c.type === 'C') {
      sp.bezierCurveTo(c.x1, -c.y1, c.x2, -c.y2, c.x, -c.y);
    }
  }
  return sp;
}

export function glyphGeometry(
  font: Font,
  char: string,
  o: GlyphOptions = {},
): BufferGeometry {
  const size = o.size ?? 1;
  const bevel = o.bevel ?? size * 0.02;
  const shapes = toShapePath(font, char, size).toShapes();
  const geo = new ExtrudeGeometry(shapes, {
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
