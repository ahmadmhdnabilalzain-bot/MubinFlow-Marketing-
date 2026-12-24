# Playbook: choose the model for a job

Verified: 2026-12-20

## Trigger

A signed `production-plan` holds a picture or a shot that is generated, and
the `generation-plan` has no `model` for it yet. Also: a refused attempt
whose cause is the model (see [after a refusal](after-a-refusal.md)).

## Inputs

`production-plan` (route and reason for the part), `creative-brief`,
`brand-guidelines`, the client's own pictures, and the model list in code
([model facts](../frameworks/model-facts.md)). Template:
[generation-plan](../templates/generation-plan.md).

## Steps

1. Write the job in one sentence with its inputs and its output: "a 9:16
   still of the real tin on a stone counter, from the client's photo" is a
   job; "a nice coffee picture" is not [judgment]. Done when the sentence names
   the kind (picture, film from a still, film from words), the inputs you
   hold and the destination's shape.
   Also ask whether a bigger size serves the piece at all: a 6 s title
   on a phone gains nothing from 4K. Write the question and the answer
   [judgment].
2. Settle the two filters first: does the job need a real product, place
   or person, and does it need exact words [judgment]? A real thing means a
   reference or a composite ([composite or generate](composite-or-generate.md));
   words mean the renderer, never the model
   ([rule](../frameworks/arabic-in-images.md)). Done when each answer is
   written.
3. Take the model the kind of job gives (table below). Done when a model
   and mode are chosen.
4. Check the contract, not the name: input type, duration, resolution,
   audio, reference capacity, last-frame support
   ([model facts](../frameworks/model-facts.md)). Done when each need of
   the job is met by a field the row lists.
5. Write `why`: the route, the one fact that decided it, its source tag and
   date. Done when a reviewer can see why without asking.
6. Name the fall-back in `risks` with the single trigger for using it:
   for pictures a changed shot, never another model. Done when `risks`
   holds it.

## Choosing

Rule (`LEDGER.md` 4zm, 4pa): pictures are Nano Banana 3, Flux 3.1 or
Muse Image 2 through fal, by the kind of picture; film is Muse Video 2.0
or Happy Wan. No other model is named in any plan.

- Layered piece (parts lifted out): Nano Banana 3 through fal. Other
  photographic stills, edits, series and transparent pieces: whichever
  of the three suits the kind of picture, at delivery size. Edits use a
  reference or the hard mask; a real product comes in as a reference or a
  composite.
- Size: a film is 1080p or 720p only, never generated or upscaled to
  4K (`LEDGER.md` 5ay). Default output is the platform's
  delivery size, e.g. 1080x1920 for Reels. Take the smallest tier that
  reaches the delivery size [judgment].
- A film shot: chosen for that shot from kept results
  (`org/film-model-results.json`), else one small test of both; no model
  is fixed to a kind of shot. Where a person's realism is not in question
  Muse Video 2 is the default ([film method](
  ../../media-generation/film-method.md)).
- Film that needs an end frame, 1080p, or more than 30 s: Happy Wan.
- A clip from an accepted still: image to video on the shot's model
  (Happy Wan when the ending is fixed by a second still).
- A model without its complete guide record makes no paid film or
  picture (5aw): write the record first or use one that has it.
- A fix to an accepted clip: video edit on the same model, with the scope
  and the content to keep.
- Vector or interface motion, walkthroughs, exact CGI: not a model; our
  code tools and Blender make them.
- Arabic or a logo in a picture: never a model
  ([rule](../frameworks/arabic-in-images.md)).
- Never use a draft, fast, lite or flash tier for a client asset.

## When a ranking is wrong for the job

Where a public board or a guide orders models, distrust it when:

1. The gap is inside the intervals: the models are tied, so choose by
   contract (inputs, references, last frame, audio).
2. The board tests text to video or text to image; your job is from a
   reference or a still, which it does not test [judgment].
3. The board does not test a real product kept true, 9:16 framing, a
   person in Emirates dress or a brand colour; those are our jobs.
4. Your own record disagrees: the share accepted at the first attempt, by
   model and kind of job, over the last 30 days with at least 10 assets
   of that model and kind, outranks the board [judgment].
5. A term rules it out (training on a client's material, no advert use).

Write the departure as: "board says X; chosen Y because rule n; evidence".

## How much can a small test show

Read for "is it reliable", a pass rate, an acceptance test on a few
shots. Use the exact (Clopper-Pearson) two-sided 95 per cent interval
for k passes in n [S135]. The table was computed with a script
that inverts the binomial tail (lower bound: chance of k or more passes
is 2.5 per cent; upper bound: chance of k or fewer is 2.5 per cent).

| n | k = n | k = n - 1 |
|----|---------|---------|
| 5 | 48 to 100 | 28 to 99 |
| 6 | 54 to 100 | 36 to 100 |
| 8 | 63 to 100 | 47 to 100 |
| 10 | 69 to 100 | 55 to 100 |
| 12 | 74 to 100 | 62 to 100 |
| 15 | 78 to 100 | 68 to 100 |
| 20 | 83 to 100 | 75 to 100 |
| 25 | 86 to 100 | 80 to 100 |
| 30 | 88 to 100 | 83 to 100 |

Values are per cent, rounded. Read: 5 of 6 passes leaves 36 per cent as
a possible true rate; a pass rule of 5 in 6 cannot exclude a poor rate.

Rules [judgment]:

1. A count whose interval still holds a poor rate supports no
   reliability claim. Enlarge the sample until the lower bound clears the
   rate the job needs, or reframe the claim: "passed this sample".
2. State the interval beside the count, never the count alone.
3. Readers that are models from one family share errors: calibrate them
   first on a set of known-bad outputs, and count how many they catch.
4. The same table serves [accept rows](../frameworks/accept-rows.md).

## Decision points

- Two film models fit: the one that serves the contract (frames,
  resolution, length), then the one the client's last accepted asset used
  (continuity). Price is never the tie-break.
- The job sits between two kinds (a product shot with a person): split it
  into two assets joined by a composite or a reference.
- No model can do it (a close hand on a fine tool, a crowd): change the
  shot ([design a shot](design-a-shot.md)); never write a hopeful prompt.

## Quality gate

Every asset has a model, a mode, a `why` with a source and a date, and a
fall-back. No `why` says only "best" or "newest".

## Output

The `model` and `why` fields of each asset row of the `generation-plan`.

## Failure modes

- Choosing by name: the famous model on a job its guide does not describe.
- Naming a model outside the three above.
- Taking a lower tier to save credits. Settings follow the job's need
  (see [settings](settings-and-cost.md)); the model never steps down.
- Choosing on a board older than the version in use.

## Effort

Ten minutes an asset when the row exists; thirty when it has not.
