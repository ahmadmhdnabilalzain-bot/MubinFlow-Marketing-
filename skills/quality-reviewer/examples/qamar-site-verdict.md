# Example: Qamar Bay, flagship site, English and Arabic

Invented waterfront residences. Launch site held to the level of the
best sites of its field, due Sunday; the sales director wants it
live. The designer says the blind result is "level" and asks for
release.

## Verdict: `return`
Owners: web developer, designer. The Sunday date goes to the
operations manager with the cost of waiting; it is not in the verdict
and does not lift a row ([hold or release](../playbooks/hold-or-release.md)).

## Measures (lab: one throttled phone run)
Method: each measure against its good threshold, met at the 75th
percentile of visits [S44]; say which pass as well as which fail.
- LCP 4.6 s against 2.5 s: row. Cause named: the hero, an autoplay
  video of 8 MB against a hero of 1 MB.
- INP 240 ms against 200 ms: row. Suspect first: the unit filter's
  script, to be shown by the interaction trace, not assumed.
- CLS 0.07 against 0.1: passes, and the verdict says so.
- Page weight 9 MB against a first load of 3 MB: row.

## The Arabic edition ([rows](../frameworks/arabic-edition-rows.md))
- `lang="ar"` is set but `dir="rtl"` is missing on the root: row;
  set both on the root [S52].
- The layout is mirrored; the gallery's "next" arrow still points
  right, so it moves the wrong way for an Arabic reader. A "play"
  arrow keeps its direction (the medium fixes it); the designer
  states the rule and the review checks it. The phone icon is a real
  object and stays unmirrored.
- Words, shaping and wording: the machine Arabic check and the
  reader panel; held until both have run.

## The overlay
The consent banner covers 30 per cent of the phone screen: 253 px of
844. Row, a layout fault with a measured height; owner the designer.

## The blind result
Method: read the guess rate, then the families, then the lineup, then
the calibration, in that order
([blind comparison](../frameworks/blind-comparison.md)).
- Guess rate: 1 of 5 judges named ours as the agency's own: 20 per
  cent against a limit of 40, which is chance. The blind held.
- Agreement: 4 of 5 judges say `level`, but 4 are one model family.
  A family counts for no more than 3 of 5, so the count is 3 of 5
  against the 4 of 5 a release needs: no result.
- Lineup: four references chosen by the designer, two from one
  studio, not drawn at random: redraw.
- No calibration record exists for the judges, so even a clean run
  stands as `provisional` at most. "Level" is not approval.

## What is not yet known: the field
These are lab figures from one run. After launch the field check at
the 75th percentile, mobile and desktop, English and Arabic apart,
is the client's to read, since we keep no watch (4qt, 4rz); a new site has no
public field data on launch day [S45]. See
[field data](../frameworks/field-data-after-launch.md).

Never written: a WCAG or compliance claim; that anyone looked at the
site; that it would place in an award.
