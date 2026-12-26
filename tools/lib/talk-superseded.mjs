// A talk whose work was replaced: kept on file, closed as replaced and
// never as passed, so nothing more is asked or bought on it.

/** `t` closed as replaced by `by`, at `at`. What was never lifted stays
 * so: nothing is asked about it again. */
export function superseded(t, by, at = new Date().toISOString()) {
  const { lifted, liftWaits, lifting, ...was } = t;
  return { ...was, state: 'confirmed', stands: false, stopped: at,
    replacedBy: by, asks: {}, unclear: false, turns: [...t.turns,
      { by: t.to, kind: 'event', text: `Replaced by ${by}.`, at,
        released: true }] };
}
