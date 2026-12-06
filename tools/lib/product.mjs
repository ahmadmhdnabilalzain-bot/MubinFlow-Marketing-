// Checks of org/product.json: the screens the client sees, and what one
// gesture on each performs. It names only known rows.
export const SCREEN_IDS = ['plan', 'batch', 'flagged', 'link', 'switch'];
const WHENS = ['always', 'new-or-major'];

const list = (v) => (Array.isArray(v) ? v : []);

function planProblems(plan, arts, standing) {
  const docs = list(plan.documents);
  const out = [];
  for (const d of docs) {
    if (!arts.has(d.artifact)) {
      out.push(`plan: "${d.artifact}" is not an artifact`);
    } else if (arts.get(d.artifact) !== true) {
      out.push(`plan: "${d.artifact}" is not in the product`);
    }
    if (!WHENS.includes(d.when)) {
      out.push(`plan: "${d.artifact}" when "${d.when}" is not allowed`);
    }
  }
  const named = new Set(docs.map((d) => d.artifact));
  const listed = new Set(list(plan.standing));
  for (const id of listed) {
    const s = standing.get(id);
    if (!s) out.push(`plan: "${id}" is not a standing release`);
    else if (s.inProduct !== true) {
      out.push(`plan: "${id}" is not in the product`);
    } else if (!named.has(s.basedOn)) {
      out.push(`plan: "${id}" is based on a document not on the plan`);
    }
  }
  for (const s of standing.values()) {
    if (s.inProduct === true && named.has(s.basedOn) && !listed.has(s.id)) {
      out.push(`plan: standing release "${s.id}" is missing`);
    }
  }
  return out;
}

function batchProblems(batch, arts, classes) {
  const out = [];
  for (const id of list(batch.documents)) {
    if (!arts.has(id)) out.push(`batch: "${id}" is not an artifact`);
  }
  for (const id of list(batch.actions)) {
    const c = classes.get(id);
    if (!c) out.push(`batch: "${id}" is not an action class`);
    else if (c.inProduct !== true) {
      out.push(`batch: "${id}" is not in the product`);
    }
  }
  if (list(batch.documents).length === 0) out.push('batch: no documents');
  if (list(batch.actions).length === 0) out.push('batch: no actions');
  return out;
}

function switchProblems(sw) {
  const out = [];
  if (sw.on !== 1) out.push('switch: on is not level 1');
  if (sw.off !== 2) out.push('switch: off is not level 2');
  if (sw.default !== 'on') out.push('switch: default is not "on"');
  if (typeof sw.level0 !== 'string' || sw.level0 === '') {
    out.push('switch: level0 says nothing');
  }
  return out;
}

export function checkProduct(product, arts, standing, classes) {
  const screens = product?.screens ?? {};
  const out = SCREEN_IDS.filter((s) => !screens[s])
    .map((s) => `screen ${s}: missing`);
  for (const s of Object.keys(screens)) {
    if (!SCREEN_IDS.includes(s)) out.push(`screen ${s}: not a known screen`);
  }
  const A = new Map(arts.map((a) => [a.id, a.inProduct]));
  const S = new Map(standing.map((s) => [s.id, s]));
  const C = new Map(classes.map((c) => [c.id, c]));
  if (screens.plan) out.push(...planProblems(screens.plan, A, S));
  if (screens.batch) out.push(...batchProblems(screens.batch, A, C));
  if (screens.switch) out.push(...switchProblems(screens.switch));
  return out;
}
