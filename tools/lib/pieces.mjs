// The documents a slot of a content calendar and a campaign of a paid
// plan start, from the lifecycle data: `pieceKinds` names the kinds of
// slot (the calendar's content types of each, the conditions a slot of
// that kind declares, and in `typeDeclares` those of one content type),
// `pieceLanguages` the conditions a
// language declares, `perPiece` on a row the kinds it is made for, and
// `perCampaignStart` marks a document each campaign of a paid plan starts,
// and `startsWhenAny` the conditions (`whenId`s), any one of which a
// slot must declare for that document to start at all.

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
      const byType = Object.entries(k.typeDeclares ?? {});
      for (const [t, ids] of byType) {
        need(k.types.includes(t) && Array.isArray(ids),
          `piece kind ${kind}: typeDeclares "${t}" is a list of its type`);
      }
      kinds[kind] = { types: [...k.types].sort(),
        declares: [...k.declares].sort(),
        byType: Object.fromEntries(byType.map(([t, ids]) =>
          [t, [...ids].sort()])) };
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

// A need that holds only when a condition another kind declares and
// this kind does not is never asked of this kind.
function absent(n, kinds, kind) {
  if (n.whenId === undefined || kinds[kind].declares.includes(n.whenId)) {
    return false;
  }
  return Object.values(kinds).some((k) => k.declares.includes(n.whenId));
}

function checkOrder(documents, rows, kinds) {
  for (const [kind, ids] of Object.entries(documents)) {
    ids.forEach((id, i) => {
      const wanted = [...list(rows[id]?.needs), ...list(rows[id]?.needsWhen)];
      for (const n of wanted) {
        const j = ids.indexOf(n.artifact);
        const mine = list(rows[n.artifact]?.perPiece).length > 0;
        const ok = j < 0 ? !mine || absent(n, kinds, kind) : j < i;
        need(ok, `piece kind ${kind}: ${id} needs `
          + `${n.artifact}, which is not before it in the order`);
      }
    });
  }
}

// The conditions every row of the data can name: those of its needs and
// those a kind of slot declares.
function knownConditions(rows, kinds) {
  const ids = new Set(Object.values(kinds).flatMap((k) =>
    [...k.declares, ...Object.values(k.byType).flat()]));
  for (const r of Object.values(rows)) {
    for (const n of list(r.needsWhen)) ids.add(n.whenId);
  }
  return ids;
}

function startsOf(rows, kinds) {
  const known = knownConditions(rows, kinds);
  const out = {};
  for (const [id, a] of Object.entries(rows)) {
    if (a.startsWhenAny === undefined) continue;
    need(Array.isArray(a.startsWhenAny) && a.startsWhenAny.length > 0,
      `${id}: startsWhenAny is not a list`);
    need(list(a.perPiece).length > 0, `${id}: startsWhenAny is for a `
      + 'document made for each piece');
    for (const w of a.startsWhenAny) {
      need(known.has(w), `${id}: startsWhenAny "${w}" is no condition`);
    }
    out[id] = [...a.startsWhenAny].sort();
  }
  return out;
}

const WHEN = ['submitted', 'signed-off', 'released'];

// `declares` on a `startsOn` rule: the rule starts its documents only
// where the body, at `path`, lists the condition `is`, which the
// started documents then carry as their own (a generation plan for a
// piece the spec says is generated).
function declaresOf(id, r) {
  if (r.declares === undefined) return {};
  const d = r.declares;
  need(Array.isArray(d.path) && d.path.length > 0
    && typeof d.is === 'string', `${id}: startsOn declares has a path `
    + 'and an "is"');
  return { declares: { path: [...d.path], is: d.is } };
}

// `startsOn` on a row: what its document starts, and when. A document of
// the row that has reached `when` (submitted for review, signed off or
// released) starts each of `starts`, with its own key, or, with `each`,
// one for each row of a table of its body, keyed by the row's name.
function startsOnOf(rows) {
  const out = {};
  for (const [id, a] of Object.entries(rows)) {
    if (a.startsOn === undefined) continue;
    need(Array.isArray(a.startsOn) && a.startsOn.length > 0,
      `${id}: startsOn is not a list`);
    out[id] = a.startsOn.map((r) => {
      need(WHEN.includes(r.when), `${id}: startsOn when "${r.when}"`);
      need(Array.isArray(r.starts) && r.starts.length > 0,
        `${id}: startsOn starts is not a list`);
      for (const t of r.starts) {
        need(rows[t] !== undefined && ['per-campaign', 'on-event']
          .includes(rows[t].cadence), `${id}: starts ${t}, which is `
          + 'not a keyed document');
      }
      if (r.each !== undefined) {
        need(Array.isArray(r.each.path) && r.each.path.length > 0
          && typeof r.each.name === 'string',
        `${id}: startsOn each has a path and a name`);
      }
      const d = declaresOf(id, r);
      return { when: r.when, starts: [...r.starts], ...d,
        ...(r.each ? { each: { path: [...r.each.path],
          name: r.each.name } } : {}) };
    });
  }
  return out;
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
  checkOrder(documents, rows, kinds);
  const sorted = (o) => Object.fromEntries(Object.keys(o).sort()
    .map((k) => [k, o[k]]));
  return { kinds: sorted(Object.fromEntries(Object.entries(kinds)
    .map(([k, v]) => [k, v.types]))),
  declares: sorted(Object.fromEntries(Object.entries(kinds)
    .map(([k, v]) => [k, v.declares]))),
  languages: sorted(languagesOf(stages)), documents, campaign,
  typeDeclares: sorted(Object.assign({},
    ...Object.values(kinds).map((k) => k.byType))),
  startsWhen: sorted(startsOf(rows, kinds)),
  startsOn: sorted(startsOnOf(rows)) };
}
