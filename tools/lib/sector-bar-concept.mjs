// The concept step of the sector bar (LEDGER 5af): each approved concept
// states, per scene, the subject, its model or picture source, the
// camera's path and what the visitor can do, and records its depth: live
// 3D, film or 3D made in advance (5bb). Code refuses a concept that
// leaves one out. Pure: nothing here runs a model or writes a file.
const list = (v) => (Array.isArray(v) ? v : []);
export const SCENE_FIELDS = ['subject', 'source', 'camera', 'visitor'];
export const DEPTHS = ['live-3d', 'film', 'pre-made-3d'];
const SHORT = 8;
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

/** Every fault of the document's scenes and depth. */
export function sectorBarFaults(order, body) {
  const approved = list(body?.landingConcepts).filter((c) =>
    c.status === 'approved');
  return approved.flatMap((c) => {
    const at = `concept ${c.id}`;
    return [...depthFaults(c, at), ...sceneFaults(c, at)];
  });
}
