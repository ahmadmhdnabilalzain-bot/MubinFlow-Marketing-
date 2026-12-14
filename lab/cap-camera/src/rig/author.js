// Build a Theatre.js project state (the JSON a project loads and Studio
// exports) from plain key rows. Pure data: runs in node and browser.
import { CHAPTERS, HOLD, LENGTH, holdAt } from './chapters.js';

// Ease in and out over a move; a hold is two rows with one value.
const HANDLES = [0.5, 1, 0.5, 0];
const enc = (...p) => JSON.stringify(p);

// rows: [{ at, v: { '["dolly"]': 9, ... } }] sorted by `at`.
export function buildState({ sheet, name, length, rows }) {
  const tracks = {}, ids = {};
  rows.forEach((row, n) => {
    Object.entries(row.v).forEach(([path, value]) => {
      const id = 'k' + path.replace(/\W+/g, '_');
      ids[path] = id;
      const track = tracks[id] ||= { type: 'BasicKeyframedTrack',
        __debugName: path, keyframes: [] };
      track.keyframes.push({ id: `${id}_${n}`, position: row.at, value,
        handles: HANDLES, connectedRight: true });
    });
  });
  return { sheetsById: { [sheet]: { staticOverrides: { byObject: {} },
    sequence: { type: 'PositionalSequence', length, subUnitsPerUnit: 30,
      tracksByObject: { [name]: { trackIdByPropPath: ids,
        trackData: tracks } } } } },
  definitionVersion: '0.4.0', revisionHistory: [] };
}

// '#rrggbb' to sRGB floats 0..1.
const hex = (h) => [1, 3, 5].map((i) => +(parseInt(h.slice(i, i + 2), 16)
  / 255).toFixed(4));

// Flatten one chapter into { '["pos","x"]': value } for each track.
export function flatten(c, i) {
  const out = { [enc('t')]: i, [enc('fov')]: c.fov,
    [enc('range')]: c.range, [enc('bokeh')]: c.bokeh, [enc('env')]: c.env,
    [enc('keyI')]: c.key.i, [enc('keyAz')]: c.key.az,
    [enc('lamp')]: c.lamp };
  ['x', 'y', 'z'].forEach((a, k) => {
    out[enc('pos', a)] = c.pos[k];
    out[enc('aim', a)] = c.aim[k];
    out[enc('fp', a)] = c.fp[k];
  });
  ['r', 'g', 'b'].forEach((a, k) => {
    out[enc('keyC', a)] = c.key.c[k];
    out[enc('bgC', a)] = hex(c.bg)[k];
  });
  return out;
}

export function pathState(chapters = CHAPTERS) {
  const rows = chapters.flatMap((c, i) => [holdAt(i), holdAt(i) + HOLD]
    .map((at) => ({ at, v: flatten(c, i) })));
  return buildState({ sheet: 'path', name: 'camera', length: LENGTH, rows });
}

// Reveal keys: dolly in, orbit, then settle onto the screen face.
export const REVEAL_ROWS = [
  { at: 0, dolly: 11.5, orbit: -1.0, elev: 0.34, settle: 0, glow: 0.5,
    bokeh: 5, range: 3, copy: 1, key: 1 },
  { at: 2.4, dolly: 8.5, orbit: -0.5, elev: 0.24, settle: 0, glow: 0.8,
    bokeh: 4, range: 2.5, copy: 0.5, key: 1 },
  { at: 4.8, dolly: 6.4, orbit: 0.4, elev: 0.14, settle: 0, glow: 1.0,
    bokeh: 3, range: 2, copy: 0, key: 0.8 },
  { at: 7, dolly: 5, orbit: 0, elev: 0.03, settle: 1, glow: 1.0,
    bokeh: 0.2, range: 12, copy: 0, key: 0.8 },
  { at: 8.4, dolly: 5, orbit: 0, elev: 0.03, settle: 1, glow: 1.0,
    bokeh: 0.2, range: 12, copy: 0, key: 0.8 },
];

export function revealState() {
  const rows = REVEAL_ROWS.map(({ at, ...v }) => ({ at, v: Object
    .fromEntries(Object.entries(v).map(([k, x]) => [enc(k), x])) }));
  return buildState({ sheet: 'reveal', name: 'camera', length: 8.4, rows });
}
