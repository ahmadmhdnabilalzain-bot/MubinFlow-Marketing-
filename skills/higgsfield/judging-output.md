# Judging output

Verified: 2026-12-14

Read this to review what came back, name faults, and decide whether to re-run.
An agent cannot watch film; it checks sampled frames, file data and the brief,
and says what needs the viewer (`packages/viewer-av`) or the reader panel
[judgment].

## What can be checked from files

- File: container type matches the request (`mp4`, or `mov` where
  requested), duration within one second of the ask, resolution tier,
  ratio, audio stream present or absent as asked.
- Frames: sample at start, quarter, half, three quarters, end; check
  subject, label, hands, faces, background, text.
- Cost and id: logged against the quote.

## Cheap tells of generation [judgment]

Film:
- Label or logo letters change between frames; extra or fewer
  fingers; liquids that float or reverse; shadows with no source.
- Identical objects change count or spacing (bottles, cups, tiles).
- Face morph on turns; teeth merging; eyes that never blink.
- Over-smooth, slow-motion look on everything; "dream" camera drift.
- Jump at 4, 5 or 10 seconds where the model joined segments.
- Audio: generic music bed, speech that is not a language, hard
  loop seam, room tone that changes at cuts.
Pictures:
- Plastic skin, perfect symmetry, hair merging with background.
- Wrong reflections, impossible hands, jewellery that melts.
- Garbled lettering, especially Arabic; mirrored text.
- Over-saturated "AI orange and teal" grade.

## Scoring

Score 0 to 3 on each: brief match, product fidelity, motion or
composition, technical finish, brand fit, text and legal. Ship at no
zero and a mean of 2.5 or more [judgment]. A zero on product fidelity
or legal is a reject whatever else scores.

## Re-run or fix?

1. One tell, rest good: fix in post (crop, retouch, overlay, trim).
2. Product or label wrong: change the reference first, then re-run.
3. Motion wrong: shorten the move, then re-run once.
4. Two re-runs on the same body: change model or route.
5. Over budget: stop and ask the client.

## Platform marks and policy

Keep the original file; do not strip provenance data (terms-and-
ownership.md). AI disclosure per the compliance pack and platform
rules. The Terms say Higgsfield may embed C2PA-type signals and does
not warrant they persist [S25].

## Failure modes in review

- Passing on thumbnails: sample at full size.
- Judging against the prompt instead of the brief.
- Not checking the last second: models drift late.
- Treating a lucky seed as repeatable: Seedance 2.5 has no seed [S14].

## Choosing

- Re-run, fix or cut around: fix in the edit when one region is wrong
  and the rest is approved; re-run only when the base is wrong, and
  after a named cause; stop after two named-cause takes (4dt).
- Agent check or viewer or reader panel: the agent checks files and
  sampled frames; the viewer watches motion and sound; the reader
  panel judges Arabic, tone and the Gulf look.
- Score or pass-fail: a score on the first look-development takes;
  pass-fail on a client's final.
- Not suited: judging a likeness or a claim by eye; those go to the
  consent file and the compliance pack.
