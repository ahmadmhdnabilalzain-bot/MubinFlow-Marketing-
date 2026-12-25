// A lead's note on the concept step: `order.conceptNotes`, each { by,
// ledger, text, screenIds? }. It is direction signed by the lead; it is
// never filed as the owner's pick or words.
const list = (v) => (Array.isArray(v) ? v : []);

/** The notes as rules of the concept task; '' when there are none. */
export const noteRules = (order) => list(order?.conceptNotes)
  .map((n) => `The ${n.by}'s direction (LEDGER ${n.ledger.join(', ')}), `
    + `apply it: ${n.text}\n`).join('');

/** The screens the latest note names, if any names some. */
export const notedScreens = (order) => list(order?.conceptNotes)
  .findLast((n) => n.screenIds?.length)?.screenIds;
