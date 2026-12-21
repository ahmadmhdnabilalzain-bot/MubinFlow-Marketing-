// Builds the globe's data files from Natural Earth (public domain):
//   node lab/cap-map/web-c/globe/make-data.mjs
// Downloads the land, country and emirate files, samples land dots,
// simplifies the UAE outline and writes JSON of 80-column lines.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '../../../../packages/site-runtime/src/fx/globe/data');
const NE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/'
  + 'master/geojson/';
const tmp = join(here, '.cache');
mkdirSync(tmp, { recursive: true });

function get(name) {
  const file = join(tmp, name);
  try { return JSON.parse(readFileSync(file, 'utf8')); } catch { /* fetch */ }
  execFileSync('curl', ['-sfL', '-o', file, NE + name]);
  return JSON.parse(readFileSync(file, 'utf8'));
}

const ringsOf = (g) => (g.type === 'Polygon' ? [g.coordinates]
  : g.coordinates);                       // list of polygons
function inRing(lon, lat, ring) {
  let ins = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if ((yi > lat) !== (yj > lat)
      && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) ins = !ins;
  }
  return ins;
}
function inside(lon, lat, geom) {
  return ringsOf(geom).some((poly) => inRing(lon, lat, poly[0])
    && !poly.slice(1).some((h) => inRing(lon, lat, h)));
}

function simplify(pts, tol) {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts[pts.length - 1]];
  let far = 0; let at = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    const len = Math.hypot(dx, dy) || 1e-9;
    const d = Math.abs(dy * pts[i][0] - dx * pts[i][1] + b[0] * a[1]
      - b[1] * a[0]) / len;
    if (d > far) { far = d; at = i; }
  }
  if (far <= tol) return [a, b];
  return [...simplify(pts.slice(0, at + 1), tol).slice(0, -1),
    ...simplify(pts.slice(at), tol)];
}

/** A closed ring: split at the point farthest from the start, since a
 * ring's two ends are the same point and have no line between them. */
function simplifyRing(ring, tol) {
  let at = 0; let far = 0;
  ring.forEach((p, i) => {
    const d = Math.hypot(p[0] - ring[0][0], p[1] - ring[0][1]);
    if (d > far) { far = d; at = i; }
  });
  return [...simplify(ring.slice(0, at + 1), tol).slice(0, -1),
    ...simplify(ring.slice(at), tol)];
}

/** JSON with every line under 80 columns: a break after a comma that
 * is outside a string, once the line is long. */
function wrap(obj) {
  const text = JSON.stringify(obj);
  const lines = []; let cur = ''; let str = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    cur += ch;
    if (ch === '"' && text[i - 1] !== '\\') str = !str;
    const cut = (ch === ',' && cur.length > 40) || (ch === '[' && cur.length > 8)
      || (ch === ']' && cur.length > 30);
    if (cut && !str) { lines.push(cur); cur = ''; }
  }
  lines.push(cur);
  return lines.join('\n') + '\n';
}

const SOURCE = [
  'Natural Earth (naturalearthdata.com), public domain. Its terms:',
  '"All versions of Natural Earth raster + vector map data found on',
  'this website are in the public domain." Land is 1:110m; country',
  'and emirate lines are 1:10m.',
];
const LICENCE = 'public domain (Natural Earth terms of use)';

// World dots: land sampled on a grid, spacing even on the sphere.
const land = get('ne_110m_land.geojson').features.map((f) => f.geometry);
const dots = [];
for (let lat = -58; lat <= 84; lat += 2) {
  const step = 2 / Math.max(0.2, Math.cos((lat * Math.PI) / 180));
  for (let lon = -180; lon < 180; lon += step) {
    if (land.some((g) => inside(lon, lat, g))) {
      dots.push(Math.round(lat * 10), Math.round(lon * 10));
    }
  }
}
writeFileSync(join(out, 'world-dots.json'), wrap({ source: SOURCE,
  licence: LICENCE, unit: ['tenths of a degree', 'lat then lon'],
  spacing: '2 degrees of arc', dots }));

// The UAE: outline, emirate lines and a fine dot layer inside.
const ae = get('ne_10m_admin_0_countries.geojson').features
  .find((f) => f.properties.ISO_A2 === 'AE').geometry;
const IDS = { Dubay: 'dubai', Fujayrah: 'fujairah', Sharjah: 'sharjah',
  'Ras Al Khaymah': 'ras-al-khaimah', 'Abu Dhabi': 'abu-dhabi',
  'Umm Al Qaywayn': 'umm-al-quwain', Ajman: 'ajman' };
const q = (c) => c.map((v) => Math.round(v * 1000));
const flat = (poly) => simplifyRing(poly[0], 0.004).flatMap(q);
const shape = (g) => ringsOf(g).map(flat).filter((r) => r.length >= 8);
const emirates = get('ne_10m_admin_1_states_provinces.geojson').features
  .filter((f) => f.properties.iso_a2 === 'AE' && IDS[f.properties.name])
  .map((f) => ({ id: IDS[f.properties.name], rings: shape(f.geometry) }));
const fine = [];
for (let lat = 22.6; lat <= 26.1; lat += 0.08) {
  for (let lon = 51.5; lon <= 56.4; lon += 0.08 / Math.cos(0.43)) {
    if (inside(lon, lat, ae)) {
      fine.push(Math.round(lat * 100), Math.round(lon * 100));
    }
  }
}
writeFileSync(join(out, 'uae-map.json'), wrap({ source: SOURCE,
  licence: LICENCE, unit: ['outline: thousandths of a degree, lon then lat',
    'dots: hundredths of a degree, lat then lon'], outline: shape(ae), emirates,
  dots: fine }));
console.log('world dots', dots.length / 2, 'uae dots', fine.length / 2,
  'emirates', emirates.length);
