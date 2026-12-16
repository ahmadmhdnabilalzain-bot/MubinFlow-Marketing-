// Checks of org/lifecycle.json against the artifact catalogue.

export const STATUSES = ['draft', 'signed-off', 'released'];
export const CADENCES = ['once', 'per-campaign', 'weekly', 'monthly',
  'quarterly', 'on-event'];

export const APPROVALS = ['always', 'unless-standing', 'none'];

const list = (v) => (Array.isArray(v) ? v : []);

function needProblems(at, key, needs, ids) {
  const out = [];
  for (const n of list(needs)) {
    if (!ids.has(n.artifact)) {
      out.push(`${at} ${key} "${n.artifact}" is not an artifact`);
    }
    if (!STATUSES.includes(n.status)) {
      out.push(`${at} ${key} status "${n.status}" is not allowed`);
    }
    if (n.clientApproved !== undefined && n.clientApproved !== true) {
      out.push(`${at} ${key} clientApproved is not true`);
    }
    if (n.anyOf !== undefined && !Array.isArray(n.anyOf)) {
      out.push(`${at} ${key} anyOf is not a list`);
    }
    out.push(...needProblems(at, `${key} anyOf`, n.anyOf, ids));
  }
  return out;
}

function whenProblems(at, rows, ids) {
  const out = needProblems(at, 'needsWhen', rows, ids);
  for (const n of list(rows)) {
    if (typeof n.when !== 'string' || n.when.trim() === '') {
      out.push(`${at} needsWhen "${n.artifact}" has no when`);
    }
  }
  return out;
}

function entryProblems(id, e, ids) {
  const at = `artifact ${id}`;
  const out = needProblems(at, 'needs', e.needs, ids);
  out.push(...needProblems(at, 'needsV2', e.needsV2, ids));
  out.push(...whenProblems(at, e.needsWhen, ids));
  out.push(...needProblems(at, 'cites', e.cites, ids));
  if (e.onlyWhen !== undefined && !(e.onlyWhen.whenId
    && e.onlyWhen.holdsWhen && e.onlyWhen.when)) {
    out.push(`${at}: onlyWhen needs when, whenId and holdsWhen`);
  }
  if (e.needsPaid !== undefined && e.needsPaid !== true) {
    out.push(`${at}: needsPaid is not true`);
  }
  if (e.needsBrandSource !== undefined && e.needsBrandSource !== true) {
    out.push(`${at}: needsBrandSource is not true`);
  }
  if (!CADENCES.includes(e.cadence)) {
    out.push(`${at}: cadence "${e.cadence}" is not allowed`);
  }
  if (!APPROVALS.includes(e.clientApproval)) {
    out.push(`${at}: clientApproval "${e.clientApproval}" is not allowed`);
  }
  for (const f of list(e.feeds).filter((x) => !ids.has(x))) {
    out.push(`${at}: feeds "${f}" is not an artifact`);
  }
  return out;
}

function catalogueProblems(lc, ids) {
  const have = lc.artifacts ?? {};
  const out = [...ids].filter((id) => !Object.hasOwn(have, id))
    .map((id) => `artifact ${id}: no entry in lifecycle`);
  for (const id of Object.keys(have)) {
    if (!ids.has(id)) out.push(`artifact ${id}: not in the catalogue`);
    else out.push(...entryProblems(id, have[id], ids));
  }
  return out;
}

function cycleProblems(lc) {
  const have = lc.artifacts ?? {};
  const state = new Map();
  const out = [];
  const visit = (id, path) => {
    if (state.get(id) === 'done' || !have[id]) return;
    if (state.get(id) === 'open') {
      out.push(`needs cycle: ${[...path, id].join(' > ')}`);
      return;
    }
    state.set(id, 'open');
    for (const n of list(have[id].needs)) visit(n.artifact, [...path, id]);
    state.set(id, 'done');
  };
  for (const id of Object.keys(have)) visit(id, []);
  return out;
}

function stageProblems(stage, listed, members, have) {
  const at = `order stage ${stage}`;
  const out = [];
  const seen = new Set();
  for (const id of listed) {
    if (seen.has(id)) out.push(`${at}: "${id}" is repeated`);
    else if (!members.includes(id)) out.push(`${at}: "${id}" is not in it`);
    seen.add(id);
  }
  for (const id of members.filter((m) => !seen.has(m))) {
    out.push(`${at}: "${id}" is missing`);
  }
  listed.forEach((id, i) => {
    for (const n of list(have[id]?.needs)) {
      const j = listed.indexOf(n.artifact);
      if (j > i) out.push(`${at}: "${id}" comes before "${n.artifact}"`);
    }
  });
  return out;
}

function orderProblems(lc, arts, org) {
  const stages = [...org.stages, ...org.supportStages].map((s) => s.id);
  const out = [];
  for (const s of stages) {
    const members = arts.filter((a) => a.stage === s).map((a) => a.id);
    const listed = lc.order?.[s];
    if (!Array.isArray(listed)) out.push(`order stage ${s}: no order`);
    else out.push(...stageProblems(s, listed, members, lc.artifacts ?? {}));
  }
  return out;
}

export function checkLifecycle(lc, arts, org) {
  const ids = new Set(arts.map((a) => a.id));
  return [
    ...catalogueProblems(lc, ids),
    ...cycleProblems(lc),
    ...orderProblems(lc, arts, org),
  ];
}
