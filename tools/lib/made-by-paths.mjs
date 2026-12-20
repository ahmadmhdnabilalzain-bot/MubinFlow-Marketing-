// LEDGER 4tn: the element library refuses a record whose made-by path is
// not the approved path for its kind. 3D kinds are made from a gateway
// picture, image-to-3D through the gateway, then Blender clean-up; never
// from code-drawn primitive shapes. Pure: a record and its kind in.
const R = (flags, ...parts) => new RegExp(parts.join(''), flags);
const THREE_D = new Set(['models-3d', 'environments-3d', 'svg-to-3d',
  'mockups']);
const NEVER = R('i',
  String.raw`code-drawn|hand-drawn|hand-coded|primitive|box-?geom`,
  String.raw`etry|sphere-?geometry|cylinder-?geometry|torus-?geom`,
  String.raw`etry|procedural shape|\bstock\b`);
const MUST_3D = /gateway|image-to-3d|blender/i;

/** Problems with the made-by path of one record, in plain words. */
export function madeByProblems(r, kind) {
  const by = String(r?.madeBy ?? '');
  const at = `record ${r?.id ?? '?'}`;
  const p = [];
  if (NEVER.test(by)) {
    p.push(`${at}: made-by "${by}" is a banned path (4tn)`);
  }
  if (THREE_D.has(kind) && !MUST_3D.test(by)) {
    p.push(`${at}: a ${kind} record must come from the gateway picture, `
      + 'image-to-3D or Blender (4tn)');
  }
  return p;
}
