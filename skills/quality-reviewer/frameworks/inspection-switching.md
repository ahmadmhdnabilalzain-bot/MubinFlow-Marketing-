# Switching between normal, tightened and reduced inspection

Read when a maker, a template or a client delivers lot after lot and
someone asks "how hard do we sample this one", "can we sample less",
or "when do we go back to checking everything". It adds the rules over
time to [acceptance sampling](
../library/review-method/acceptance-sampling.md), which gives the plan
(n, c) for one lot. Verified: 2026-12-14. Source: MIL-STD-105E [S36000];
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
- **Stop:** 5 lots not accepted in a run on tightened. Inspect no
  more lots until the maker has taken corrective action; then resume
  on tightened.

Reduced inspection may end without an accept or reject. That lot is
accepted, and normal inspection starts with the next lot [S36000].
Under double or multiple sampling, count every sample drawn toward
the limit number, not only the first [S36000].

## Reduced inspection: the limit table (Table VIII)

The condition (b) test: add the faulty items found in the samples of
the last 10 lots. The limit depends on the total sample units in
those 10 lots (rows) and the AQL (columns). A dot means the total is
too few for that AQL: use more than 10 lots, the most recent in an
unbroken run, all on normal and none rejected [S36000].

Cells read from the scan (the scan blurs digits; no other cell is
copied, and the paid standard or a clean copy is needed for them):

| Sample units, last 10 lots | AQL | Limit |
|---|---|---|
| 30 to 79 | 6.5 | 0 |
| 50 to 79 | 4.0 | 0 |
| 80 to 199 | 2.5 | 0 |
| 130 to 319 | 1.5 | 0 |
| 200 to 319 | 1.0 | 0 |
| 320 to 499 | 0.65 | 0 |
| 500 to 1,249 | 0.40 | 0 |
| 800 to 1,249 | 0.25 | 0 |

Dots (too few units, so no reduced inspection yet): AQL 6.5 under
30 units; 4.0 under 50; 2.5 under 80; 1.5 under 130; 1.0 under 200;
0.65 under 320; 0.40 under 500; 0.25 under 800 [S36000].

Reading: at small samples the limit is zero. A maker with one
faulty item in ten lots stays on normal. Not read: every non-zero
cell; write `limit not read` and keep the maker on normal until the
owner supplies the table.

## Worked lot decision

Weekly lots of product stills, AQL 4.0 on the minor class, 6 units
sampled per lot. Ten lots on normal, all accepted, 60 sample units
in all, none faulty. Row 50 to 79 at AQL 4.0 has limit 0; found 0, so
condition (b) holds. Steady and wanted: move to reduced for the
minor class only. Critical stays on a full pass of every asset
([sample in bulk](../playbooks/sample-in-bulk.md)).
Week 14: a lot is rejected. Back to normal at once. Week 15: a
second lot is rejected (2 of 2): tightened for that class. Five
accepted lots in a row return it to normal. Five lots not accepted in
a run on tightened stop the maker's work until the cause is fixed
([defect root cause](
../library/review-method/defect-root-cause.md)).

## Traps

- Switching on re-presented lots: only original inspection counts.
- One switch for all classes.
- Moving to reduced because the deadline is near: (d) means wanted,
  (a) to (c) must hold first.
- Treating a reduced-plan accept as proof the lot is clean.
