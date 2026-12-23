// Every way a journey test can be left out of a run, and whether it says
// why: PARKED with ledger ids that exist, or "skipped unless ...".
const SKIP = new RegExp([
  String.raw`\b(?:it|test|describe)(?:\.\w+(?:\([^()]*\))?)*`
    + String.raw`\.(?:skip|skipIf|runIf|todo|fixme)\b`,
  String.raw`\bx(?:it|describe|test)\(`,
  String.raw`\bctx\.skip\(`,
  String.raw`\bskip:\s*(?!false\b)`].join('|'), 'g');

export function skipFaults(text, ledger) {
  const faults = [];
  let parked = 0;
  for (const m of text.matchAll(SKIP)) {
    const near = text.slice(m.index, m.index + 400);
    if (/skipped unless/.test(near)) continue;
    const ids = /PARKED \(LEDGER ([0-9a-z, ]+)\)/.exec(near);
    if (!ids) { faults.push('a skip with no PARKED ledger ids'); continue; }
    parked += 1;
    for (const id of ids[1].split(',').map((x) => x.trim())) {
      if (!ledger.includes(`**${id}**`)) {
        faults.push(`PARKED cites ${id}, not in the ledger`);
      }
    }
  }
  return { faults, parked };
}
