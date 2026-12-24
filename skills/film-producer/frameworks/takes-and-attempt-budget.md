# Takes and attempt budget

Verified: 2026-12-14

Use when every shot row of a `production-plan` needs an attempt budget
before any paid call. Do not use it to decide how many times to try
something at run time: the engine's cap and the ladder in
the `generation-specialist` pack govern that. This file sets the plan; the
engine enforces it.

## The two routes count differently

- **Generated route: an attempt.** Each paid call that makes or changes a
  shot is an attempt of that step. Hard rules from the product, not
  negotiable in a plan: at most two attempts per step; a piece's actual
  cost never passes twice its estimate; a batch is always one output; a
  multi-shot call is one step and one attempt; only the managing
  director may allow a third, with the reason written; a step not in the
  plan cannot be added after the first call ([attempt
  budget](../../media-generation/attempt-budget.md)).
- **Filmed route: a take.** A take is one run of the camera over a
  set-up. We sell no shoot (4so): the filmed numbers here are only
  advice to a client who films with their own people.
- **There are no planned drafts** on client work: no cheap-model first
  pass and no "try four and pick" (`LEDGER.md` 4db, 4eb). The aim is the
  first attempt right nine times in ten, won by the design of the shot,
  not by the wording [judgment].

## Shot classes and their budgets

Score the shot with the risk screen in the `generation-specialist`
playbook `design-a-shot`, then read the class. "Plan" is what you
expect to spend; "ceiling" is what the engine allows. [judgment]
throughout, except the ceiling, which is the product's rule.

- **Class A, still object, locked or slow-pushed, one beat** (risk 0 to
  1): plan 1 attempt, ceiling 2. A product hero, a cup, a room. Second
  attempt only with a named cause (a label drift, a changed shape).
- **Class B, slow move over a place or object** (risk 1): plan 1,
  ceiling 2. A push-in, a 90-degree orbit, a reveal.
- **Class C, one person, no speech, medium or long, slow action** (risk
  2): plan 1, ceiling 2, and the shot is redesigned first: back of the
  head, hands at rest, walking away.
- **Class D, plate for a composite** (steam, light, dust, a sky): plan 1,
  ceiling 2. The plate is judged on its own; the real subject stays real.
- **Class E, speech or a close face** (risk 3 or more): no plan to
  generate unless the shape is changed. If it is kept on the generate
  route, plan 2 attempts (the ceiling) and state the fallback
  (composite, filmed, or a voice-over with the face unseen). Speech is
  made in the shot by Muse Video 2 or Happy Wan with the recorded voice,
  or it is off screen; no lip-sync tool moves a mouth on a finished clip.
- **Class F, contact, crowd, fast action, readable text** (risk 3 or
  more): not generated. Film it, composite it, or draw the text in code.
- **Class G, picture** (a still for a post, a slide, a reference): plan 1,
  ceiling 2; text is composited, so a lettering fault is cured by a
  composite, not by a third attempt.
- **Class H, voice track** (the whole script is one step): plan 1,
  ceiling 2; a rewritten script is attempt 2 of the same step.
- **Class I, music or sound bed**: plan 1, ceiling 2. No generated music
  in a client piece; a licensed
  library track is not a paid attempt.

A video maker's own long production has been reported to keep one shot
in about 65 attempts [unverified: the note is gone]. That describes a
funnel for a finished feature, not a target; it is why the plan spends effort on
design, not on volume.

## Budget arithmetic

1. List the steps. Each shot row and each plate, voice, music
   or repair is one step. Done when the list is complete: nothing may be
   added after the first call.
2. Write each step's estimate from the host (never guessed; with no
   estimate stop and ask). Done when the sum equals the piece's estimate.
3. Reserve the second attempts. The piece may spend at most twice its
   estimate, so the worst case is every step used twice. Plan far less:
   with a first-attempt rate of 9 in 10, expected spend is the estimate
   plus 10 per cent [judgment]. Write both numbers: the plan figure
   (estimate × 1.1) and the ceiling (estimate × 2).
4. Rank the steps by risk. Mark the three highest-risk steps as
   "second attempt expected", and give each its fallback.
5. Set the tripwires. At the plan figure, stop and review which steps
   were redone and why. At half the ceiling with a step still failing,
   change the strategy: shorten the shot, split it into two declared
   steps, change the route, or ship with a marked gap named to the
   Creative Director. Done when the tripwires are in the
   plan.
6. Write the cause rule: a second attempt needs a named cause and one
   changed input. Two takes with the same flaw means rewrite the shot;
   different flaws each time means chance, so redesign it
   (`LEDGER.md` 4eb).

## Filmed takes: the numbers a producer plans

All [judgment] from working practice, except the first line. For a
client who films with their own people only (4so).

- Shooting ratio (footage shot to footage kept): 6:1 to 10:1 is typical on
  film stock; documentary runs well over 10:1; animation near 1:1
  [unverified]. For branded work on digital, plan 8:1 to 15:1 [judgment].
- Takes per set-up: locked product or insert 2 to 4; a person walking or
  doing a simple action 3 to 6; dialogue singles 4 to 8; contact or stunt
  work 2 to 3 with a safety plan, never more takes than the actor's body
  or the product allows.
- Set-ups per shooting day: 10 to 18 for simple inserts and products on
  one set; 6 to 10 for lit dialogue; 3 to 6 for a hero film with
  moving camera [judgment]. Add a lighting change as a set-up.
- Hold the best take: before moving on, the director picks a circled
  take and the editor sees it on the day. A set struck before the pick
  is a reshoot.
- Always roll one more take after the circled take only when the
  performance is still improving; stop when two takes in a row are
  worse.

## How many second attempts to expect (computed 2026-12-14)

If each step independently needs a second attempt with chance p, the
number of second attempts in n steps is binomial. The count that covers
80 per cent of outcomes (the P80 retry allowance) was computed from the
binomial formula:

- n = 6 steps: p 10 per cent gives 1; p 20 per cent gives 2.
- n = 12 steps: p 10 per cent gives 2; p 20 per cent gives 4.
- n = 20 steps: p 10 per cent gives 3; p 20 per cent gives 5.

Mean is n x p (0.6, 1.2, 2.0 at p 10 per cent). Reserve the P80 count
as second attempts, not the mean, and mark that many steps "second
attempt expected" (step 4 above). The independence assumption is
generous: steps in one scene share a cause (the same face, the same
light), so a bad design fails together; treat a scene with a shared
risk as one step for this sum. [judgment] The p of 10 per cent is the
plan's own aim, not a measured rate: replace it with the agency's
observed first-attempt rate once the logs hold one.

## Choosing

- **Plan figure (estimate x 1.1) as the working number** fits a piece
  of mostly class A to D steps. It does not fit a piece with several
  class E steps kept on the generate route: reserve the ceiling for
  those.
- **P80 second-attempt count** fits a piece of 6 or more steps, where
  the spread matters. For 1 to 3 steps the count is 0 or 1 and the
  tripwire alone is enough.
- **Film it** fits a step of class F, or any step whose fallback is also
  a filmed shot. It does not fit a brief with no shoot day: choose the
  composite route, or drop the shot.
- **Redesign before spending** fits a shot with risk 2 or more and a
  first attempt not yet made; a second paid attempt on an unchanged
  design is rejected by the cause rule.

## Decision points

- **A shot fails twice** on the generate route: stop. The ceiling is the
  product's rule, not the plan's. Use the fallback already named in the
  row; if none exists the plan was incomplete.
- **A shot is cheap but critical** (the hero frame): budget the ceiling
  anyway and make its design the most careful in the plan.
- **A shot is expensive and trivial:** cut it, or merge it into a longer
  clip with the same subject (one multi-shot call is one step, but it is
  also one attempt that fails as a whole).
- **A fix is cheaper in post:** colour, speed, crop, a mask and a
  composite cost no paid attempt; list them in the edit, not in a retry.
- **Splitting a piece to reset the count** is forbidden; the plan decides
  the pieces.

## Quality gate

- Every shot row has a class, a risk sum, a plan figure and a ceiling.
- The steps sum to the estimate; the plan figure and the ceiling are
  written.
- Each of the highest-risk steps has a fallback that costs no paid call.
- Tripwires are written; the cause rule is in the plan.

## Worked mini-example: Rimal Roastery, a reel the client set at 22 s

Steps and class: bean macro (A), drum push (B), grinder (A), cup and
steam plate (D); the music is a licensed library track. The pour is
filmed (class F: hands pouring). Each step is estimated at one unit
except the steam plate at two; the piece estimate is 5 units. Plan
figure 5.5 units; ceiling 10 units. Second attempt expected on the steam
plate (fallback: steam filmed by the client). Tripwire at 5.5 units:
stop and review. If the steam plate fails once, the second attempt
changes one input (the plate is asked on a black ground, not a grey
one); if it fails twice, the fallback runs and no third call is made.

## What to check first when budgets run over

1. The risk screen: a step that scored 2 and was not redesigned.
2. Two retries of one prompt, not one changed input.
3. A step added after the first call.
4. A shot longer than 8 seconds of one beat.
