// Checks of the `routes` list in org/services.json.
import {
  ROUTE_IDS, MARKETING, routeScope, routeNeeds, walkRoute,
} from './routes.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const own = (o) => (o && typeof o === 'object' ? o : {});

function shape(r, ctx) {
  const at = `route ${r.id}`;
  const out = [];
  if (!ROUTE_IDS.includes(r.id)) out.push(`${at}: not a known route`);
  if (typeof r.name !== 'string' || r.name === '') {
    out.push(`${at}: no name`);
  }
  if (typeof r.available !== 'boolean') {
    out.push(`${at}: available is missing or not true or false`);
  }
  if (!Number.isInteger(r.rounds) || r.rounds < 0) {
    out.push(`${at}: rounds is not a whole number`);
  }
  if (r.id !== MARKETING && !list(r.services).includes('standalone')) {
    out.push(`${at}: a route sold alone holds the standalone service`);
  }
  for (const s of list(r.services)) {
    if (!ctx.serviceIds.has(s)) out.push(`${at}: service "${s}" is unknown`);
  }
  if (!list(r.services).includes('always')) {
    out.push(`${at}: the always service is in every route`);
  }
  return out;
}

function lead(r, ctx) {
  const at = `route ${r.id}`;
  if (r.lead !== undefined) {
    if (!ctx.agents.has(r.lead)) {
      return [`${at}: lead "${r.lead}" is not an agent`];
    }
    const built = ctx.packs[r.lead] && ctx.packs[r.lead].awaitingPack !== true;
    return r.available && !built
      ? [`${at}: available, but the pack of ${r.lead} is not written`] : [];
  }
  if (r.available) return [`${at}: available with no lead`];
  return typeof r.pendingLead === 'string' && r.pendingLead !== ''
    ? [] : [`${at}: no lead and no pendingLead`];
}

function skips(r, ctx) {
  const at = `route ${r.id}`;
  const always = new Set(ctx.always);
  const out = [];
  for (const k of ['skips', 'conditional']) {
    for (const a of list(r[k])) {
      if (!always.has(a)) {
        out.push(`${at}: ${k} "${a}" is not an always document`);
      }
    }
  }
  const both = list(r.skips).filter((a) => list(r.conditional).includes(a));
  for (const a of both) out.push(`${at}: "${a}" is skipped and conditional`);
  if (r.id === MARKETING && list(r.skips).length > 0) {
    out.push(`${at}: the marketing route skips nothing`);
  }
  return out;
}

function roles(r, ctx, scope) {
  const out = [];
  const r2 = own(r.roles);
  for (const k of ['producers', 'signers']) {
    for (const [art, agent] of Object.entries(own(r2[k]))) {
      const at = `route ${r.id}: roles ${k} "${art}"`;
      if (!scope.has(art)) out.push(`${at} is not in the route`);
      if (!ctx.agents.has(agent)) {
        out.push(`${at}: "${agent}" is not an agent`);
      }
    }
  }
  return out;
}

// Every document the route holds can be reached: after the needs that
// the route drops are dropped, none is left waiting on a document that
// is not made, and none waits on itself.
function walk(r, ctx, scope) {
  const out = [];
  const want = (withOpt) => walkRoute(r, ctx.services, ctx.life, withOpt);
  for (const id of want(false).stuck) {
    out.push(`route ${r.id}: "${id}" cannot be reached from nothing`);
  }
  for (const id of want(true).stuck.filter((a) => scope.has(a))) {
    out.push(`route ${r.id}: "${id}" cannot be reached with its optional`
      + ' documents');
  }
  return out;
}

// The marketing route drops nothing: every need stays as written.
function marketingKept(r, ctx) {
  const scope = routeScope(r, ctx.services);
  const out = [];
  for (const [id, row] of Object.entries(ctx.life.artifacts ?? {})) {
    if (!scope.has(id)) continue;
    const kept = routeNeeds(r, row, scope, true).length;
    const all = list(row.needs).length + list(row.needsWhen)
      .filter((n) => Array.isArray(n.holdsWhen)
        && n.holdsWhen.some((x) => list(r.services).includes(x))).length;
    if (kept !== all) out.push(`route marketing: "${id}" lost a need`);
  }
  return out;
}

/**
 * Checks `routes` against the services, the lifecycle and the org.
 * ctx: { services, life, agents:Set, packs, always:[ids] }.
 */
export function checkRoutes(routes, ctx) {
  const rows = list(routes);
  const out = [];
  const seen = new Set();
  const serviceIds = new Set(ctx.services.map((s) => s.id));
  for (const r of rows) {
    if (seen.has(r.id)) out.push(`route ${r.id}: duplicate id`);
    seen.add(r.id);
    const c = { ...ctx, serviceIds };
    const scope = routeScope(r, ctx.services);
    out.push(...shape(r, c), ...lead(r, c), ...skips(r, c),
      ...roles(r, c, scope), ...walk(r, c, scope));
    if (r.id === MARKETING) out.push(...marketingKept(r, c));
  }
  for (const id of ROUTE_IDS.filter((x) => !seen.has(x))) {
    out.push(`route ${id}: missing`);
  }
  return out;
}
