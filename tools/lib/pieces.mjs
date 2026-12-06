// The documents a slot of a content calendar and a campaign of a paid
// plan start, from the lifecycle data: `pieceKinds` names the kinds of
// slot (each a list of the calendar's content types), `perPiece` on a
// row names the kinds it is made for, `perCampaignStart` marks a
// document each campaign of a released paid plan starts.

const list = (v) => (Array.isArray(v) ? v : []);

function need(ok, what) {
  if (!ok) throw new Error(`policy data: ${what}`);
}

function kindsOf(stages) {
  const kinds = {};
  const seen = new Map();
  for (const s of stages) {
    for (const [kind, types] of Object.entries(s.pieceKinds ?? {})) {
      need(!(kind in kinds), `duplicate piece kind "${kind}"`);
      need(list(types).length > 0, `piece kind ${kind} has no types`);
      for (const t of types) {
        need(!seen.has(t), `content type "${t}" is in piece kinds `
          + `${seen.get(t)} and ${kind}`);
        seen.set(t, kind);
      }
      kinds[kind] = [...types].sort();
    }
  }
  return kinds;
}

function ordered(stages) {
  return stages.flatMap((s) => list(s.order).map((id) => [id,
    s.artifacts?.[id]]));
}

function checkRow(id, a, kinds) {
  const mine = list(a.perPiece);
  need(mine.length === 0 || ['per-campaign', 'per-piece'].includes(a.cadence),
    `${id}: a document made for each piece has a keyed cadence`);
  for (const k of mine) need(k in kinds, `${id}: unknown piece kind "${k}"`);
  need(a.perCampaignStart === undefined || a.perCampaignStart === true,
    `${id}: perCampaignStart is true or absent`);
}

function checkOrder(documents, rows) {
  for (const [kind, ids] of Object.entries(documents)) {
    ids.forEach((id, i) => {
      for (const n of list(rows[id]?.needs)) {
        const j = ids.indexOf(n.artifact);
        need(j < 0 || j < i, `piece kind ${kind}: ${id} comes before `
          + `${n.artifact}, which it needs`);
      }
    });
  }
}

/** The piece kinds, the documents of each kind in order of work, and
 * the documents a campaign starts. Throws on data that disagrees. */
export function generatePieces(stages) {
  const kinds = kindsOf(stages);
  const documents = Object.fromEntries(Object.keys(kinds).sort()
    .map((k) => [k, []]));
  const rows = {};
  const campaign = [];
  for (const [id, a] of ordered(stages)) {
    if (!a) continue;
    rows[id] = a;
    checkRow(id, a, kinds);
    for (const k of list(a.perPiece)) documents[k].push(id);
    if (a.perCampaignStart === true) campaign.push(id);
  }
  checkOrder(documents, rows);
  return { kinds: Object.fromEntries(Object.keys(kinds).sort()
    .map((k) => [k, kinds[k]])), documents, campaign };
}
