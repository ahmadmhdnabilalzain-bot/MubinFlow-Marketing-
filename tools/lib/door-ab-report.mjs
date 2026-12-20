// The anonymised report of the door A/B (docs/verification/
// w-door-ab.txt): per brief the service, the winner, the rule faults,
// the prefix tokens, the cache and the cost and seconds of each arm,
// then the totals. It names a business only as site A to D and quotes
// none of its text (LEDGER 4vh).
const f2 = (n) => (Math.round(n * 100) / 100).toFixed(2);
const sum = (xs) => xs.reduce((a, b) => a + b, 0);
const mean = (xs) => xs.length ? sum(xs) / xs.length : 0;
const tokens = (m) => m.input + m.cacheRead + m.cacheWrite;

/** One brief's two lines. */
function lines(r) {
  const arm = (k) => {
    const a = r[k]; const m = a.meter;
    return `  arm ${k}: gate faults ${a.faults.length}, judge-seen faults `
      + `${r.verdict.faults[k].length}, prefix tokens ${tokens(m)} `
      + `(door text ${r.prefixChars[k]} chars), cache read ${m.cacheRead} `
      + `write ${m.cacheWrite}, USD ${f2(a.costUsd)}, ${a.seconds} s`;
  };
  return [`${r.id} site ${r.site} ${r.service} (${r.role}) winner `
    + `${r.verdict.winner}`, arm("A"), arm("B")];
}

/** The totals over all briefs. */
export function totalsOf(rs) {
  const arm = (k) => ({
    gate: sum(rs.map((r) => r[k].faults.length)),
    judge: sum(rs.map((r) => r.verdict.faults[k].length)),
    tokens: mean(rs.map((r) => tokens(r[k].meter))),
    cost: mean(rs.map((r) => r[k].costUsd)),
    seconds: mean(rs.map((r) => r[k].seconds)) });
  const bWins = rs.filter((r) => r.verdict.winner === "B").length;
  return { briefs: rs.length, bWins, bRate: rs.length ? bWins / rs.length
    : 0, A: arm("A"), B: arm("B"),
  judgeUsd: sum(rs.map((r) => r.judge.costUsd)),
  totalUsd: sum(rs.map((r) => r.A.costUsd + r.B.costUsd + r.judge.costUsd)) };
}

const NOTES = ["Prefix tokens are what the call read in all (input, cache "
  + "read, cache write), the command's own overhead included.",
"Cost is confounded by the cache: arm A's second brief of a service read "
  + "its warm prefix; arm B's prefix holds the role's own pack, so a "
  + "different role of the same service starts cold.",
"Arm B's usage lines carry today's door record: the gateway opens "
  + "today's door for its record and gates; arm B's own text is what was "
  + "sent, and its size is measured here.",
"Gate faults are checkOutput's; judge-seen faults are the blind judge's "
  + "own list, unchecked."];

export function reportOf(list, split = false) {
  const rs = [...list].sort((a, b) => a.id.localeCompare(b.id));
  const t = totalsOf(rs);
  const arm = (k) => `arm ${k}: gate faults ${t[k].gate}, judge-seen `
    + `faults ${t[k].judge}, mean prefix tokens ${Math.round(t[k].tokens)}`
    + `, mean cost USD ${f2(t[k].cost)}, mean ${f2(t[k].seconds)} s`;
  const title = split ? "Door split A/B (LEDGER 4vn): today's door (A) "
    + "against the same door with only the service's own owner-rule "
    + "cards (B), same Sonnet maker, blind Opus judge, seat calls only."
    : "Door A/B (LEDGER 4vh): today's door (A) against the lean "
    + "door (B), same Sonnet maker, blind Opus judge, seat calls only.";
  return `${[title,
  "Businesses are a site letter only; no brief text is quoted.", "",
  ...rs.flatMap((r) => [...lines(r), ""]), "TOTALS",
  `briefs ${t.briefs}, B wins ${t.bWins} (${f2(t.bRate * 100)} %)`,
  arm("A"), arm("B"),
  `judge calls USD ${f2(t.judgeUsd)}; all calls USD ${f2(t.totalUsd)}`,
  "", "NOTES", ...NOTES].join("\n")}\n`;
}
