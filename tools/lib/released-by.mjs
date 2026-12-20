// Checks of `releasedBy` on the lifecycle rows: a document that is
// released has a way (LEDGER 4qp): the client's own release, a named
// agent seat's, or being shown to the client. Never a person of ours.
export const RELEASED_BY = ['client', 'agent', 'show'];
export const REFUSED_BY = ['person', 'operator', 'owner', 'lead'];

function agentProblems(at, id, row, arts) {
  const out = [];
  if (row.clientApproval !== 'none') {
    out.push(`${at}: releasedBy agent needs clientApproval none`);
  }
  if (typeof row.releaseSeat !== 'string' || row.releaseSeat === '') {
    out.push(`${at}: releasedBy agent needs a releaseSeat`);
    return out;
  }
  const art = arts.find((a) => a.id === id);
  if (typeof art?.signOff === 'string' && art.signOff !== row.releaseSeat) {
    out.push(`${at}: releaseSeat ${row.releaseSeat} is not the sign-off `
      + `seat ${art.signOff}`);
  }
  return out;
}

export function checkReleasedBy(lifecycle, arts, classes) {
  const producer = new Map(arts.map((a) => [a.id, a.producer]));
  const shown = new Set(classes.filter((c) => c.kind === 'shown-to-client')
    .map((c) => c.owner));
  const out = [];
  for (const [id, row] of Object.entries(lifecycle.artifacts ?? {})) {
    const at = `artifact ${id}`;
    if (row.release !== true) {
      if (row.releasedBy !== undefined || row.releaseSeat !== undefined) {
        out.push(`${at}: releasedBy on a document that is not released`);
      }
      continue;
    }
    if (row.releaseSeat !== undefined && row.releasedBy !== 'agent') {
      out.push(`${at}: releaseSeat only goes with releasedBy agent`);
    }
    if (REFUSED_BY.includes(row.releasedBy)) {
      out.push(`${at}: releasedBy "${row.releasedBy}" waits on a person of `
        + 'ours (4qp); use client or agent');
    } else if (!RELEASED_BY.includes(row.releasedBy)) {
      out.push(`${at}: releasedBy "${row.releasedBy}" is not client, agent `
        + 'or show');
    } else if (row.releasedBy === 'client') {
      if (row.clientApproval === 'none') {
        out.push(`${at}: releasedBy client needs a client approval`);
      }
    } else if (row.releasedBy === 'agent') {
      out.push(...agentProblems(at, id, row, arts));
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
