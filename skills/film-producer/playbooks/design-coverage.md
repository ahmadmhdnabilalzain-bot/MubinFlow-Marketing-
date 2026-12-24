# Playbook: design coverage

Verified: 2026-12-14

We never shoot or reshoot: where this page says to, ask the client for
another file, or generate the shot.

## Trigger

Any scene of a `production-plan` with more than one shot, before its shot
rows are written. Coverage is the set of shots that lets the editor tell
the scene [judgment]. Real crews shoot extra for safety; on the generated
route every shot is paid for, so you design the cut first and cover only
what the cut uses [judgment].

## Inputs

`creative-brief`, `video-brief`, the format and look chosen in
[format and look](../frameworks/format-and-look.md), the lens and
light rules in [camera and lens
language](../frameworks/camera-and-lens-language.md) and [light
design](../frameworks/light-design.md), the size and angle rules in
[angle and meaning](../frameworks/angle-and-meaning.md), the risk screen
in `generation-specialist` (playbook `design-a-shot`).

## Steps

1. Write the scene's job in one line: what the viewer must know or feel
   at its last frame. Done when the line has one verb and one object.
2. Count the beats. A beat is one fact the viewer takes in. One beat
   needs 2 to 3 seconds to read on a phone; n beats make 2.5n seconds
   [judgment]. Done when the beats sum to the scene's length in the
   `video-brief`.
3. Give each beat one shot, and write its reason in four words or fewer
   ("proof of the roast", "where are we"). A shot whose reason will not
   fit is cut. Done when no beat has two shots without a named cause.
4. Choose the pattern in the table below. Done when the scene has a
   pattern name and the rows it lists.
5. Fix the geography once: where the line of action runs, which side the
   camera stays on, and each mover's screen direction ([S-p1-10]; rules
   in [angle and meaning](../frameworks/angle-and-meaning.md)). Write it
   as "camera stays screen-left of the line; the pourer enters frame
   left". Done when every shot row can be checked against that line.
6. Alternate size by two steps or more between neighbours (wide to close,
   not medium to medium-close) so the cut reads and passes the 30-degree
   check: two shots of one subject differ by at least 30 degrees of
   camera position or by two sizes [S-p1-10][judgment].
7. Run the risk screen on every row and act on its sum. A row scoring 3 or
   more changes route (film, composite or stills sequence) before it is
   priced. Done when every row has a route and a risk sum.
8. Add one cutaway per scene, only where a shot above scores 2 or more: a
   close insert, an environment or a hand-free object the editor can cut
   to when the weak shot fails. Done when each cutaway names the shot it
   protects. A cutaway protecting nothing is cut.
9. Write each row's class for the attempt budget ([takes and attempt
   budget](../frameworks/takes-and-attempt-budget.md)) and its length.
   Done when the lengths sum to the scene.

## The patterns

Shots per minute of finished film, by genre, are in the second list. All
numbers are [judgment] from working practice unless a source tag is shown.

- **Reveal** (product or place): wide for place, medium for context, close
  for detail, one insert for proof. 4 shots, 8 to 11 seconds.
- **Process** (making, pouring, assembling): one master for the whole
  action, then one close per step the viewer must trust, then the result.
  3 to 6 shots; each close is one action.
- **Walk and talk or walk-in**: a wide to place the person, a medium
  tracking beside or ahead, a close on the face at the stop. 3 shots.
- **Dialogue**: see [dialogue and action
  coverage](dialogue-and-action-coverage.md).
- **Montage** (days passing, a range of products): 6 to 10 shots, each
  1 to 2 seconds, one idea repeating (the same frame size and move) so
  the eye finds the rhythm.
- **Hero beat** (one image the film exists for): one shot held 4 to 6
  seconds, with a wide before it and a close after it; no cutaway.

Pace by genre, shots per minute of the final cut [judgment]:

- Social short or Reel, 15 to 60 s: 12 to 24 (a cut every 2.5 to 5 s).
- Brand film, 60 to 120 s: 8 to 15.
- Hero or cinema film: 6 to 12; a trailer 20 to 40 (see [plan a cinema
  trailer](plan-a-cinema-trailer.md)).
- Slow product or interior film: 4 to 8.

Pace follows meaning, not fashion: more cuts for a claim the viewer must
believe in 3 seconds, fewer for a place the viewer should enter.

## Decision points

- **One take or many shots?** A generated shot longer than 8 seconds of
  one beat fails more and costs a long retry (see [camera and
  lens language](../frameworks/camera-and-lens-language.md)); cut it into
  two with a cut on action. The standard move (one long take for
  prestige) is wrong when the shot scores 2 or more.
- **Master first?** On a filmed shoot, shoot the master first and keep it
  rolling so every closer can be checked against it [judgment]. On the
  generated route there is no master: write the geography sheet (step 5)
  and make the wide first as the reference for the closer ones.
- **Vertical frame:** plan for 9:16 first when the destination is Reels,
  Shorts or TikTok: close and medium close shots carry; a wide of people
  becomes dots on a phone ([framing in
  `video-production`](../../video-production/framing-composition.md)).
  Keep the subject in the middle 60 per cent of width.
- **The editor cannot use it:** if the `film-editor` says the cut lacks a
  reverse, a cutaway or a hold frame, add it as a declared row before
  the first call; after the first call no step may be added.

## Quality gate

- Every row has route, size, angle, move, length, class, risk sum and
  reason.
- The line of action and screen directions are written.
- No scene has five shots of one size in a row.
- Every shot of 3 or more risk points has left the generate route or
  been redesigned.
- The lengths sum to the scene and the scene to the brief.

## Output

The scene block of the `production-plan`
([template](../templates/production-plan.md)): the pattern, the geography
line and the shot rows.

## Failure modes

- Coverage for safety: eight rows where the cut uses four. Cure: delete
  every row that has no reason.
- A flipped direction: the person walks right in one shot and left in the
  next. Cure: re-check against the geography line; if the cut needs it,
  add a neutral shot on the line [S-p1-10].
- Jump cuts from two near-identical shots (same subject, under 30
  degrees apart) [S-p1-10]. Cure: change size by two steps or the angle by
  30 degrees.
- A scene of all wides: the viewer never sees the proof. Cure: add the
  insert that carries the claim.

## Worked mini-example: Rimal Roastery, a reel the client set at 22 s

Job: show one batch from green bean to the cup. Beats: bean (3 s),
roast (4 s), cool and grind (4 s), pour (4 s), cup and steam (4 s),
end card (3 s). Pattern: process. Geography: the camera stays
screen-left of the bench; the roaster is on frame right; the beans move
left to right. Rows: bean macro (close, locked), drum (medium, slow
push), grinder (close, locked), pour (medium, hands at rest, filmed by
a person because hands pouring score 2 or more), cup (close, locked, steam
generated and laid over). Sizes alternate close, medium, close, medium,
close. One cutaway: the steam plate protects the cup shot. Pace: 6 cuts
in 22 seconds is 16 per minute, inside the short-form range.

## Effort

20 to 40 minutes for a scene of 5 shots; an hour with a client in the
room.

## Traps

- Coverage that gives each shot one use: no cutaways for the edit.
- A wide, a medium and a close of the same angle, which the editor cannot
  join without a jump.
- Counting shots, not usable seconds, against the budget.
- Coverage for a platform that is cut to a different length.

## Choosing

- **A master and coverage** fits dialogue; **designed single shots** fit
  a product or action film where the edit is planned; the first costs
  more shoot time, the second more planning.
- **One extra cutaway per scene** fits any film with a possible cut-down;
  none fits a one-take film.
- **Cover for every version** (16:9, 9:16, 1:1) fits a shoot that serves
  several platforms; **shoot 9:16 only** fits a social-only film.
- **Match the pattern to the brief**, not to habit: see the patterns above.
