// The two small parts of "Your role" that come from the org data apart
// from the catalogue: a route's own producers and the role notes.
import { wrap } from './build-wrap.mjs';

const code = (id) => `\`${id}\``;
const codes = (ids) => ids.map(code).join(', ');

// What a route changes in the catalogue, as [route, artifact, agent]
// rows: `kind` is `producers` or `signers`.
function overrides(routes, kind = 'producers') {
  return (routes ?? []).flatMap((r) => Object.entries(
    r.roles?.[kind] ?? {}).map(([art, who]) => [r.id, art, who]));
}

// The catalogue's agent for a document: its producer or its signer.
const KEY = { producers: 'producer', signers: 'signOff' };
const VERB = { producers: 'make', signers: 'sign' };

function oneKind(id, routes, arts, kind) {
  const lines = [];
  const rows = overrides(routes, kind);
  for (const r of new Set(rows.map((o) => o[0]))) {
    const inRoute = rows.filter((o) => o[0] === r);
    const mine = inRoute.filter((o) => o[2] === id).map((o) => o[1]);
    const lost = inRoute.filter((o) => o[2] !== id && arts.some(
      (a) => a.id === o[1] && a[KEY[kind]] === id)).map((o) => o[1]);
    const v = VERB[kind];
    if (mine.length > 0) {
      lines.push(...wrap(`In the ${code(r)} route you also ${v}:`
        + ` ${codes(mine)}; the route wins over the catalogue, which`
        + ' applies elsewhere.', '- '));
    }
    if (lost.length > 0) {
      const who = inRoute.find((o) => o[1] === lost[0])[2];
      lines.push(...wrap(`In the ${code(r)} route you do not ${v}`
        + ` ${codes(lost)}; ${code(who)} does. The route wins over the`
        + ' catalogue.', '- '));
    }
  }
  return lines;
}

// What this role makes or signs only in one route, and what it hands
// over there. A route's own producer or signer wins over the catalogue.
export function routeLines(id, routes, arts) {
  return [...oneKind(id, routes, arts, 'producers'),
    ...oneKind(id, routes, arts, 'signers')];
}

// Notes written for one role in org/role-notes.json. A note is a text,
// or a list of pieces joined by a space (so a JSON line stays short).
export function noteLines(id, notes) {
  const mine = notes?.[id] ?? [];
  if (mine.length === 0) return [];
  return ['', '### Notes for your role', '',
    ...mine.flatMap((t) => wrap([t].flat().join(' '), '- '))];
}

// A note for a role that is not in the org is a mistake, not a no-op.
export function checkNotes(notes, agents) {
  const known = new Set(agents.map((a) => a.id));
  for (const id of Object.keys(notes ?? {})) {
    if (!known.has(id)) {
      throw new Error(`org/role-notes.json: "${id}" is not an agent`);
    }
  }
}
