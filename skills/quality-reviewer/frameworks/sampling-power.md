# Sampling power: what a sample can and cannot see

Read before you accept a sample size, agree to "a sample of 20 and a
pass", or write that a lot is "clean". The steps for a bulk run are in
[sample in bulk](../playbooks/sample-in-bulk.md); the share and its
interval are in [evidence](evidence-and-sampling.md). This file adds
the arithmetic of detection. Verified: 2026-12-11.

## The one formula

If a share p of the lot carries a critical fault, a random sample of
n assets shows none of them with probability (1 - p) to the power n.
The chance the sample shows at least one is 1 minus that [S48]. The
lot is finite, so the true figure is a little better than this one
(drawing without replacement); use it as the careful estimate
[judgment].

| Critical share in the lot | n = 20 | n = 50 | n = 100 | n = 300 |
|---|---|---|---|---|
| 1 per cent | 18 in 100 | 39 in 100 | 63 in 100 | 95 in 100 |
| 3 per cent | 46 in 100 | 78 in 100 | 95 in 100 | 100 |
| 5 per cent | 64 in 100 | 92 in 100 | 99 in 100 | 100 |

Read the first column: a sample of 20 from a lot that is 3 per cent
critical shows nothing 54 times in 100, and then says "clean".

## Sizes that follow

- To be 95 per cent sure of seeing at least one fault when the lot
  holds a share p: n is at least ln(0.05) over ln(1 - p). For 3 per
  cent that is 99; for 1 per cent, 299; for 5 per cent, 59
  [S48].
- A clean sample of n supports one sentence only: the critical share
  is below about 3 over n with 95 per cent confidence (the rule of
  three). A clean 100 means "under about 3 per cent", never "none".
  A clean 20 means "under about 15 per cent", which is no comfort.
- A small lot changes the figure. From 480 stills, to see at least
  one of 5 critical stills (1 per cent) with 95 per cent chance
  needs about 216 drawn, since (1 - n/480) to the power 5 is 0.05
  at n near 216 [judgment].

## When a sample finds something

With x faults in n, read the Wilson interval (see
[evidence](evidence-and-sampling.md)) and report both ends.
Worked: 2 critical in 100 gives about 0.6 to 7.0 per cent; 3 in 100
gives about 1.0 to 8.5 per cent. On a lot of 480 the upper end of the
second is up to 41 stills. So write "between 1 and 8.5 per cent
critical, not 97 per cent clean", and let the interval decide the
next step: when the upper end is above the share the plan can bear,
the critical list runs on every asset.

## Clusters beat the formula

Faults are not spread evenly: they come in groups with one cause (one
reference image, one prompt wording, one model setting, one run of
time). The formula assumes the draw is random across independent
assets; a cluster breaks it.

- Two faults of one code in a sample: every asset of that code, and
  every asset sharing the reference or wording that made them, is read
  whole. Example: 2 wrong words on pack mock-ups made from one
  reference image: all 110 pack mock-ups, not the 22 the sample drew.
- Stratify the draw: sample each group in proportion to its size,
  with a floor of 10 per group (the whole group when it has fewer
  than 10), so a small risky group is not skipped [judgment].
  Method: give each floor group its 10 first, then share the rest of
  the draw over the other groups in proportion. Worked: 480 stills in
  groups of 30, 140, 110, 110, 90 and a draw of 100: the 30 gets 10;
  the other 90 are shared over 450 stills at 1 in 5, so 28, 22, 22
  and 18.
- Drift is a trend, not a share: compare the latest made with the
  first made, and list the stills from the point it starts. Nine
  stills with a growing warm cast are read as a run, not a draw.

## What time pressure may cut

Time may cut the row sample (the full rows on a draw). It never cuts
the critical list on every asset, the hero assets, or the groups
whose fault would cost most to miss
([order of risk](../playbooks/review-under-deadline.md)).

## Cost of a miss against the cost of a read

Set the cost of a missed critical fault against the media behind the
lot. Worked: AED 2.1 million over 6 markets is AED 350,000 a market. A
wrong word on a pack that runs the whole flight in one market costs up
to AED 350,000 of media to pull, plus the remake. At a 3 per cent
critical rate, a draw of 20 misses it 54 times in 100: expected loss
about 0.54 x 350,000 = AED 189,000. A draw of 100 misses about 5 in
100: about AED 16,800. A critical list on all 480 misses what the list
cannot see, which is the cost the viewer and the machine checks are
for. The reviewer states the figures; the operations manager decides
the spend ([independence](independence.md)).
Method: expected loss = (1 - p) to the power n, times the media at
risk in the unit that would be pulled; state both draws side by side.

## Failure modes

- Writing "98 per cent clean" from 2 faults in 100.
- Accepting a sample size because the deadline is near.
- Drawing the first 20 in the folder, or the 20 the maker chose.
- Reading a cluster as a rate.
