// Checks of `releasedBy` on the lifecycle rows: a document that is
// released has a way: a person's gesture, or being shown to the client.
export const RELEASED_BY = ['person', 'show'];

export function checkReleasedBy(lifecycle, arts, classes) {
  const producer = new Map(arts.map((a) => [a.id, a.producer]));
  const shown = new Set(classes.filter((c) => c.kind === 'shown-to-client')
    .map((c) => c.owner));
  const out = [];
  for (const [id, row] of Object.entries(lifecycle.artifacts ?? {})) {
    const at = `artifact ${id}`;
    if (row.release !== true) {
      if (row.releasedBy !== undefined) {
        out.push(`${at}: releasedBy on a document that is not released`);
      }
      continue;
    }
    if (!RELEASED_BY.includes(row.releasedBy)) {
      out.push(`${at}: releasedBy "${row.releasedBy}" is not person or show`);
    } else if (row.releasedBy === 'show') {
      if (row.clientApproval !== 'none') {
        out.push(`${at}: releasedBy show needs clientApproval none`);
      }
      const who = [producer.get(id), 'account-manager'];
      if (!who.some((a) => shown.has(a))) {
        out.push(`${at}: releasedBy show but no shown-to-client class for `
          + `${who[0]} or the account manager`);
      }
    }
  }
  return out;
}
