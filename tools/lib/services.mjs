// Checks of org/services.json against the artifact catalogue and of the
// `whenId` and `holdsWhen` fields of the conditional needs.
import { KEBAB } from './util.mjs';

export const SERVICE_IDS = ['always', 'organic-social', 'paid',
  'paid-social', 'paid-search', 'search-optimisation', 'search-keywords',
  'email-and-messaging', 'conversion', 'website', 'agency-only',
  'logo-identity', 'standalone'];
export const AGENCY_ONLY = 'agency-only';

const list = (v) => (Array.isArray(v) ? v : []);

function serviceProblems(services) {
  const out = [];
  const seen = new Set();
  for (const s of services) {
    const at = `service ${s.id}`;
    if (seen.has(s.id)) out.push(`${at}: duplicate id`);
    seen.add(s.id);
    if (!SERVICE_IDS.includes(s.id)) out.push(`${at}: not a known service`);
    if (typeof s.available !== 'boolean') {
      out.push(`${at}: available is missing or not true or false`);
    }
    if (s.id === AGENCY_ONLY && s.available !== false) {
      out.push(`${at}: agency-only is never available`);
    }
    if (!Array.isArray(s.artifacts)) out.push(`${at}: artifacts is not a list`);
  }
  for (const id of SERVICE_IDS.filter((x) => !seen.has(x))) {
    out.push(`service ${id}: missing`);
  }
  return [...out, ...partProblems(services)];
}

// A service with no documents is part of one that has documents.
function partProblems(services) {
  const withDocs = new Set(services.filter((s) => list(s.artifacts).length)
    .map((s) => s.id));
  const out = [];
  for (const s of services) {
    const at = `service ${s.id}`;
    const known = new Set(services.map((x) => x.id));
    for (const x of list(s.inScopeWhenAny)) {
      if (!known.has(x) || x === AGENCY_ONLY || x === s.id) {
        out.push(`${at}: inScopeWhenAny "${x}" is not another service`);
      }
    }
    if (s.inScopeWhenAny !== undefined && list(s.inScopeWhenAny).length === 0) {
      out.push(`${at}: inScopeWhenAny is empty`);
    }
    if (s.partOf !== undefined && !withDocs.has(s.partOf)) {
      out.push(`${at}: partOf "${s.partOf}" is not a service with documents`);
    } else if (s.partOf !== undefined && withDocs.has(s.id)) {
      out.push(`${at}: has documents and partOf`);
    } else if (s.partOf === undefined && !withDocs.has(s.id)) {
      out.push(`${at}: no documents and no partOf`);
    }
  }
  return out;
}

function homes(services) {
  const home = new Map();
  const out = [];
  for (const s of services) {
    for (const a of list(s.artifacts)) {
      if (home.has(a)) {
        out.push(`artifact ${a}: in services ${home.get(a)} and ${s.id}`);
      } else home.set(a, s.id);
    }
  }
  return { home, out };
}

function coverProblems(services, arts) {
  const { home, out } = homes(services);
  const ids = new Set(arts.map((a) => a.id));
  for (const a of arts) {
    const svc = home.get(a.id);
    if (!svc) out.push(`artifact ${a.id}: in no service`);
    if (typeof a.inProduct !== 'boolean') {
      out.push(`artifact ${a.id}: inProduct is missing or not true or false`);
    } else if (svc && (svc === AGENCY_ONLY) === a.inProduct) {
      out.push(`artifact ${a.id}: inProduct ${a.inProduct} but service `
        + `is ${svc}`);
    }
  }
  for (const a of home.keys()) {
    if (!ids.has(a)) out.push(`service lists "${a}", not an artifact`);
  }
  return out;
}

function holdsProblems(at, n, known) {
  const h = n.holdsWhen;
  if (h === 'agent' || h === 'plan' || h === 'client') return [];
  if (!Array.isArray(h) || h.length === 0) {
    return [`${at}: holdsWhen must be "agent", "plan", "client" or a `
      + "list of services"];
  }
  return h.filter((x) => !known.has(x) || x === AGENCY_ONLY)
    .map((x) => `${at}: holdsWhen "${x}" is not a service in scope`);
}

// One id names one condition: the same words and the same facts.
const condition = (n) => JSON.stringify([n.when, n.holdsWhen]);

export function checkWhens(lifecycle, services) {
  const known = new Set(services.map((s) => s.id));
  const seen = new Map();
  const out = [];
  for (const [id, row] of Object.entries(lifecycle.artifacts ?? {})) {
    for (const n of list(row.needsWhen)) {
      const at = `artifact ${id} needsWhen "${n.artifact}"`;
      if (!KEBAB.test(n.whenId ?? '')) {
        out.push(`${at}: whenId "${n.whenId}" is not kebab-case`);
      } else if (seen.has(n.whenId)
        && seen.get(n.whenId) !== condition(n)) {
        out.push(`${at}: whenId "${n.whenId}" is used for another condition`);
      }
      seen.set(n.whenId, condition(n));
      out.push(...holdsProblems(at, n, known));
    }
  }
  return out;
}

export function checkServices(services, arts, lifecycle) {
  const rows = list(services);
  return [...serviceProblems(rows), ...coverProblems(rows, arts),
    ...checkWhens(lifecycle, rows)];
}
