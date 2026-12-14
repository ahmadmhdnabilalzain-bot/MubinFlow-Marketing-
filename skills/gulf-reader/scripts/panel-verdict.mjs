// Combines blind-reader verdicts into one panel result and an
// escalation rung (library/l10/panel-and-split-verdicts.md).
// Usage: node panel-verdict.mjs '<json>'
// json: {"risky": false, "readers": {"editor": "passed", ...}}
// Verdicts: passed | failed | unsure. Never returns "passed" when
// the line is risky (legal, religious, royal, national, health).
export const RUNGS = {
  1: 'send back to the writer with the findings',
  2: 'run the attested-usage check on the contested words',
  3: 'replace with the plainer Modern Standard line',
  4: 'leave the line out and tell the client',
};

export function panelVerdict({ risky = false, readers = {}, round = 1 }) {
  const v = Object.values(readers);
  const ok = ['passed', 'failed', 'unsure'];
  if (v.length < 3) throw new Error('a panel needs at least 3 readers');
  if (v.some((x) => !ok.includes(x))) throw new Error('bad verdict');
  const n = (k) => v.filter((x) => x === k).length;
  if (risky) return out('refused-risky', 4, 'risky wording is avoided');
  if (n('failed') === v.length) return out('failed', 1, 'all fail');
  if (n('passed') === v.length) return out('passed', 0, 'all pass');
  if (n('failed') > 0 && n('passed') > 0) {
    return out('unsure', round >= 3 ? 3 : 2, 'split: a pass and a fail');
  }
  if (n('failed') > 0) return out('failed', round >= 3 ? 4 : 1, 'a fail');
  return out('unsure', round >= 3 ? 3 : 2, 'unsure is not a pass');
}

function out(verdict, rung, why) {
  return { verdict, rung, action: RUNGS[rung] ?? 'release to the gate', why };
}

if (process.argv[1] && process.argv[1].endsWith('panel-verdict.mjs')) {
  const r = panelVerdict(JSON.parse(process.argv[2]));
  console.log(JSON.stringify(r, null, 1));
}
