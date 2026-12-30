// A record of a register (a ledger rule, a plan or matrix row) may lose
// a row of proof with a removed file, but never vanish or be left bare.
const PROOF = /\.test\.(mjs|tsx?)\b/;

function records(x, out = new Map()) {
  if (Array.isArray(x)) for (const v of x) records(v, out);
  else if (x && typeof x === 'object') {
    if (typeof x.id === 'string') {
      const n = out.get(x.id)?.proof ?? 0;
      out.set(x.id, { proof: n + (JSON.stringify(x).match(
        new RegExp(PROOF, 'g'))?.length ?? 0) });
    }
    for (const v of Object.values(x)) records(v, out);
  }
  return out;
}

// `drops` names the records that only held a removed file.
export function recordsLost(tree, edits, problems, drops = []) {
  for (const [f, text] of edits) {
    if (!/^org\/.*\.json$/.test(f)) continue;
    const after = records(JSON.parse(text));
    for (const [id, was] of records(JSON.parse(tree.read(f)))) {
      const now = after.get(id);
      if (!now) {
        if (!drops.includes(`${f} ${id}`)) {
          problems.push(`${f}: record ${id} would vanish`);
        }
      }
      else if (was.proof && !now.proof) {
        problems.push(`${f}: record ${id} would have no test left`);
      }
    }
  }
}
