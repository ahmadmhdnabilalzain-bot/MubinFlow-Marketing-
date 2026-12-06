// Checks of org/product.json: the screens the client sees, and what one
// gesture on each performs. It names only known rows.
export const SCREEN_IDS = ['intake', 'setup', 'plan', 'batch', 'flagged',
  'link', 'switch'];
export const WHENS = ['always', 'in-scope', 'new-or-major',
  'first-or-changed'];
const DOC_SCREENS = ['intake', 'setup', 'plan', 'batch'];

const list = (v) => (Array.isArray(v) ? v : []);

function docProblems(screen, docs, arts, service) {
  const out = [];
  for (const d of docs) {
    const at = `${screen}: "${d.artifact}"`;
    if (!arts.has(d.artifact)) out.push(`${at} is not an artifact`);
    else if (arts.get(d.artifact) !== true) {
      out.push(`${at} is not in the product`);
    }
    if (!WHENS.includes(d.when)) {
      out.push(`${at} when "${d.when}" is not allowed`);
    } else if (service.has(d.artifact)) {
      const always = service.get(d.artifact) === 'always';
      if ((d.when === 'in-scope') === always) {
        out.push(`${at} when "${d.when}" does not fit service `
          + `${service.get(d.artifact)}`);
      }
    }
  }
  if (docs.length === 0) out.push(`${screen}: no documents`);
  return out;
}

function planProblems(plan, standing) {
  const named = new Set(list(plan.documents).map((d) => d.artifact));
  const listed = new Set(list(plan.standing));
  const out = [];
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

function batchProblems(batch, classes) {
  const out = [];
  for (const id of list(batch.actions)) {
    const c = classes.get(id);
    if (!c) out.push(`batch: "${id}" is not an action class`);
    else if (c.inProduct !== true) {
      out.push(`batch: "${id}" is not in the product`);
    }
  }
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

function personProblems(screens) {
  const out = [];
  for (const [id, s] of Object.entries(screens)) {
    const want = id === 'flagged' ? 'named-on-item' : 'client';
    if (s.person !== want) out.push(`screen ${id}: person is not ${want}`);
  }
  return out;
}

export function checkProduct(product, arts, standing, classes, services) {
  const screens = product?.screens ?? {};
  const out = SCREEN_IDS.filter((s) => !screens[s])
    .map((s) => `screen ${s}: missing`);
  for (const s of Object.keys(screens)) {
    if (!SCREEN_IDS.includes(s)) out.push(`screen ${s}: not a known screen`);
  }
  const A = new Map(arts.map((a) => [a.id, a.inProduct]));
  const S = new Map(standing.map((s) => [s.id, s]));
  const C = new Map(classes.map((c) => [c.id, c]));
  const home = new Map(list(services).flatMap((s) =>
    list(s.artifacts).map((a) => [a, s.id])));
  for (const id of DOC_SCREENS.filter((x) => screens[x])) {
    out.push(...docProblems(id, list(screens[id].documents), A, home));
  }
  if (screens.plan) out.push(...planProblems(screens.plan, S));
  if (screens.batch) out.push(...batchProblems(screens.batch, C));
  if (screens.switch) out.push(...switchProblems(screens.switch));
  return [...out, ...personProblems(screens)];
}
