// The documents a slot of a content calendar and a campaign of a paid
// plan start, from the lifecycle data: `pieceKinds` names the kinds of
// slot (the calendar's content types of each, and the conditions a
// slot of that kind declares), `pieceLanguages` the conditions a
// language declares, `perPiece` on a row the kinds it is made for, and
// `perCampaignStart` marks a document each campaign of a paid plan starts.

const list = (v) => (Array.isArray(v) ? v : []);

function need(ok, what) {
  if (!ok) throw new Error(`policy data: ${what}`);
}

function kindsOf(stages) {
  const kinds = {};
  const seen = new Map();
  for (const s of stages) {
    for (const [kind, k] of Object.entries(s.pieceKinds ?? {})) {
      need(!(kind in kinds), `duplicate piece kind "${kind}"`);
      need(Array.isArray(k.types) && k.types.length > 0,
        `piece kind ${kind} has no types`);
      need(Array.isArray(k.declares), `piece kind ${kind}: declares is `
        + 'not a list');
      for (const t of k.types) {
        need(!seen.has(t), `content type "${t}" is in piece kinds `
          + `${seen.get(t)} and ${kind}`);
        seen.set(t, kind);
      }
      kinds[kind] = { types: [...k.types].sort(),
        declares: [...k.declares].sort() };
    }
  }
  return kinds;
}

function languagesOf(stages) {
  const out = {};
  for (const s of stages) {
    for (const [lang, ids] of Object.entries(s.pieceLanguages ?? {})) {
      need(!(lang in out), `duplicate piece language "${lang}"`);
      need(Array.isArray(ids), `piece language ${lang}: not a list`);
      out[lang] = [...ids].sort();
    }
  }
  return out;
}

function rowsOf(stages) {
  const rows = {};
  const order = [];
  for (const s of stages) {
    Object.assign(rows, s.artifacts ?? {});
    order.push(...list(s.order));
  }
  return { rows, order };
}

function checkRow(id, a, kinds) {
  need(a.perPiece === undefined || Array.isArray(a.perPiece),
    `${id}: perPiece is not a list`);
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
      const wanted = [...list(rows[id]?.needs), ...list(rows[id]?.needsWhen)];
      for (const n of wanted) {
        const j = ids.indexOf(n.artifact);
        const mine = list(rows[n.artifact]?.perPiece).length > 0;
        need(j < 0 ? !mine : j < i, `piece kind ${kind}: ${id} needs `
          + `${n.artifact}, which is not before it in the order`);
      }
    });
  }
}

/** The piece kinds, the languages, the documents of each kind in order
 * of work, and the documents a campaign starts. Throws on data that
 * disagrees. */
export function generatePieces(stages) {
  const kinds = kindsOf(stages);
  const { rows, order } = rowsOf(stages);
  const documents = Object.fromEntries(Object.keys(kinds).sort()
    .map((k) => [k, []]));
  for (const [id, a] of Object.entries(rows)) {
    checkRow(id, a, kinds);
    const listed = list(a.perPiece).length > 0 || a.perCampaignStart;
    need(!listed || order.includes(id), `${id}: made for each piece or `
      + 'campaign but not in the order of work');
  }
  const campaign = [];
  for (const id of order) {
    const a = rows[id];
    if (!a) continue;
    for (const k of list(a.perPiece)) documents[k].push(id);
    if (a.perCampaignStart === true) campaign.push(id);
  }
  for (const [k, ids] of Object.entries(documents)) {
    need(ids.length > 0, `piece kind ${k} is named by no row`);
  }
  checkOrder(documents, rows);
  const sorted = (o) => Object.fromEntries(Object.keys(o).sort()
    .map((k) => [k, o[k]]));
  return { kinds: sorted(Object.fromEntries(Object.entries(kinds)
    .map(([k, v]) => [k, v.types]))),
  declares: sorted(Object.fromEntries(Object.entries(kinds)
    .map(([k, v]) => [k, v.declares]))),
  languages: sorted(languagesOf(stages)), documents, campaign };
}
