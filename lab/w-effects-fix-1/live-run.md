# w-effects-fix-1: film and orb rebuilt and judged (2026-12-17/18)

Live run (LEDGER 4kg): the real tools, today. Per round:

1. `node --import tsx` build of the demo page and still of the
   effect (a scratch script that does what `tools/effects-demos.mjs`
   does for one effect, so no other effect's files change);
2. `node --import tsx tools/effects-beat.mjs --effect <e> --round n`:
   rival frames shot live, ours shot from `<e>.measure.html`, judged
   blind by the creative director's seat (Claude Opus, metered).

A pair wins only when ours is at least the rival on every point
and at least rival + 1 on aesthetics and originality (org/floor-margin.json).

| effect | rival | round | design | outcome | colour | layout | imagery | motion | orig ours/rival | falls | USD |
|---|---|---|---|---|---|---|---|---|---|---|---|
| film | horizonx | 7 | lens-swelled strip, edge numbers, scrubber (first build) | win | 8 | 8 | 8 | 8 | 8/6 | none | 0.227 |
| film | horizonx | 8 | lens strip, quieter ground, faster strip | lose | 7 | 7 | 7 | 2 | 7/5 | motion 2<6, aesthetics 5.75<7.5 | 0.239 |
| film | horizonx | 9 | lens strip that hops and rests on the hero frame (kept) | win | 7 | 7 | 7 | 7 | 8/5 | none | 0.226 |
| film | horizonx | 10 | curved drum, flat frames, hero frame (trial) | lose | 7 | 6 | 7 | 6 | 6/6 | aesthetics 6.5<7, originality 6<7 | 0.235 |
| film | horizonx | 11 | curved drum, smaller frames (trial) | lose | 6 | 6 | 6 | 6 | 7/5 | colour 6<7, layout 6<7, imagery 6<7, aesthetics 6<7.75 | 0.227 |
| film | horizonx | 12 | the round-9 lens strip again, judged once more so the record matches the code | win | 8 | 7 | 8 | 8 | 8/6 | none | 0.228 |
| film | unicorn-studio | 7 | lens-swelled strip, edge numbers, scrubber (first build) | lose | 7 | 6 | 8 | 8 | 8/6 | layout 6<8, aesthetics 7.25<7.75 | 0.261 |
| film | unicorn-studio | 8 | lens strip, quieter ground, faster strip | lose | 6 | 6 | 7 | 8 | 7/6 | colour 6<7, layout 6<7, aesthetics 6.75<7.25 | 0.261 |
| film | unicorn-studio | 9 | lens strip that hops and rests on the hero frame (kept) | lose | 7 | 6 | 7 | 7 | 7/6 | layout 6<8, aesthetics 6.75<7.25 | 0.258 |
| film | unicorn-studio | 10 | curved drum, flat frames, hero frame (trial) | lose | 7 | 6 | 7 | 7 | 6/6 | layout 6<7, aesthetics 6.75<7.25, originality 6<7 | 0.261 |
| film | unicorn-studio | 11 | curved drum, smaller frames (trial) | lose | 6 | 6 | 6 | 7 | 6/6 | colour 6<7, layout 6<7, imagery 6<7, aesthetics 6.25<7, originality 6<7 | 0.262 |
| film | unicorn-studio | 12 | the round-9 lens strip again, judged once more so the record matches the code | lose | 6 | 6 | 7 | 7 | 7/6 | colour 6<7, layout 6<7, aesthetics 6.5<7.25 | 0.258 |
| orb | horizonx | 7 | plasma globe, thin orbit rings, dial, timecode (first build) | lose | 7 | 8 | 6 | 7 | 7/4 | imagery 6<7, aesthetics 7<7.5 | 2.422 |
| orb | horizonx | 8 | tube rings, spectrum ticks, micro filaments | lose | 7 | 7 | 6 | 7 | 6/4 | imagery 6<7 | 0.179 |
| orb | horizonx | 9 | eclipse over water (trial) | lose | 7 | 7 | 5 | 6 | 6/4 | imagery 5<7, aesthetics 6.25<7.25 | 0.211 |
| orb | horizonx | 10 | eclipse over water, finer rays (trial) | lose | 7 | 7 | 6 | 5 | 7/4 | imagery 6<7, motion 5<6, aesthetics 6.25<7 | 0.210 |
| orb | horizonx | 11 | globe with crisp filaments, tube rings, spectrum dial, timecode (kept) | lose | 7 | 7 | 6 | 7 | 6/4 | imagery 6<7 | 0.210 |
| orb | unicorn-studio | 7 | plasma globe, thin orbit rings, dial, timecode (first build) | lose | 7 | 7 | 7 | 7 | 6/6 | originality 6<7 | 0.208 |
| orb | unicorn-studio | 8 | tube rings, spectrum ticks, micro filaments | lose | 6 | 6 | 6 | 7 | 4/7 | colour 6<7, layout 6<7, aesthetics 6.25<7.25, originality 4<8 | 0.176 |
| orb | unicorn-studio | 9 | eclipse over water (trial) | lose | 7 | 7 | 5 | 5 | 4/6 | imagery 5<6, aesthetics 6<6.5, originality 4<7 | 0.211 |
| orb | unicorn-studio | 10 | eclipse over water, finer rays (trial) | lose | 7 | 6 | 6 | 5 | 5/6 | layout 6<7, aesthetics 6<6.75, originality 5<7 | 0.208 |
| orb | unicorn-studio | 11 | globe with crisp filaments, tube rings, spectrum dial, timecode (kept) | lose | 7 | 7 | 7 | 7 | 5/6 | layout 7<8, originality 5<7 | 0.210 |

Spend on the beat check this unit: USD 7.19 over 22 pair judgements (round 7 of orb against HorizonX billed 2.42 for one call; the usage line is in `lab/w-effects-beat/jobs/internal/INT-effects-beat/usage.jsonl`). No other paid model was used.

## Final state

| pair | verdict | note |
|---|---|---|
| film vs HorizonX home gallery | win (round 12: 7.75, originality 8 against 6) | also won in rounds 7 and 9 |
| film vs Unicorn Studio hero scenes | gap (round 12: colour 6<7, layout 6<7) | originality, motion and imagery hold; gap row updated |
| orb vs HorizonX plasma orb | gap (round 11: imagery 6<7 only) | a new gap row: the old blue orb won in round 5 |
| orb vs Unicorn Studio scene star | gap (round 11: layout 7<8, originality 5<7) | gap row updated |

Notes on method and noise: the judge's scores move by one or two points between runs of the same design (film round 8 scored motion 2 on a strip that moved; the orb's originality ran 4 to 7 on one look). Round 12 of film is the round-9 design judged again, because rounds 10 and 11 were trials of a different design that lost; the code shipped is the round-9 design and round 12 is its latest verdict. Five rounds were used on every pair (7 to 11) and film had one more for that reason.

## Pictures

Ours-only: `ours-*.png` here and in the final round folders of
`lab/w-effects-beat/pairs/` (film round 12, orb round 11); earlier
rounds keep only the judge's `answers.txt`. Side-by-side sheets
(ours three stills above, the rival's three below) hold rival frames:
they are git-ignored, listed by hash in `side-by-side.sha256`, and
pushed to the private references repository (pulled back and
hash-checked). The 66 rival frames of rounds 7 to 12 are in
`rivals.sha256`, pushed the same way.

