# Switching between normal, tightened and reduced inspection

Read when a maker, a template or a client delivers lot after lot and
someone asks "how hard do we sample this one", "can we sample less",
or "when do we go back to checking everything". It adds the rules over
time to [acceptance sampling](
../library/review-method/acceptance-sampling.md), which gives the plan
(n, c) for one lot. Verified: 2026-12-14. Source: MIL-STD-105E [S36000][S37700];
ISO 2859-1, the paid international text of the same scheme, was not
read, so say "the published scheme", never "ISO 2859-1 level II".

## The rules (clauses 4.6 to 4.8, 4.10.1.4) [S36000]

Start on normal inspection. Keep each class apart: switching is
applied to critical, major and minor independently, so a maker can be
tightened on one class and normal on another.

- **Normal to tightened:** 2 of 2, 3, 4 or 5 consecutive lots
  rejected on original inspection. A re-presented lot is ignored.
- **Tightened to normal:** 5 consecutive lots accepted on original
  inspection.
- **Normal to reduced:** all four hold. (a) The last 10 lots were on
  normal and all accepted on original inspection. (b) The total
  faulty found in those 10 samples is at or below the limit number
  below. (c) Production is steady. (d) Reduced inspection is wanted.
- **Reduced to normal:** any one: a lot is rejected; a lot ends
  undecided (next paragraph); production is irregular or late; some
  other reason to go back.
- **Stop:** the count of lots not accepted on tightened reaches 5
  (clause 4.8). Inspect no
  more lots until the maker has taken corrective action; then resume
  on tightened.

Reduced inspection may end without an accept or reject. That lot is
accepted, and normal inspection starts with the next lot [S36000].
Under double or multiple sampling, count every sample drawn toward
the limit number, not only the first [S36000].

## Reduced inspection: the limit table (Table VIII) [S37700]

The condition (b) test: add the faulty items found in the samples of
the last 10 lots. The limit depends on the total sample units in those
10 lots (the row) and the AQL (the place in the series). A dot means
the total is too few for that AQL: use more than 10 lots, the most
recent in an unbroken run, all on normal and none rejected [S36000].

Each row is a series of limits that starts at one AQL and rises with
each AQL in the list; every AQL before the start is a dot. AQL order
(per cent): 0.010, 0.015, 0.025, 0.040, 0.065, 0.10, 0.15, 0.25, 0.40,
0.65, 1.0, 1.5, 2.5, 4.0, 6.5, 10, 15, 25, 40, 65, 100, 150, 250, 400,
650, 1000. An AQL after the series ends is blank in the scan and
no meaning for the blank was read: stay on normal at such an AQL.

| Sample units, last 10 lots | Starts at AQL | Limits in order |
|---|---|---|
| 20 to 29 | 10 | 0 0 2 4 8 14 22 40 68 115 181 |
| 30 to 49 | 6.5 | 0 0 1 3 7 13 22 36 63 105 178 277 |
| 50 to 79 | 4.0 | 0 0 2 3 7 14 25 40 63 110 181 301 |
| 80 to 129 | 2.5 | 0 0 2 4 7 14 24 42 68 105 181 297 |
| 130 to 199 | 1.5 | 0 0 2 4 7 13 25 42 72 115 177 301 490 |
| 200 to 319 | 1.0 | 0 0 2 4 8 14 22 40 68 115 181 277 471 |
| 320 to 499 | 0.65 | 0 0 1 4 8 14 24 39 68 113 189 |
| 500 to 799 | 0.40 | 0 0 2 3 7 14 25 40 63 110 181 |
| 800 to 1,249 | 0.25 | 0 0 2 4 7 14 24 42 68 105 181 |
| 1,250 to 1,999 | 0.15 | 0 0 2 4 7 13 24 40 69 110 169 |
| 2,000 to 3,149 | 0.10 | 0 0 2 4 8 14 22 40 68 115 181 |
| 3,150 to 4,999 | 0.065 | 0 0 1 4 8 14 24 38 67 111 186 |
| 5,000 to 7,999 | 0.040 | 0 0 2 3 7 14 25 40 63 110 181 |
| 8,000 to 12,499 | 0.025 | 0 0 2 4 7 14 24 42 68 105 181 |
| 12,500 to 19,999 | 0.015 | 0 0 2 4 7 13 24 40 69 110 169 |
| 20,000 to 31,499 | 0.010 | 0 0 2 4 8 14 22 40 68 115 181 |
| 31,500 and over | 0.010 | 0 1 4 8 14 24 38 67 111 186 |

Reading: the row is the total sample units of the last 10 lots, found
by adding the sample sizes. The row for 80 to 129 starts at AQL 2.5:
at AQL 1.0 that total is a dot, so reduced inspection waits for more
lots. The series for rows 10 and 100 times larger repeat with the AQL
10 or 100 times smaller (row 500 to 799 at AQL 0.40 equals row 5,000
to 7,999 at 0.040); that is how the table was checked.
Care: the scan is blurred. Limits of two digits were read twice and
agree between repeating rows, except two pairs: 36 for 30 to 49 at
AQL 150 and 39 for 320 to 499 at AQL 15 may be 34 and 38. Neither is in
the AQLs an agency uses (0.65 to 6.5). Write "limit read from the 1989
scan" in a record that uses a limit above 30 [S37700].

## Worked cases: each path that ends in a rejected lot

Setting: weekly lots of 500 product stills, level II (letter H), AQL
1.0 on the major class. Normal plan H 1/2: n 50, accept 0 or 1, reject
2. Tightened plan at 1.0: J 1/2 (letter J, n 80). Reduced plan at 1.0 is
H 0/2: n 20, accept 0, reject 2, and a count of 1 is the gap. Tables:
[inspection tables](inspection-tables.md) [S37700].

1. **Normal to tightened (2 rejected in 5).** Lot 1 has 3 faulty in
   50: rejected. Lot 2 has 1: accepted. Lot 3 has 2: rejected. Two of
   the last three are rejected on original inspection: tightened from
   lot 4. Lot 4 is drawn under J 1/2, n 80. A re-presented lot 1
   counts for nothing here.
2. **Tightened to stop.** Lots 4 to 8 on tightened all end with 2 or
   more faulty in 80: five lots not accepted in a run. Stop: no lot of
   this maker is inspected until corrective action is shown. Lot 9 is
   inspected only after that, on tightened. The standard counts lots
   not accepted on tightened, so one accepted lot among them does not
   undo the count [S36000].
3. **Tightened back to normal.** After lot 3's switch, lots 4 to 8 are
   accepted (at most 1 faulty in 80 each): five in a row, so normal
   from lot 9.
4. **Reduced to normal, a rejected lot.** After ten normal lots, all
   accepted, with 500 sample units and 0 faulty (limit for the 500 to
   799 row at 1.0 is 2; found 0 is within it), reduced starts: H 0/2,
   n 20. A lot shows 2 faulty in 20: rejected, normal at once on
   the next lot; the rejected lot is dealt with as in
   [sample in bulk](../playbooks/sample-in-bulk.md).
5. **Reduced to normal, a lot in the gap.** The same plan; a lot has 1
   faulty in 20: Ac is exceeded, Re not reached. The lot is accepted
   and normal starts with the next lot [S36000].

The class decides: the major class sits on tightened while the minor
class sits on normal. Critical has no plan: every asset is checked.

## Traps

- Switching on re-presented lots: only original inspection counts.
- One switch for all classes.
- Moving to reduced because the deadline is near: (d) means wanted,
  (a) to (c) must hold first.
- Treating a reduced-plan accept as proof the lot is clean.
