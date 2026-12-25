// The concept step of the sector bar (LEDGER 5af): each approved concept
// states, per scene, the subject, its model or picture source, the
// camera's path and what the visitor can do, and says point by point
// how it reaches the sector's guide and any-site.md. It also records its
// depth: live 3D, film or 3D made in advance (5bb). Code refuses a
// concept that leaves one out; the creative director, who reads the
// same guides at the door, returns one that would not reach a point.
// Pure: nothing here runs a model or writes a file.
import { barFor } from './sector-bar.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
export const SCENE_FIELDS = ['subject', 'source', 'camera', 'visitor'];
export const DEPTHS = ['live-3d', 'film', 'pre-made-3d'];
const SHORT = 8;
const HOW = 15;
const said = (v, min) => String(v ?? '').trim().length >= min;

function sceneFaults(c, at) {
  const scenes = list(c.scenes);
  if (scenes.length === 0) {
    return [`${at}: no \`scenes\`: state each scene's `
      + `${SCENE_FIELDS.join(', ')}`];
  }
  return scenes.flatMap((s, i) => {
    const bare = SCENE_FIELDS.filter((f) => !said(s?.[f], SHORT));
    return bare.length ? [`${at}: scene ${i + 1} does not say its `
      + bare.join(', ')] : [];
  });
}

const depthFaults = (c, at) => (DEPTHS.includes(c.depth) ? []
  : [`${at}: \`depth\` must be one of live-3d, film or pre-made-3d `
    + '(a flat page fails, 5bb)']);

function pointFaults(c, at, points) {
  const met = new Set(list(c.barPoints).filter((p) => said(p?.how, HOW))
    .map((p) => p.point));
  const left = points.map((p) => p.id).filter((id) => !met.has(id));
  return left.length ? [`${at}: \`barPoints\` does not say how it `
    + `reaches: ${left.join(', ')}`] : [];
}

/** Every fault of the document against the order's sector bar. */
export function sectorBarFaults(order, body) {
  const bar = barFor(order);
  if (!bar.ok) return [`website-concept: the sector bar is not ready: ${
    bar.why}`];
  const approved = list(body?.landingConcepts).filter((c) =>
    c.status === 'approved');
  return approved.flatMap((c) => {
    const at = `concept ${c.id}`;
    return [...depthFaults(c, at), ...sceneFaults(c, at),
      ...pointFaults(c, at, bar.points)];
  });
}

/** The review with every point the reviewer answered no: it then asks
 * for changes, with what was seen. */
export function withNo(text, answers) {
  const no = Object.entries(answers ?? {}).filter(([, a]) => !a.yes);
  if (no.length === 0) return text;
  return [String(text).replace(/^\s*VERDICT:\s*approved\b/i,
    'VERDICT: changes-asked'), '', 'Points answered no:',
  ...no.map(([id, a]) => `- ${id}: ${a.saw}`)].join('\n');
}

/** The points of the order's bar as the maker is told them. */
export function sectorBarLists(order) {
  const bar = barFor(order);
  return bar.ok ? { row: bar.row.id, points: bar.points.map((p) =>
    `${p.id} ${p.text}`) } : { notReady: bar.why };
}
