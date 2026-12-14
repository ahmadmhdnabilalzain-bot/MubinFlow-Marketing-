# Severity and the budget

Read to decide between three verdicts on an attempt: accept, accept
with a usable range, refuse. The attempt allowance and the two-attempt
cap are the media-generation pack's (`attempt-budget.md`); this file
says when spending the second attempt is worth it. Cost figures here
are rules of thumb [judgment]; the plan's `estimate` gives the real
money for each asset.

## Three tiers

- **Critical (always refuse):** the product's shape, label, colour or
  print is wrong; anatomy is wrong in a place the viewer will see
  (hands, fingers, teeth, eyes, limbs); a word on screen is wrong or
  not asked for (unreadable marks far in a shot's background are
  major: [words](words-on-screen-and-captions.md)); a real person's
  likeness without consent on file, or a generated face or voice that
  can be taken for one;
  dress, gesture or setting that fails the UAE check
  ([uae](../uae.md)); a flag, emblem or religious text; a refused or
  risky element; clipping in raw audio; a delivery shape that is not
  the asked one.
- **Major (refuse if one change cures it, else accept with a range):**
  motion that jumps, floats or breaks physics; flicker; a face that
  drifts between frames; a background that changes inside a shot;
  light that contradicts the plan; clean space occupied.
- **Minor (accept and note for the edit or the grade):** a slight
  colour cast; soft focus at the edge of frame; a drift in the last
  half second; background detail that is not wrong, only dull.

Critical is decided by the fault, not by how pretty the rest is. A
major fault becomes critical when it sits in the product moment, the
first two seconds or the last frame. A critical fault counts when it
shows in the part of the asset the cut will use: a critical fault
only in seconds the cut cannot reach is outside the picture, so the
clip is accepted with a range (see below). A picture has no range:
every pixel is used, so a critical fault anywhere in it is refused.

## The usable range

A shot is used for part of its length. Where a major fault sits
outside the planned `in` and `out` of the rough-cut row (or outside a
range the film editor can take), accept and write the range:
"usable 00:00.0 to 00:03.2; fault from 00:03.4". The film editor owns
the cut; you only report where the clip is clean. You never trim.

Where the range ends: take the earlier of two times. The first jump
in the difference scores, which are at full frame rate, is exact. The
viewer samples about one frame a second [S11], so its time is good to
about a second: count back half a second from it [judgment]. Write
the evidence and the margin ("scores jump at 03.4, viewer from 03.6:
range ends 03.1"). A fault with no jump (a pour that floats) is dated
by the viewer alone. Then check the last clean frame joins the next
shot, because the beat's end frame is usually the one the cut needs.

Check the plan before using this rule: a shot cannot be accepted for
a range shorter than the beat it serves in the production plan. A 5 s
clip clean for 1.2 s is a refusal where the beat needs 2 s. Count a
shot accepted with a range as accepted first time
([share](../playbooks/first-attempt-share.md)).

## The money rule

A refusal is worth it when all three hold:

1. One named change, in the prompt, the reference or a setting, cures
   the fault.
2. An attempt remains (attempt 2 of 2 is the last).
3. The cost of the fault found later exceeds the attempt's estimate.

The cost found later is the attempt's estimate plus the redo of what
was built on it: the grade, the sound and the composite for that
shot, the edit's rework, and a day. As a rule of thumb the cost found
at the finished-film audit is three to five times the cost found at
the attempt [judgment]. So a doubtful major fault is refused at the
attempt, not carried.

## When not to spend the second attempt

- The same fault would recur: the cause is the model, not the prompt
  (fine text, a crowd, fast hands). Take the plan's fall-back or
  change the shot ([fault catalogue](fault-catalogue.md)).
- The fault is in the reference, not the request. Report to the
  generation specialist; a new reference is a plan change, not an
  attempt.
- The plan's total has no room: a second attempt would pass twice the
  estimate. The host refuses it; say so and take the fall-back.

## Worked mini-example

A five-second shot of a technician at a villa door. Attempt 1: the
technician's left hand has six fingers from 3.1 s on; the door
opens correctly. The beat needs 2.5 s. Usable range 0 to 3.0 s: the
fault is outside the beat and outside the seconds the cut will use,
so accept with the range, note that the clip is not to be taken past
3.0 s, and check the last clean frame joins the next shot. If
the beat needed 4 s, refuse with one change ("hand held below frame
or behind the tool bag; no open palm in the last two seconds").

## How severity is judged elsewhere (read 2026-12-14)

The usability field has rated severity for thirty years; its method
fixes three weak points of a tier list.

- Three parts make a severity: how often the fault appears, how big
  its effect is when it does, and whether it keeps annoying or is
  overcome once seen; a fourth, the harm to the brand, is added for
  faults that could damage standing [S13814]. The three tiers above
  fold all four into one word, so write the parts in the finding:
  "every export, covers the price, permanent".
- The field's scale runs 0 to 4: not a problem, cosmetic (fix if time
  allows), minor, major, and a catastrophe to fix before release
  [S13814]. Map: 4 is critical, 3 is major, 2 and 1 are minor, 0 is
  withdrawn. Keep 0: a finding you retract is data on your own
  false alarms.
- Ratings are given after the finding stage, one rater at a time,
  without sight of the others [S13814]. A reviewer who is hunting
  faults rates them badly, and one rater's severity is "too
  unreliable to be trusted" on its own [S13814]. So: list first,
  rate second, in a separate pass; for a verdict that costs money
  (a hold on a flight), a second fresh-context pass rates the same
  list blind, and a gap of two or more levels is settled by a third.
- A single evaluator misses issues however expert; the method asks
  for three to five independent evaluators [S13815]. A reviewer with
  no colleagues gets the same effect from independent passes in
  fresh contexts, each with a different order of work (design first,
  words first, motion first) [judgment].

## Choosing

- A single shot, picture or card: three tiers, read alone; the cost
  of a second rater is above the cost of the fault.
- A finished film or a site going to a flight: write frequency,
  impact and persistence per finding, rate blind in a second pass,
  and let the worst agreed rating decide.
- A batch: rate by class (critical, major, minor) with the sampling
  plan; do not rate asset by asset.
- A disputed finding: rate it again with the reasons hidden; if the
  rating moves by two levels, the finding was argued into its level.

Trap: letting the severity follow the effort to cure it. A cheap fix
does not make a fault minor; it makes the return easy.
