# Film rules owed on 25 December: proposed rows

For the lead to enter. Nothing in `LEDGER.md` or `org/ledger-*` was edited.
Probed and mended on 24 December 2026. No paid call, no film watched.

## Summary

| Rule | Result | Proposed grade | Proposed date |
|---|---|---|---|
| 5ar | open: needs watching and real films | partial | on the yes |
| 5as | gate held; owner's bar open | partial | first real film |
| 5at | held already | enforced | 2026-12-24 |
| 5au | mended in part | partial | on the yes |
| 5av | mended | enforced | 2026-12-24 |
| 5aw | held already | enforced | 2026-12-24 |
| 5ax | gates held; title kit not wired | partial | 2026-12-27 |
| 5az | mended for seven answers | partial | 2026-12-27 |

The dates on the partial rows are suggestions, not promises.

## 5ar: the 21 films are the bar

Nothing new refuses a break, and nothing is claimed.
- Evidence: `docs/briefs/lead-notes.md` (the bar is noted).
- Left: the films are studied by watching (held until the owner says yes),
  the guides from them reach the film makers, and each finished film is
  compared with the bar. The comparison needs a real film and the watch.

## 5as: an ordinary viewer takes the people for real

- Held: a shot that shows a person and names no cast sheet is refused before
  the shot is paid for (`tools/lib/social-genfilm-shotrefs.mjs`), and a
  shot judged to look made stops the film
  (`tools/social-genfilm-people.test.mjs`).
- Open, a break that goes through: a failed face match between shots is
  recorded on the piece and does not stop the film.
  `tools/social-genfilm-takes.test.mjs` expects that, so it was left. It
  also runs on spoken shots only, and only after the shots are paid.
  Lead to decide whether a failed match should hold delivery.
- Needs money and the owner's look: directed acting on a real film, and a
  film they take for real beside their examples.

## 5at: a film is prepared before any request

- Held: each missing part refuses the film with no paid call
  (`tools/social-genfilm-prepared.test.mjs`); the app's `media_make` refuses
  films (`packages/marketing/tests/marketing/services/mk-make.test.ts`).
- Note: a restyle of the client's own clip asks for no list, by design.
- Left: no real run of the part makers (stopped by the 4ts review hold,
  `docs/verification/w-film-parts.txt`).

## 5au: a film watch is an audit of every shot

- Mended: a new watch is refused, and asked again, when a shot between two
  measured cuts has no entry or an entry runs over a cut
  (`tools/lib/film-audit.mjs`).
- Mended: the three study roads (`tools/motion-notes.mjs`, sector notes,
  `tools/social-study-read.mjs`) refuse to send while the watch hold stands.
- Tests: `tools/film-watch-hold.test.mjs`.
- Open: the order flow's own viewers of our films
  (`tools/lib/motion-people.mjs`, `describeFilm` in
  `tools/lib/social-order-seams.mjs`) do not ask the hold. Holding them would
  stop every generated film until the yes. Lead to decide.
- Open: "one audit shown before any other is paid for" is not in code once
  the yes is on record. Notes already stored are not re-audited.

## 5av: the maker of each shot comes from kept results

- The break went through: a shot with no person on Muse Video 2 needed
  nothing on file.
- Mended: every shot needs a kept result or a judged test of both
  (`tools/lib/social-genfilm-models.mjs`). Only a hard limit (an end frame,
  under 4 s) skips it, since one maker is then possible.
- Tests: `tools/social-genfilm-prepared.test.mjs` (two new, named 5av). The
  sample films in other tests now hold a kept result for their framing.
- Effect: with one kept result on file (close-up), most first films will
  take a test of both makers per framing, which is paid.

## 5aw: the maker's whole guide before a paid make

- Held on the real records: all five film and picture models and the sound
  maker pass `node tools/check-guide-coverage.mjs`; a pending, missing or
  stale record is refused at both paid doors.
- Tests: `tools/guide-coverage.test.mjs`, `tools/review-guide-gate.test.mjs`,
  `packages/media-gen/tests/review-guide-door.test.ts`.
- Note: a record older than 30 days is refused, so these need re-reading.

## 5ax: the owner's film guide

- Held: the method reaches writer and judge; shape, lens, sound, beat sheet
  and Blender points are refused before payment
  (`tools/social-genfilm-rules.test.mjs`).
- Open: the Blender hero title (`packages/studio/src/titles/hero.ts`) is not
  called by the film flow, so no film is refused for lacking it.
- Open: the shape is fixed at 9:16. A website hero film or a wide cinema film
  cannot follow its platform.

## 5az: one settled answer per question

- The break went through: nothing failed when a pack line said otherwise.
- Mended: `tools/settled-lines.test.mjs` fails on a pack line that says
  otherwise on seven answers: maker by kind of shot, 4K film, lip-sync,
  other film makers, Remotion, stock video, a ban on pure black.
- Limit: it reads wording, not meaning, and only `skills/`. Other answers in
  `org/settled/` are not held. The meaning check (5br) is another unit's.

## Request for 4K (5ay)

Refused already: film size (`tools/social-genfilm-size.test.mjs`), and the
paid doors for pictures (`packages/media-gen/tests/fal-pictures.test.ts`).

## Live runs, 24 December 2026, nothing sent

The real film gate with the real model record, a whole list, two medium Muse
shots:

```
the film is not prepared, so nothing paid was sent: the list has no
testTake; shot s1: nothing backs its model, so the test take runs both
models; shot s2: nothing backs its model, so the test take runs both
models; the script is not approved, so no test take is asked
```

`node tools/motion-notes.mjs <clip> --cap 1` on a generated test clip:

```
no film is watched by Google Flash before the owner says yes, and no such
yes is on record
```

Not run live: the shot audit (it needs a paid watch) and the settled check
against an agent writing a new line.

## Round two (the lead's four rulings, 24 December 2026)

These rows replace the 5ar, 5as, 5au and 5ax rows above.

| Rule | Proposed grade | Proposed date |
|---|---|---|
| 5ar | partial | when the films are audited |
| 5as | partial | first real film |
| 5au | enforced | 2026-12-24 |
| 5ax | partial | 2026-12-27 |

Each line below names the test that fails when the rule is broken.

- 5as: `tools/social-genfilm-takes.test.mjs` ("5as replaces ...", "5as:
  ...") and `tools/review-film.test.mjs` ("5as replaces ..."). A shot that
  shows one person is compared before the next shot is paid. It is taken
  again once, then the film is held. "Approved cost" is read as the
  film's shot lines made twice: the lead may set another figure. A silent
  shot with two people is not compared (the measure takes one face). A
  silent shot with no face in view is let through. Left: real footage.
- 5ax: `tools/social-genfilm-shape.test.mjs` and
  `tools/social-genfilm-title.test.mjs`. The shape comes from the platform
  and kind; 4:5 is made at 3:4 and cropped. The hero title is checked
  before any payment and laid over the last seconds. Left: the writer is
  not yet told to ask for a title, the deep hit on landing is not laid,
  and the kit's other pieces (mark, cards, closing) are not wired.
- 5au: `tools/film-watch-hold.test.mjs` ("5au: ..."). `org/film-audits.json`
  lists the studied films paid for; `filmWatch.firstShownBy` must name the
  owner's word on the first before a second is paid. The list is a file in
  the checkout: it holds only if it is committed after a study run.
- 5ar: `tools/film-bar.test.mjs`. A film is delivered only with a passing
  compare record for that file. `org/film-bar.json` holds the owner's own
  lines only: no audit of the 21 films is in the repository. Tests use
  stand-ins; the real watch and judge have never run.

`npm run -s pool:chk` needs two `leftOut` entries in
`org/knowledge-map.json`: `org/film-audits.json` ("the list of studied
films paid for: data a gate reads") and `org/film-bar.json` ("the bar a
finished film is compared with: data the film flow reads").

## Live runs, round two (24 December 2026, nothing paid)

- 5as, the real face measure (OpenCV SFace), the repository's portrait as
  the cast sheet, a second face as the bad take:

      measured fail 0.8973
      measured pass 0.0937
      retake right -> kept take 2
      measured fail 0.8973
      measured fail 0.8973
      retake wrong -> film held: shot s2: the face does not match the cast
      sheet on the second take too (LEDGER 5as)

- 5ax, the real title order check, Blender 5.3.0, the real overlay on a
  1920x1080 clip of 6 s:

      {"file":"hero-16x9-en-01939228.mov","seconds":3.5,"at":2.5} 938 s
      1920,1080  6.000000

  The frame at 5 s shows the solid off-white title, wide-spaced, inside
  the frame. The render took 938 s on 4 processor cores: a film with a
  title needs a render machine, or about 16 minutes more.
- 5au and 5ar: no live watch was made (held, and paid).

## Round three: 5ax finished and two faces (24 December 2026)

Proposed: 5ax **enforced**, for the lead to enter. Each line is held by a
test that fails when it is broken.

- A trailer or launch film with no title is refused at the writer's loop
  and before payment; a brief that says "no title" gets none
  (`tools/social-genfilm-title.test.mjs`). The brief's words are read from
  `mustNotSay`: no intake question asks about titles.
- The writer is told the field and which kind calls for it (same file).
- Mark, cards, hero and closing card are placed without overlap; the hero
  lands with a deep hit, and a hit that cannot be laid holds the film.
- A render is a queued job, never waited on. Until every piece is made the
  film holds before its first paid call; running it again takes it up.
- Two or more people in a silent shot: each face found is paired with a
  cast sheet, closest first (`tools/social-genfilm-takes.test.mjs`,
  `packages/video-tools/tests/face-cast.test.ts`).

### Live runs (nothing paid, no film watched)

- Render cost, one frame of the hero at 1920x1080, same samples: whole
  frame 9.9 to 11.2 s; the letters' box only 1.7 to 2.2 s. Alpha equal,
  PSNR 57 to 58 dB. Top whole, bottom box:
  `title-border-side-by-side.png`. Fewer samples were rejected (42 dB).
- Queued job: the hero was killed at 46 s with 5 frames on disk, taken up
  again by itself and finished at 353 s, with three other pieces and the
  test suite running beside it (before: 938 s). Frames:
  `title-set-frames.png`.
- All four pieces laid on an 18 s 1920x1080 clip at 0, 6, 11.4 and 14.9 s;
  the hit at 11.8 s reads -17 dB against silence before it.
- Real face measure: two different people side by side pass; one person
  twice in place of the two fails.

### Limits and what was not checked

- The measure needs a face the detector finds: near frontal, not tiny, not
  covered. Seven stills a shot. Only the largest faces, as many as sheets,
  are compared. A person never seen is not judged. It tells identity only:
  not expression, hands or movement, and close lookalikes can pass. A
  spoken shot still compares the speaker alone. No generated footage was
  measured.
- A whole film ran through the flow with the real title and sound steps and
  only the paid makers faked (platform youtube): run 1 held with 0 shot
  calls, run 9 delivered 1920x1080, 11 s, with 2 shot calls in all, hero at
  4.5 s, closing card at 8 s, the hit laid at 5 s. The first try held after
  payment and bought both shots twice (a kept shot is reused 4 times); that
  is mended. The writer's use of the field was not tried with a real
  model.
- A card or closing card is not held for Blender; they need Chromium.
- A render left by an older `hero.py` would reuse its frames.

## Round four: a rerun buys nothing (24 December 2026)

- A paid answer is reused for as long as its inputs are unchanged, however
  many runs (the four-reuse cap is gone). A new purchase names what changed
  (`changed` on the film's paid-calls record). An ask already bought whose
  kept answer is gone holds the film. A film held for a face keeps its takes
  and buys nothing on a rerun. Tests: `tools/audit-genfilm-paid.test.mjs`
  (six reruns, stand-in makers); "an answer that never passes is not kept for
  ever" is replaced there, its name saying so.
- **One rule still buys on a rerun:** a shot the realism judge refuses is made
  again on the next run (4zj), and again after every new refusal
  (`tools/social-genfilm-refused.test.mjs`, "bought anew each time"). It was
  not changed: that needs the lead's or owner's word.
- The two "real-tool cases" failed only because this container lacked
  `espeak-ng` (`spawnSync espeak-ng ENOENT`), which CI installs
  (`.github/actions/checks-setup`). With it: 23 pass, 1 skipped (captions
  libraries absent).

## Round five: 4zj as the lead decided it (24 December 2026)

A refused shot is made once more on the same inputs. Refused again, nothing
more is bought on them: the director's seat is told both takes' faults and
rewrites the shot or picks the other model (5av), twice at most; then another
planned shot of the same beat serves it; with none, the film is held. Every
purchase and its reason is on the paid-calls record
(`tools/lib/social-genfilm-mend.mjs`). "A silent shot refused twice is bought
anew each time" is replaced in `tools/social-genfilm-refused.test.mjs`.
Limits: the director mends the scene or the model, not the cast sheet; the
director seat was run with stand-ins only (no paid or real model call).

Live run (real join and probe, stand-in paid makers, judge and director;
the real director seat counts as a paid call, so it was not asked):
run 1 bought s1 and s2 and held; run 2 remade s2, asked the director once
and delivered 1920x1080, 11029 ms; runs 3 to 8 bought nothing. The first
such run found that a remade take with identical bytes was never counted as
the second refusal, so it was bought on every run; fixed and tested.
