# Playbook: a look, a colour script and a time of day for one film

Verified: 2026-12-14

## Trigger

A brief asks for a mood in words (warm, filmic, night, golden hour,
premium), the film has three or more beats, or its footage was shot or
generated at the wrong hour.

## Inputs

The brief and the look words, `brand-guidelines` colours, the beat
sheet from the rough cut, sector start in `../../frameworks/looks-by-
sector.md`, the place references (`../../playbooks/grade-to-the-real-
place.md`), the skin list, the destinations.

## Steps

1. Translate each look word into numbers using `looks-catalogue.md`;
   write for each word: the recipe, the risk and the colours it must
   not touch. Done when no look word is left as an adjective.
2. Fix the memory colours that the film must keep (`memory-
   colours.md`): skin, sand, sky, sea, plants and the product. Done
   when each has a band or a sampled reference.
3. Write the colour script, one row per beat (`colour-scripts.md`):
   hue, saturation, value, accent, light, intent. Done when the
   client has seen it at the look approval
   (`../../playbooks/client-review-session.md`).
4. Mark every shot whose hour is wrong; choose per shot
   (`day-for-night.md`): grade it, ask the client to
   re-film it, or generate it again.
   Done when each marked shot has a decision and a reason.
5. Build the look on one frame per beat, in a scene-referred space
   if two or more sources (`pipeline-for-a-source.md`). Done when
   each beat's frame reads on the scope as planned.
6. Apply to the cut; match shots inside each scene
   (`../../playbooks/match-shots.md`).
7. Measure: the colour strip of the cut against the plan, skin and
   brand tolerance, BRNG, contrast of titles (`../../scripts/colour-
   check.mjs contrast`). Done when each measure passes or has a fix.
8. Record the choice: look chosen, two looks rejected, one reason each,
   in the `grade-pass` field "Rejected alternatives" under "Look"
   (`../m8/alternatives-rejected.md`). Done when the pass shows them.

## Quality gate

- Every look word has numbers; no recipe is beyond its stated range.
- Memory colours and skin within their bands, or the departure is
  written with its story reason.
- The measured strip is within 20 degrees of the plan on hue per beat
  [judgment].
- No day-for-night shot with a visible day sky or hard sun shadows
  (`day-for-night.md`).
- Titles meet 4.5:1 against the worst frame of their time window
  (`delivery-limits.md`).
- The pass lists the look chosen and two rejected with reasons.

## Output

A `grade-pass` with the look block, the colour script table, the
measured strip, the decisions on wrong-hour shots, and the check
results with the commands.

## Failure modes

- A look applied before balance and skin were set; every shot is then
  fixed twice.
- Teal pushed so far that sand and skin turn grey or mauve
  (`day-for-night.md`, `looks-catalogue.md`).
- A look adopted from a thumbnail rather than the real frame.
- A strip never measured: the arc exists only on paper.
- A night look that keeps a bright day sky.

## Choosing

- A brief of one mood word and one beat: one look from the catalogue,
  one frame to prove it. Not a colour script: no arc to plan.
- A film of three or more beats: the colour script, one row a beat.
  Not one look for all: the arc then exists only on paper.
- A wrong-hour shot: grade it only if the day sky and hard shadows can
  be hidden; else generate again or ask for a re-film. Not a teal push that
  turns sand and skin grey.
- A look word with no recipe ("premium"): ask for a reference frame.
  Not a guess.

Traps: a look adopted from a thumbnail; a strip never measured.

Reopen if: the brief's mood words or the beat sheet change.
