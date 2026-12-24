# Playbook: a character that drifts across a series

Verified: 2026-12-13

## Trigger

Episodes or clips of one series were made one after another and, by
the fourth or fifth, the character's face is rounder, the build has
changed or a colour has moved ("Sami's saddle changed colour"). The team
proposes a longer prompt. A longer prompt is a repair of the tail; this
file finds the cause. Holding identity in the first place is in
[mascot across clips](mascot-held-across-clips.md) and
[Generated characters](ai-characters-across-shots.md); chaining rules are in
[references and consistency](references-and-consistency.md).

## Inputs

The generation record of every episode (model and version, request,
settings, reference ids, the shot each opened from); the approved
character sheet; the accepted still of each scene.

## Steps

1. Measure first, in numbers, not by eye. On the first, middle and last
   frame of every episode, take the character's markers from the sheet:
   head width over head height, eye size over head width, one colour
   sampled in the same region of the saddle or dress. Write one row per
   episode against the anchor (1.00 for the anchor). Done when the
   table has a row for every episode. Tolerances are [judgment]: a
   proportion within 3 per cent of the anchor, a sampled colour
   inside a small distance of its code (colour difference under 3 on
   the CIEDE2000 scale), set per client and written on the sheet.
2. Read the shape of the drift, because the shape names the cause:
   - Grows a little each episode, in one direction: a chain. Each
     episode opened from the last frame of the one before, so each is a
     copy of a copy.
   - Jumps once, at one episode, then stays: something changed at that
     episode: the model or its version (an automatic choice can change
     it), a setting, a reference left off, a new anchor.
   - Wanders, up and down, with no direction: the character is rebuilt
     from words each time; no reference holds it.
   - Different only when the light or lens changes: the scene brief, not
     the character.
3. Pull the record for the episode where the shape starts and diff it
   against the one before: model id and version, settings, reference
   ids, the opening frame's source, the descriptor text. Done when the
   one difference is named, or none is found and the cause is the chain.
4. Check the anchor itself. If someone replaced the sheet with a
   frame from a later episode ("the latest looks good"), the series was
   re-anchored on its own drift. Restore the approved sheet.
5. Fix at the source: open each shot on the accepted still of its scene
   (the anchor), never on the previous clip's last frame; carry the pose
   across in words; identity comes from the original pack; a last
   frame carries one unbroken movement only, at most two joins in a row;
   attach the same reference set every time; pin the model and version
   in the record. Done when every shot row names its anchor.
6. Redo only what is past the first bad episode. Worked case, "Sami the
   Camel" (fictional), six episodes. Head width over height: 1.00, 1.01,
   1.03, 1.06, 1.10, 1.13: a steady climb, so a chain; saddle colour
   within tolerance in episodes 1 to 3 and off from 4 on: a step at 4.
   Records: episode 4 was made on the model picked automatically after
   the earlier model's version changed, and episodes 4 to 6 each opened
   from the previous last frame. Two causes, neither is the prompt.
   Decision: keep episodes 1 to 3; pin the first model; re-anchor
   episodes 4 to 6 on the approved stills; redo those three. A redo of a
   delivered episode is a new piece with its own estimate: agree it
   with the client before any call (a step not in the plan cannot be
   added after the first call).
7. Check the redone episodes with the same table. Done when every row
   is inside tolerance and the table is kept with the series record.

## Decision points

- A step at one episode with a model change: if the new model holds the
  character better, keep it for all episodes by redoing 1 to 3, only if
  the client wants one look; otherwise keep the first model.
- Wandering drift on a mascot with many clips: pass the accepted
  reference views on every shot (no listed model trains an identity)
  ([mascot across clips](mascot-held-across-clips.md)).
- Drift inside one episode (first frame to last): shorten the shots;
  that is a clip fault, not a series fault.

## Choosing

- Fits: three or more episodes of one character where the look has
  moved and nobody knows why; the measure names the cause.
- Does not fit: one clip that drifts inside itself (shorten the shot);
  a first-time character with no sheet (build the sheet first, see
  [Generated characters](ai-characters-across-shots.md)).
- Near alternatives: re-prompt the tail (cheap, does not stop a chain,
  so not for a series); pass the accepted reference views on every
  shot (right for a mascot with many clips, see [mascot across
  clips](mascot-held-across-clips.md)). Pick by the shape in step 2: chain and
  step go to anchors and pins, wander goes to the reference views.

## Quality gate

A table of measured markers per episode; the shape named; the one
difference found or the chain named; redo scope limited to episodes
from the first bad one; a new estimate agreed.

## Failure modes

- Writing a longer prompt and drifting the same way.
- Redoing all six episodes when three are in tolerance.
- Judging by eye on a phone and missing the 3 per cent steps.
- Accepting a new "better" look as the new anchor.

## Effort

An hour to measure and diff; the redo is the cost.
