// Checks of `waivedBy` on the lifecycle rows: a document whose client
// approval an agent's standing release may waive (`unless-standing`) says
// which releases. Each must be a standing release that a class of the
// document's producer or of its sign-off agent names.
export function checkWaivedBy(lifecycle, arts, standing, classes) {
  const who = new Map(arts.map((a) => [a.id,
    [a.producer, a.signOff].filter(Boolean)]));
  const known = new Set(standing.map((s) => s.id));
  const out = [];
  for (const [id, row] of Object.entries(lifecycle.artifacts ?? {})) {
    const at = `artifact ${id}`;
    const waived = row.waivedBy;
    if (row.clientApproval !== 'unless-standing') {
      if (waived !== undefined) {
        out.push(`${at}: waivedBy on a row that is not unless-standing`);
      }
      continue;
    }
    if (!Array.isArray(waived) || waived.length === 0) {
      out.push(`${at}: unless-standing needs waivedBy`);
      continue;
    }
    const agents = who.get(id) ?? [];
    waived.forEach((rid, i) => {
      if (waived.indexOf(rid) !== i) {
        out.push(`${at}: waivedBy "${rid}" is listed twice`);
      } else if (!known.has(rid)) {
        out.push(`${at}: waivedBy "${rid}" is not in standing.json`);
      } else if (!classes.some((c) => c.standing === rid
        && agents.includes(c.owner))) {
        out.push(`${at}: waivedBy "${rid}" is named by no class of `
          + `${agents.join(' or ')}`);
      }
    });
  }
  return out;
}
