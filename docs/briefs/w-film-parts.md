# W-FILM-PARTS: the flow makes what a film must have before it is shot

ROLE: WORKER

Read `docs/briefs/attachments/lean-rules.md` first. Do the work yourself,
start no sub-sessions. Never read `HANDOVER.md` or `LEDGER.md`: the rules
you need are here; settled answers are in `org/settled/README.md`.

Branch: `claude/w-film-parts`, started from `claude/w-film-method`
(ac13b5251 or later) with `claude/adoring-rubin-ijyjx6` merged in. Push
there only. No pull request.

## Why

Since w-film-method a film with no prepared list is held with the missing
parts named. That is right, and it means every film order now stops: no
step writes the list and nothing makes its pictures. The owner: "pro
cinematic videos are never generated with a prompt only"; people so real
that "average people wont even know this is AI".

## Goal and done-when

A film order, once its script is approved by the client, goes by itself
from script to prepared list to pictures to judged test take to shots, on
the real road, with every paid door faked in tests. Done when a stored
order rehearsal ends with a film assembled from the fakes, and the same
order with any one part taken away stops and names it.

## Decided

1. **Who writes the list.** The film writer writes the script alone. After
   the client approves it, a second call, action `film-prepare` (seat: the
   film producer; guide: `film-method.md` whole, plus the model guides it
   needs), writes `beatSheet`, `story`, `look`, `storyboard`, `cast`,
   `clothes`, `places`, `props` and `shotList` in the form
   `social-genfilm-prepared.mjs` checks. The gate's faults go back to it,
   twice at most; then the order is held and says why.
2. **Who makes the pictures.** Sheets, places and props go through the
   picture road that exists (`people-cast.mjs`, `people-shoot.mjs`,
   `people-judge.mjs`, `cast-of.mjs` and the picture door). Reuse it: no
   second road. A cast sheet: a large three-quarter face, full front, full
   back, even light, plain grey, plus the expressions the part needs. Three
   candidates for a lead role, one chosen by the judge for the brand and
   the part. Places: empty, three-quarter angle, real light. Props: several
   angles and how it is used. The client's own product and any named or
   real person come from their photograph only; none on file: ask the
   client, never generate.
3. **Judged.** Each picture is judged against `photographed-people.md` and
   the pass mark in force before it is on file; a failed one is made again
   at most twice with the fault named. No kandura, abaya or other national
   dress, no flag, in any generated picture.
4. **Test take.** `social-genfilm-testtake.mjs` makes it. Add the verdict:
   the film judge sees the take beside the cast sheet and place, and writes
   `pass`, `judged`, `moreReal` into the made-parts file. The existing
   film judge road only; no new watching service.
5. **Blender.** Each shot's line says `blender`: a grey blocking clip where
   the camera path, the geography or the product's shape must hold, or
   `{none: why}`. This unit builds the ask and the file check, and calls the
   scene route that exists (`packages/scene-kit`,
   `blender-scene-then-render.md`). Where no render machine is on, the shot
   is held and says so. Start no machine.
6. **Money.** Every made part counts under the order's cap, before the
   call. Print what one 30-second film's parts cost at the price table in
   code; that figure goes to the lead.
7. **Never spend.** No paid call in this unit, tests or proof.

## Proof

- Failing tests first, one per point.
- The stored order rehearsal above, and one free live run (as in
  `tools/social-film-live.mjs --free`, real writer and seats, paid doors
  shut): it must reach the first picture door with a list the gate accepts
  but for the pictures. File it in `docs/verification/w-film-parts.txt`.

## Report

Head; what the live run wrote for cast, places and shots, quoted; the cost
figure; what is not done. Only tests that name your files.
