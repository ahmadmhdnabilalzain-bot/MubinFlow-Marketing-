// LEDGER 4na, 4nb, 4nc: every seat that reasons, judges or decides is
// a Claude model, for good; Haiku sits only on a plainly mechanical
// step. The checks of tools/claude-only.test.mjs, as pure functions.

export const HAIKU = /haiku/i;
/** Words of work that is not mechanical: a seat so named reasons,
 * judges, writes copy the public sees, or decides (4nc). */
const NOT_MECHANICAL = new RegExp(['judg', 'review', 'check', 'council',
  'floor', 'writ', 'copy', 'decid', 'approv', 'gate', 'critiq',
  'concept', 'creative', 'strateg', 'plan', 'direct', 'sign', 'assess',
  'arabic', 'brief', 'client', 'compar', 'rank', 'score'].join('|'), 'i');

/** Every seat of org/runtime.json: its `models` (one a role) and its
 * `seats` (named steps). */
export function allSeats(runtime) {
  return { ...(runtime?.models ?? {}), ...(runtime?.seats ?? {}) };
}

/** The problems with the models of org/runtime.json. */
export function runtimeProblems(runtime) {
  const out = [];
  const mech = runtime?.mechanicalSeats ?? [];
  if (!Array.isArray(mech)) out.push('mechanicalSeats is not a list');
  const roles = new Set(Object.keys(runtime?.models ?? {}));
  for (const [seat, model] of Object.entries(allSeats(runtime))) {
    if (!/^claude-/.test(model)) {
      out.push(`${seat} is ${model}: every seat is Claude (4na, 4nb)`);
    }
    if (/claude-(sonnet|opus)-5-5/.test(model)) {
      out.push(`${seat} is ${model}: 5.5 takes no new run (4yr)`);
    }
    if (HAIKU.test(model) && !mech.includes(seat)) {
      out.push(`${seat} is ${model}: Haiku sits only on a mechanical `
        + 'seat named in mechanicalSeats (4nc)');
    }
  }
  for (const seat of Array.isArray(mech) ? mech : []) {
    if (roles.has(seat)) {
      out.push(`${seat} is an agent role, which reasons: it cannot be `
        + 'a mechanical seat (4nc)');
    }
    if (NOT_MECHANICAL.test(seat)) {
      out.push(`${seat} is named for work that reasons, judges, writes `
        + 'or decides: it is not mechanical (4nc)');
    }
    if (!HAIKU.test(allSeats(runtime)[seat] ?? '')) {
      out.push(`${seat} is listed as mechanical but has no Haiku seat`);
    }
  }
  return out;
}
