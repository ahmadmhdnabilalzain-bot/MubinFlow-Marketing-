# Example: Marsa Heights, flagship site, English and Arabic

Invented marina residences. Launch site held to the level of the best
sites of its field, due Friday; the chief executive wants it live. The
designer says the blind result is "level" and asks for release.

## Verdict: `return`
Owners: web developer, designer. The Friday date goes to the
operations manager with the cost of waiting; it is not in the verdict
and does not lift a row ([hold or release](../playbooks/hold-or-release.md)).

## Measures (lab: one throttled phone run)
Against the good thresholds, met at the 75th percentile of visits
[S44]:
- LCP 3.9 s against 2.5 s: row. Cause named: the hero, an autoplay
  video of 11 MB against a hero of 1 MB.
- INP 180 ms against 200 ms: passes, and the verdict says so.
- CLS 0.18 against 0.1: row. The banner and late media are the first
  suspects, to be shown by the layout-shift list, not assumed.
- Page weight 14 MB against a first load of 3 MB: row.

## The Arabic edition ([rows](../frameworks/arabic-edition-rows.md))
- `lang="en"` on the Arabic page: row; set `lang="ar"` with
  `dir="rtl"` on the root [S52].
- The layout is mirrored; the play arrow is left as it was. Where the
  arrow means "play" on a left-to-right timeline, its direction is
  fixed by the medium; the designer states the rule and the review
  checks it. The phone icon is a real object and stays unmirrored where
  it is not directional. Any "next" arrow that does not point the
  Arabic way is a row with its place.
- Words, shaping and wording: the machine Arabic check and the reader
  panel; held until both have run.

## The overlay
The cookie banner covers 40 per cent of the phone screen: 338 px of
844. Row, a layout fault with a measured height; owner the designer,
one change as in the rows file.

## The blind result
Three judges ranked ours 2 of 5 on average; two of three named ours
as the agency's own piece. Guess rate 67 per cent against a limit of
40 (chance is 20): `unblinded`, which counts for nothing
([blind comparison](../frameworks/blind-comparison.md)). No judge was
calibrated ([calibration](../frameworks/judge-calibration.md)) and the
five references are the studio's own past work, so even a clean run
would stand as `provisional` at most. "Ranked 2 of 5" is not `level`
(a tie with a reference is `level`), and level is not approval.

## What is not yet known: the field
These are lab figures from one run. After launch the field check at
the 75th percentile, mobile and desktop, English and Arabic apart,
is named with an owner (web developer) and a date; a new site has no
public field data on launch day [S45]. See
[field data](../frameworks/field-data-after-launch.md).

Never written: a WCAG or compliance claim; that anyone looked at the
site; that it would place in an award.
