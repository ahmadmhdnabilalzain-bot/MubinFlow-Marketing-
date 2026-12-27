// A talk whose work was replaced: kept on file, closed as replaced and
// never as passed, so nothing more is asked or bought on it.

/** `t` closed as replaced by `by`, at `at`. */
export const superseded = (t, by, at = new Date().toISOString()) => ({ ...t,
  // a ruled "no" still owed: no release passes it on the same work
  ...(t.ruler !== undefined && t.stands === false && !t.acted
    ? { owedNo: true } : {}),
  state: 'confirmed', stands: false, stopped: at, replacedBy: by, asks: {},
  unclear: false, turns: [...t.turns, { by: t.to, kind: 'event',
    text: `Replaced by ${by}.`, at, released: true }] });
