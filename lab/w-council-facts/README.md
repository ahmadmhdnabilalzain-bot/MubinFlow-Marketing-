# w-council-facts (mistake am-11)

The live council of order mubinflow-ae-site was refused three times for
fixed facts or shape limits a drafter got wrong (run 3: a suite name over
60 characters, a suite list under 2 items, a brand colour left out).

Fixes
- `council-facts.ts`: after a draft parses as JSON and before its shape is
  read, code sets `logo` to the kept primary file when it is missing or not
  a kept file, merges every kept brand colour into `palette` (the kept ones
  win past 8 colours), trims `cites` to the schema's maximum (ids only) and,
  when the order records the products (`family`), sets `suite.live` and
  `suite.coming` from that record. The model writes only `suite.how` then.
- `council-limits.ts`: the draft question's "Hard limits" line is generated
  from the concept schema (counts and per-item characters), not typed.
- The gate (`marketingConceptBrandProblems`) stays as a backstop.

What the order holds for the suite: the signed client brief (its
`heroStock` and product lines) records one live product (MubinFlow for
Insurance Brokers), one not live yet (MubinFlow Marketing) and "six sector
products (coming soon)": a count, no names. The schema asked for 2 or more
live products, which forced every drafter to show Marketing as live.
Now `suite` has `next` (not live yet), `live` needs 1, and the pair must
show at least 2 products. `tools/lib/visual-flow-council.mjs`
(`suiteRecordOf`) puts the record in the council input; code sets
`suite.live`, `next`, `coming` (empty) and `comingCount` (6) on every
concept; the model writes only `suite.how`.

The failure budget: a seat's first repair in a phase no longer spends the
run's budget of 2 (`council-round.ts`); a second repair in a phase, a
retry and a failed ask still do. `council-worst.ts` holds one more ask
per seat per phase for it.

`draft-proof.mjs` is the live proof: the round-2 draft ask of all three
seats, with the real prompt, on a copy of the order (round 1 answers read
from the filed run, as its question is unchanged). `output.txt` has the
tries; the last is the final code. Cost: tries 1-3 USD 3.23, try 4
USD 1.06.
