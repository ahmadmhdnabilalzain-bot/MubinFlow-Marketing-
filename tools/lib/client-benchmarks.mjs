// The client's own examples (LEDGER 4pj, 5dv): the order keeps each one
// whole. They never lower the floor (LEDGER 4nt): nothing of the floor
// reads them.

/** What an order keeps of a signed intake's guardrail answers. */
export function intakeFields(signed) {
  return { benchmarks: benchmarkRecords(signed),
    assetsMissing: signed?.assetsMissing,
    // the visitor's actions, the only thing a button is made from
    ...(signed?.actions ? { actions: signed.actions } : {}) };
}

/** The examples of a signed intake as records: an id and all of it. */
export const benchmarkRecords = (signed) =>
  (signed?.benchmarks ?? []).map((b, i) => ({ id: `b${i + 1}`, ...b }));
