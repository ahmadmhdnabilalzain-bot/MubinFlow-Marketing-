// The two small parts of "Your role" that come from the org data apart
// from the catalogue: a route's own producers and the role notes.
import { wrap } from './build-wrap.mjs';

const code = (id) => `\`${id}\``;
const codes = (ids) => ids.map(code).join(', ');

// The producers a route changes (`roles.producers` of a route), as
// [route, artifact, producer] rows.
function overrides(routes) {
  return (routes ?? []).flatMap((r) => Object.entries(
    r.roles?.producers ?? {}).map(([art, who]) => [r.id, art, who]));
}

// What this role makes only in one route, and what it hands over there.
export function routeLines(id, routes, arts) {
  const lines = [];
  for (const r of new Set(overrides(routes).map((o) => o[0]))) {
    const rows = overrides(routes).filter((o) => o[0] === r);
    const mine = rows.filter((o) => o[2] === id).map((o) => o[1]);
    const lost = rows.filter((o) => o[2] !== id && arts.some(
      (a) => a.id === o[1] && a.producer === id)).map((o) => o[1]);
    if (mine.length > 0) {
      lines.push(...wrap(`In the ${code(r)} route you also make:`
        + ` ${codes(mine)}; elsewhere the catalogue's producer makes`
        + ' them.', '- '));
    }
    if (lost.length > 0) {
      const who = rows.find((o) => o[1] === lost[0])[2];
      lines.push(...wrap(`In the ${code(r)} route you do not make`
        + ` ${codes(lost)}; ${code(who)} does.`, '- '));
    }
  }
  return lines;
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
