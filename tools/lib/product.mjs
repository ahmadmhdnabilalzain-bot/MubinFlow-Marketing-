// Checks of org/product.json: the screens the client sees, what one
// gesture on each performs, and the settings. It names only known rows.
import { OUTWARD } from './release.mjs';

export const SCREEN_IDS = ['intake', 'recommendation', 'setup', 'terms',
  'strategy', 'plan', 'batch', 'campaign', 'queue', 'grant', 'change',
  'library', 'flagged', 'link', 'top-up', 'switch', 'order', 'concepts',
  'handover', 'status'];
// A read-only screen shows things; it asks for and creates nothing.
const ACTS = ['documents', 'actions', 'standing', 'grants', 'verb',
  'charges', 'persons'];
export const WHENS = ['always', 'in-scope', 'new-or-major',
  'first-or-changed', 'new-campaign'];
export const VERBS = ['confirm', 'approve', 'release', 'choose'];
const DOC_SCREENS = ['intake', 'recommendation', 'setup', 'strategy', 'plan',
  'batch', 'campaign', 'change', 'order', 'concepts', 'handover'];
const ACTION_SCREENS = ['batch', 'campaign', 'handover'];
const WHO = { flagged: 'named-on-item', queue: 'named-on-class',
  grant: 'named-on-grant' };
const LIVE = ['public', 'paid', 'sent-to-people', 'live-change'];

const list = (v) => (Array.isArray(v) ? v : []);

function docRow(screen, s, d, ctx) {
  const at = `${screen}: "${d.artifact}"`;
  const out = [];
  if (!ctx.arts.has(d.artifact)) return [`${at} is not an artifact`];
  if (ctx.arts.get(d.artifact) !== true) {
    out.push(`${at} is not in the product`);
  }
  if (!WHENS.includes(d.when)) {
    out.push(`${at} when "${d.when}" is not allowed`);
  } else if (ctx.home.has(d.artifact)) {
    const always = ctx.home.get(d.artifact) === 'always';
    if ((d.when === 'in-scope') === always) {
      out.push(`${at} when "${d.when}" does not fit service `
        + `${ctx.home.get(d.artifact)}`);
    }
  }
  const row = ctx.life.artifacts?.[d.artifact];
  if (row && row.release !== true) out.push(`${at} is not released`);
  if (row && ['approve', 'choose'].includes(s.verb)
    && row.clientApproval === 'none') {
    out.push(`${at} is approved on the screen but needs no approval`);
  }
  return out;
}

function docProblems(screen, s, ctx) {
  const docs = list(s.documents);
  const out = docs.flatMap((d) => docRow(screen, s, d, ctx));
  if (!VERBS.includes(s.verb)) out.push(`${screen}: verb "${s.verb}" is not`
    + ' confirm, approve or release');
  if (docs.length === 0) out.push(`${screen}: no documents`);
  return out;
}

function actionProblems(screen, ids, ctx) {
  const out = [];
  for (const id of ids) {
    const c = ctx.classes.get(id);
    if (!c) out.push(`${screen}: "${id}" is not an action class`);
    else if (c.inProduct !== true) {
      out.push(`${screen}: "${id}" is not in the product`);
    } else if (c.level1 !== 'person') {
      out.push(`${screen}: "${id}" is not a person cell at level 1`);
    }
  }
  if (ids.length === 0) out.push(`${screen}: no actions`);
  return out;
}

function planProblems(plan, ctx) {
  const named = new Set(list(plan.documents).map((d) => d.artifact));
  const listed = new Set(list(plan.standing));
  const out = [];
  for (const id of listed) {
    const s = ctx.standing.get(id);
    if (!s) out.push(`plan: "${id}" is not a standing release`);
    else if (s.inProduct !== true) {
      out.push(`plan: "${id}" is not in the product`);
    } else if (!named.has(s.basedOn)) {
      out.push(`plan: "${id}" is based on a document not on the plan`);
    }
  }
  for (const s of ctx.standing.values()) {
    if (s.inProduct === true && named.has(s.basedOn) && !listed.has(s.id)) {
      out.push(`plan: standing release "${s.id}" is missing`);
    }
  }
  if (plan.charges !== 'content-creating-budget') {
    out.push('plan: charges is not "content-creating-budget"');
  }
  if (plan.renews !== true) out.push('plan: renews is not true');
  return out;
}

function grantProblems(grant, ctx, planIds) {
  const out = [];
  for (const g of list(grant.grants)) {
    const s = ctx.standing.get(g.standing);
    if (!s) out.push(`grant: "${g.standing}" is not a standing release`);
    else if (s.inProduct !== true) {
      out.push(`grant: "${g.standing}" is not in the product`);
    }
    if (planIds.has(g.standing)) {
      out.push(`grant: "${g.standing}" is created by the plan`);
    }
    for (const c of ctx.classes.values()) {
      if (c.standing === g.standing && c.inProduct && c.person !== g.person) {
        out.push(`grant: "${g.standing}" is made by ${g.person} but `
          + `class ${c.id} names ${c.person}`);
      }
    }
  }
  return out;
}

// A standalone order is paid in full, after the terms and before any
// work starts; a paid order is not refunded (LEDGER 4ea).
function orderProblems(order) {
  const out = [];
  if (order.charges !== 'service-price') {
    out.push('order: charges is not "service-price"');
  }
  if (order.starts !== 'after-charge') {
    out.push('order: work does not start after the charge');
  }
  if (order.refund !== 'none') out.push('order: refund is not "none"');
  if (order.after !== 'terms') {
    out.push('order: it does not come after the terms');
  }
  return out;
}

// What the client only reads: released documents that need no approval.
function statusProblems(status, ctx) {
  const out = ACTS.filter((k) => status[k] !== undefined && k !== 'verb')
    .map((k) => `status: ${k} on a screen that only shows`);
  if (status.verb !== undefined) {
    out.push('status: verb on a screen that only shows');
  }
  if (list(status.shows).length === 0) out.push('status: shows nothing');
  for (const id of list(status.shows)) {
    const row = ctx.life.artifacts?.[id];
    if (!ctx.arts.has(id)) out.push(`status: "${id}" is not an artifact`);
    else if (row?.clientApproval !== 'none') {
      out.push(`status: "${id}" needs approval, so it is not a status`);
    }
  }
  return out;
}

function libraryProblems(lib) {
  const out = ACTS.filter((k) => lib[k] !== undefined)
    .map((k) => `library: ${k} on a screen that only shows`);
  if (list(lib.shows).length === 0) out.push('library: shows nothing');
  if (!lib.leaves) out.push('library: says nothing of when a piece leaves');
  return out;
}

function arabicProblems(a) {
  if (!a) return ['settings: arabicCheck is missing'];
  const out = [];
  if (JSON.stringify(a.options) !== '["on","off"]') {
    out.push('settings: arabicCheck options are not on and off');
  }
  if (a.default !== 'on') out.push('settings: arabicCheck default is not on');
  if (!a.note) out.push('settings: arabicCheck says nothing');
  return out;
}

function settingsProblems(settings, planIds) {
  const r = settings?.replies;
  if (!r) return ['settings: replies is missing'];
  const out = arabicProblems(settings.arabicCheck);
  if (JSON.stringify(r.options) !== '["client","agents"]') {
    out.push('settings: replies options are not client and agents');
  }
  if (r.default !== null) out.push('settings: replies default is not null');
  if (!planIds.has(r.creates)) {
    out.push(`settings: replies creates "${r.creates}", not on the plan`);
  }
  if (!list(r.options).includes(r.when)) {
    out.push(`settings: replies when "${r.when}" is not an option`);
  }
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
  return Object.entries(screens).flatMap(([id, s]) => {
    const want = WHO[id] ?? 'client';
    return s.person === want ? [] : [`screen ${id}: person is not ${want}`];
  });
}

// Every standing cell of a live kind rests on a release the client made;
// every person cell of an outward class has a screen; every standing
// release in the product has a way to be created.
function reachProblems(screens, ctx, planIds) {
  const grants = new Map(list(screens.grant?.grants)
    .map((g) => [g.standing, g.person]));
  const shown = new Set(ACTION_SCREENS.flatMap((k) =>
    list(screens[k]?.actions)));
  const queue = list(screens.queue?.persons);
  const out = [];
  for (const c of ctx.classes.values()) {
    if (!c.inProduct) continue;
    const cells = [c.level0, c.level1, c.level2];
    if (LIVE.includes(c.kind) && cells.includes('standing')
      && !planIds.has(c.standing) && grants.get(c.standing) !== 'client') {
      out.push(`class ${c.id}: standing "${c.standing}" is not made by `
        + 'the client');
    }
    if (OUTWARD.includes(c.kind) && cells.includes('person')
      && !shown.has(c.id) && !queue.includes(c.person)) {
      out.push(`class ${c.id}: no screen for its person cell`);
    }
  }
  for (const s of ctx.standing.values()) {
    if (s.inProduct === true && !planIds.has(s.id) && !grants.has(s.id)) {
      out.push(`standing release ${s.id}: no screen creates it`);
    }
  }
  return out;
}

function context(arts, standing, classes, services, life) {
  return { arts: new Map(arts.map((a) => [a.id, a.inProduct])),
    standing: new Map(standing.map((s) => [s.id, s])),
    classes: new Map(classes.map((c) => [c.id, c])),
    home: new Map(list(services).flatMap((s) =>
      list(s.artifacts).map((a) => [a, s.id]))), life: life ?? {} };
}

function screenProblems(screens, ctx) {
  const planIds = new Set(list(screens.plan?.standing));
  const out = [];
  for (const id of DOC_SCREENS.filter((x) => screens[x])) {
    out.push(...docProblems(id, screens[id], ctx));
  }
  if (screens.plan) out.push(...planProblems(screens.plan, ctx));
  for (const id of ACTION_SCREENS.filter((x) => screens[x])) {
    out.push(...actionProblems(id, list(screens[id].actions), ctx));
  }
  if (screens.grant) out.push(...grantProblems(screens.grant, ctx, planIds));
  if (screens.switch) out.push(...switchProblems(screens.switch));
  if (screens.order) out.push(...orderProblems(screens.order));
  if (screens.status) out.push(...statusProblems(screens.status, ctx));
  if (screens.library) out.push(...libraryProblems(screens.library));
  if (screens['top-up']?.charges !== 'top-up') {
    out.push('top-up: charges is not "top-up"');
  }
  return [...out, ...reachProblems(screens, ctx, planIds)];
}

export function checkProduct(product, arts, standing, classes, services,
  life) {
  const screens = product?.screens ?? {};
  const out = SCREEN_IDS.filter((s) => !screens[s])
    .map((s) => `screen ${s}: missing`);
  for (const s of Object.keys(screens)) {
    if (!SCREEN_IDS.includes(s)) out.push(`screen ${s}: not a known screen`);
  }
  const ctx = context(arts, standing, classes, services, life);
  const planIds = new Set(list(screens.plan?.standing));
  return [...out, ...screenProblems(screens, ctx),
    ...settingsProblems(product?.settings, planIds),
    ...personProblems(screens)];
}
