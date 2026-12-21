// Applied rules (W-PLAN-TRACE, owner rule 4vc): the writer says, per
// shot and per script beat, which of the sections its own step read it
// applied and how, in one line. Code refuses an id the step did not
// retrieve, and a shot or a beat that names none. The reviewer is given
// the same claims to check against the piece. Free: no call, no file.

export const MAX_HOW = 200;
const str = (x) => typeof x === 'string' && x.trim() !== '';

/** The claim list of one place, checked against the ids the step read. */
function listFaults(list, at, ids) {
  if (!Array.isArray(list) || list.length === 0) return [`${at}: names no `
    + 'applied section; `applied` is [{ id, how }] with an id from the '
    + 'sections you were given'];
  return list.flatMap((c, i) => {
    const n = `${at}: applied[${i}]`;
    if (!c || typeof c !== 'object') return [`${n} is { id, how }`];
    const out = [];
    if (!str(c.id) || !ids.has(c.id)) out.push(`${n}: "${c.id}" is not a `
      + 'section this step retrieved');
    if (!str(c.how) || c.how.length > MAX_HOW) out.push(`${n}: how is `
      + `one line of 1 to ${MAX_HOW} characters`);
    return out;
  });
}

const beatIds = (film) => Array.isArray(film.beats) ? film.beats : [];
/** The writer's own units of the plan: its shots, or the beats of its
 * `script` (a string beat holds no claim, so it is a fault). */
const unitsOf = (film) => Array.isArray(film.shots) ? film.shots
  : Array.isArray(film.script) ? film.script : [];

/** A picture, a carousel or a motion piece names what it applied once,
 * for the piece (its picture and its layout). */
function pieceFaults(w, ids) {
  if (!w || (ids.size === 0 && w.applied === undefined)) return [];
  return listFaults(w.applied, `the ${w.kind ?? 'piece'}`, ids);
}

/** The reasons the applied claims of a written piece cannot stand; []
 * when they can or when the piece has no generated film. `retrieved`
 * is the step record's own list ([{ id, sha }]); a piece whose step
 * read nothing holds no claims, and any claim it makes is refused. */
export function appliedFaults(w) {
  const film = w?.film;
  const ids = new Set((w?.retrieved ?? []).map((r) => r.id));
  if (!film || typeof film !== 'object' || unitsOf(film).length === 0) {
    return pieceFaults(w, ids);
  }
  const claimed = unitsOf(film).some((s) => s?.applied !== undefined)
    || beatIds(film).some((b) => b?.applied !== undefined);
  if (ids.size === 0 && !claimed) return [];
  const shots = unitsOf(film).flatMap((s, i) => listFaults(s?.applied,
    `shot ${i + 1}`, ids));
  const beats = beatIds(film).flatMap((b, i) => listFaults(b?.applied,
    `beat ${b?.beat ?? i + 1}`, ids));
  return [...shots, ...beats];
}

/** Every claim as { at, id, how }, shots first, then beats. */
export function claimsOf(w) {
  const film = w?.film ?? {};
  if (unitsOf(film).length === 0) return (w?.applied ?? []).map((c) => ({
    at: `the ${w.kind ?? 'piece'}`, id: c.id, how: c.how }));
  const shot = unitsOf(film).flatMap((s, i) => (s?.applied ?? [])
    .map((c) => ({ at: `shot s${i + 1}`, id: c.id, how: c.how })));
  const beat = beatIds(film).flatMap((b) => (b?.applied ?? [])
    .map((c) => ({ at: `beat ${b.beat}`, id: c.id, how: c.how })));
  return [...shot, ...beat];
}

/** The claims in words, for the record and for the reviewer, who is
 * told to check each one against the piece and the section it names. */
export function claimsText(w) {
  const rows = claimsOf(w);
  if (rows.length === 0) return '';
  return 'The writer says it applied these sections of the knowledge '
    + 'you were given (the same sections it read). Check each claim: the '
    + 'piece must show the rule where it says it did. A claim the piece '
    + 'does not show is a reason to return it.\n' + rows.map((r) => `- ${
      r.at} applied ${r.id}: ${r.how}`).join('\n');
}
