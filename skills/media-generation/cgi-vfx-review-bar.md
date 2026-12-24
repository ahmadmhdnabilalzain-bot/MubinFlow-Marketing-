# CGI and effects: the review bar, failures and gaps

Verified: 2026-12-21

Read before handing over any shot that carries an effect, and when
judging someone else's. These are the checks a reviewer applies to a
shot with an effect before hand-over. An added product that floats,
with no shadow and a pasted-on look, fails R4.
Rules carry ids (R1, R2 ...). The agent cannot watch: each check
names its input (sampled frames, frame difference scores, measured
motion checks, the viewer's report). With no input the answer is
"cannot judge" (judging.md).

## The bar: ten checks, each pass or fail

1. **R1. Truth.** The product, place or person is as the client's own
   picture shows it (frames against the client picture; P23 to P24).
   Fail on any change of shape, label, colour or engraving.
2. **R2. One effect.** The shot carries one effect (M6) (the plan and
   the frames).
3. **R3. Light agrees.** Direction, hardness and colour of light are
   the same on plate and element (frames; C5, C6).
4. **R4. Contact.** Anything on a surface has a contact shadow,
   anything liquid shows ripple or spread (frames; C10, S5).
5. **R5. Scale and speed.** The speed fits the size named in the plan
   (frames, frame step sizes; S1, S2).
6. **R6. Steady.** No flicker, pop, jitter or stepping (motion checks:
   pops, dead stops, stepping; frame difference of the effect region;
   S27).
7. **R7. Edges.** No fringe, halo or seam at 100 percent size (full
   size frames; C2, C24, C41).
8. **R8. Grain and focus.** Element and plate share grain, softness and
   focus depth (frames, viewer's report; C8, C9).
9. **R9. Camera language.** Added elements move as the plate does
   (motion checks; M15, C27).
10. **R10. Honesty.** No invented proof, result, measurement or
    promise (the plan and the frames; M12, M13); a place that is not
    built is labelled an impression (M14).

A shot passes with all ten passing or "cannot judge" for a check that
cannot be read with the evidence given and a note saying which input
is missing. One fail returns the shot (second-attempt.md: one change,
say why).

## Scoring in four bands

Use after the ten checks, when two candidates compete (two-candidates
in the motion-design pack for the method).

- **4**. Meaning: Passes all; the effect adds; Action: Accept.
- **3**. Meaning: Passes all; the effect is neutral; Action: Accept, or fall
  back to plain (M20) if the plain shot is stronger.
- **2**. Meaning: One fail that one change fixes; Action: Second attempt, one
  change.
- **1**. Meaning: Two or more fails, or R1 or R10 fail; Action: Plain shot
  (M20); never a third try.

## Failures and fixes, in one index

- **R1 shape or label drifts**. Typical cause: Long shot, wide move, close-up;
  The single change: Shorter, locked camera, or composite the cut-out
  (P-section).
- **R2 too many effects**. Typical cause: Brief asked for everything; The
  single change: Remove all but the strongest.
- **R3 light mismatch**. Typical cause: Plate and element made apart; The
  single change: Name the light in the element's prompt, same words.
- **R4 floating**. Typical cause: No shadow; The single change: Add contact
  and soft shadow in the edit.
- **R5 wrong scale**. Typical cause: Normal speed on a small event; The single
  change: Ask for slow motion; tighter frame.
- **R6 flicker**. Typical cause: Particles, fine detail, liquid in Happy Wan;
  The single change: Fewer particles, shorter shot, or a separate plate.
- **R7 fringe or seam**. Typical cause: Alpha mode, extension join; The single
  change: State alpha mode; redo join with soft blend.
- **R8 grain mismatch**. Typical cause: Clean element on noisy plate; The
  single change: Add plate grain; soften the element.
- **R9 slides**. Typical cause: Plate moves, element does not; The single
  change: Lock the plate, or pin by tracking (video-tools track).
- **R10 invented proof**. Typical cause: Brief asked for a result; The single
  change: Hold the piece, name the line.

## Routes when a model is the cause

If the same fault returns on the second attempt, the model is the
cause, not the wording (second-attempt.md): change the model or the
route. Examples: label melts in Happy Wan, try Muse Video 2.0 from the
same still, or composite the cut-out (M3); liquid flickers in Happy
Wan, try Muse Video 2.0 or a shorter shot; Muse Video 2.0 cannot hold
a first and last frame, use Happy Wan with a last frame when a clean
reveal is needed (choosing-models.md).

## The line plan: what a plan names

A plan for a shot with an effect names, in one line each:

- **route** (M1 to M5) and why that route;
- **effect** and its scale (S1);
- **light** in the five words of P9;
- **camera** (locked, slow push-in, slow slide);
- **craft lines used**, as ids (for example M1, M6, P5, C10, S6);
- **plain shot** to fall back on (M20).

The craft lines are named so a reviewer can check the shot against
exactly those rules. A plan that names none for an effect shot is
returned.

## Gaps: tools and models we lack

These are not built here. A plan avoids shots that need them, or names
them as held for a human or a later tool.

1. **Full 3D scene render of a product** (turntable, studio light, real
   reflections): needs a supplied, scanned or generated model (M4; the
   blender pack). Without one, the client's photographs (M1 to M3).
2. **Fluid and smoke simulation** for video: none in the finishing
   engine. Liquids and smoke come from film models or plates
   (S-section); bakes are described in the `blender` pack,
   `b4-liquids-and-sims.md`.
3. **Video object removal and inpainting** (a clean plate for moving
   footage): only still-based clean plates (C14 to C19).
4. **3D camera solve** (match moving in free space): only a point or
   planar tracker (C27 to C29).
5. **Depth for video**: depth-relight works on stills and web layers,
   not on a clip with a moving camera.
6. **Particle system for video**: a code layer exists for web and
   motion pieces (particle-form, words only, 5bd); for a film it is an overlay plate,
   with limits.
7. **A measured flicker score on a masked region** is built from
   frame differences by hand: no ready check (S27).
8. **Cloth and body simulation** for a person in motion: no route;
   keep garments on a stand or the person static (S20).
9. **Light and shadow measurement** (is the shadow the right
   direction?): the viewer's report only, not a measured check.
10. **Real-time previews** for the client: the plan is judged from
    still plates and a short test clip.

## Sources

Lines in sources.md (S18101 to S18107).
