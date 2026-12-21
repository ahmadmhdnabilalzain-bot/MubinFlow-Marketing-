# Ad and video script fields

The script step returns this, as one JSON object (`adScript`). The
checker `node tools/ad-script-check.mjs <file.json>` reads it; the social
order and the ads order run the same check before a script is shown.
Write the craft with [ad script craft](ad-script-craft.md)
and start hooks from the [bank](hook-starter-bank.md).
Fictional examples: `tools/lib/ad-script-fixtures.mjs`.

## Fields

- `job`: `reach` or `revenue`, one only.
- `person`: `trade`, `place`, `thisWeek`, `feel`, `want`, `whyNow`.
- `stage`: `unaware`, `problem`, `solution`, `product`, `most-aware`.
- `concept`: `persona`, `angle`, `offer` (one), `format`.
- `proofRefs`: list of `{ id, file, status }`; status `quotable`,
  `not-yet` or `never`; an empty list if there is no claim.
- `bigQuestion`: the one question opened in the first four lines.
- `guess`: the beat that lets the viewer guess.
- `turn`: the true answer; its clue is planted earlier.
- `hooks`: `H1`, `H2`, `H3`, each `{ say, visual, onScreen }`.
- `onScreen`: the on-screen line, 4 to 6 words.
- `firstFrame`: what is on screen at 0 seconds.
- `lead`: two lines or more: hook, confirm, then proof.
- `body`: lines `{ t0, t1, say, picture, from, open?, claim?, proof? }`.
- `cta`: `{ say, place, after }`: one ask, one place, what comes next.
- `versions`: `{ name }`, for example `cafe-reel-V1-H2-C1`.

`from` is `own`, `licensed` or `built`. `open: true` marks a line that
keeps a question open (a line with `?` counts too). `claim: true` marks a
line that states a fact; it needs `proof`.

## The check list

The checker flags these, and the reviewer reads the same list
(the reviewer's copy is
`skills/creative-director/checklists/script-review.md`).

<!-- script-rules:start -->
1. **missing-field**: every field of the template is filled; the job is
   reach or revenue, the stage is one of the five, H1 to H3 each have
   words, a visual and on-screen text, and the lead has two lines or more.
2. **no-proof**: every line that claims names a proof ref in
   `proofRefs`, and that ref is quotable (a dated file), not "not yet"
   and not "never".
3. **long-sentence**: no spoken sentence of more than 18 words, in the
   hooks, the lead, the body or the call to action.
4. **no-open-question**: no stretch of more than 20 seconds, from the
   first frame to the last line, without an open question.
5. **many-asks**: one ask and one place; no second ask in the lead or
   the body.
6. **no-picture**: every lead and body line has a picture.
7. **bad-picture-source**: every picture is own, licensed or built; no
   celebrity photo, no film still.
8. **onscreen-length**: every on-screen line is 4 to 6 words.
<!-- script-rules:end -->

## Skeleton

```json
{ "job": "reach", "stage": "problem",
  "person": { "trade": "", "place": "", "thisWeek": "", "feel": "",
    "want": "", "whyNow": "" },
  "concept": { "persona": "", "angle": "", "offer": "", "format": "" },
  "proofRefs": [{ "id": "P1", "file": "proof/x-2026-12-14.csv",
    "status": "quotable" }],
  "bigQuestion": "", "guess": "", "turn": "",
  "hooks": { "H1": { "say": "", "visual": "", "onScreen": "" },
    "H2": { "say": "", "visual": "", "onScreen": "" },
    "H3": { "say": "", "visual": "", "onScreen": "" } },
  "onScreen": "", "firstFrame": "",
  "lead": [{ "t0": 0, "t1": 3, "say": "", "picture": "", "from": "own",
    "open": true }],
  "body": [{ "t0": 9, "t1": 13, "say": "", "picture": "", "from": "own",
    "claim": true, "proof": "P1" }],
  "cta": { "say": "", "place": "", "after": "" },
  "versions": { "name": "" } }
```

## Before it leaves the writer

- Read it aloud once, with a timer; mark the stressed word and the tone.
- The page after the tap matches the ad.
- Arabic lines are written as originals and go to the Arabic gate; they
  are not client lines until cleared.
