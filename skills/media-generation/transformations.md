# Other paid steps: transformation, repair, upscale, transcription

Verified: 2026-12-14

Beyond generating a still or a clip there are kinds of paid call that
change media that already exists. Each is a step: it must be in the
sheet's header before the first call, each has two attempts at most,
and each draws on the same piece's ceiling (attempt-budget.md). None
may be added after a failure to rescue a piece. A render in code, a
crop or a real photograph usually costs nothing and is tried first.
Sizes come from the master in model-parameters.md; fields from the
host's list or that file.

## Rule for all of them

1. Ask first whether a free route does it: a crop, a render from the
   client's files, a template move, a real photograph or a new shoot
   by the client (fallbacks.md). Write the answer on the sheet.
2. The input is an accepted file. Never transform an unaccepted
   result: the cost then pays for the first step's fault.
3. State on the sheet what must remain unchanged. Transformations
   re-draw more than they are asked to, so the unchanged list is
   judged first (judging.md).
4. A transformation of a file that shows a real person needs the same
   consent as generating one (never-in-a-request.md).

## Video to video

Right step when motion or timing in an accepted clip is good and one
thing about it must change: the look, an object, the performer, or
the motion applied to a different subject. Cheaper routes: grade or
crop in the edit; a template move; a re-shoot by the client.

What the two film models offer (`generation-specialist`,
`frameworks/model-facts.md`):
- Video edit on Muse Video 2.0 or Happy Wan: a source video and the
  scope of the change, with the content to keep named. It redraws
  what it touches; the duration and the other limits come from the
  host's list.
- Video extend on either model: more seconds on one continuous scene,
  inside the model's own range.
- Restyle, motion transfer and object swap are not separate routes:
  each is a video edit with a stated scope, or a new generation.

Sheet fields: `source_file` (accepted file id), `unchanged`,
`changed`, `reference_images`, `preset_id` where required, resolution,
audio flag or the note "source audio kept".
Usual failures: the subject drifts from the references; identity or
product changes in untouched areas; audio replaced or lost; edges
and hands break around the changed object; the source's own flaws
carry through. Count: one call is one attempt of its own step.

## Background removal

Right step: almost never. A real product photograph already exists
for any product the client owns, and the renderer composites a clean
cut-out of it; that is the first route for a pack with print
(still-requests.md). Cheaper routes: ask the host for a cut-out of
the client's own photo, or the asset pipe masks it (`packages/asset-pipe`).

Providers: no background-removal endpoint was found on the
ElevenLabs pages read. An image-edit model can be
asked to replace a background, but it redraws the product, so for a
real product it is the wrong tool. [judgment] Where a real photograph
exists, write "route: real photograph; background removal: not a
paid step" and stop.

Failures when it is done: ragged or haloed edges, lost fine detail
(handles, stitching), shadows removed or invented, colour shift at
the edge. Count: a step with two attempts if it is ever declared.

## Inpainting, outpainting, generative fill, object replacement

Right step: a picture is good except one region, or the frame must
be widened, and the client's own photograph cannot be re-taken.
Cheaper routes: crop; extend the background by the renderer's fill
colour or plate; composite the real product over a new plate.

Providers: Nano Banana 3 through fal takes reference images and a
prompt, and an optional `mask_url`: a lossless black-and-white PNG
the size of the first image, white changes and black stays
[S17631] (official). Describe the region in words too; with or without
a mask the whole frame is re-rendered and the model may change more
than asked [S17633] (reported). Mask the old object with its shadow
and reflection, and keep mask edits at 2K or under [S17630] (official).
Outpainting has no named endpoint: a new aspect ratio on
an edit is a re-draw; reframing keeps the subject's size and
position by stating them [S17631] (official).
For video, object replacement is a video edit with a stated scope. For
music, inpainting of one section exists in the product [S4].

Sheet fields: `source_file`, `region` (described in words), `unchanged`
(the rest of the frame, the product, the light), `references`,
`aspect_ratio`. Usual failures: the whole frame shifts; lighting and
grain no longer match; the replaced object is the wrong scale or has
text on it; seams. Count: one edit call is one attempt.

## Upscaling

Make a still at the size needed. Upscale only a finished still, for print past
the model's largest size, last, inventing no detail; never a face or a film.
Right step only when the accepted still's print size is past the largest size
its own model makes. Cheaper and usually better: choose the right size at the
first call (model-parameters.md, sizes), and never pass the destination's
ceiling; a bigger file adds weight, not detail
(`skills/platform-specs/delivery-ceilings.md`).

Films use no generation upscaler: a 720p shot is enlarged to 1080p by
a plain resize, and only Muse Video 2.0 and Happy Wan make video (4pa,
5ay). The routes below are for print stills, under the rule above.

Providers: ElevenCreative's guide names Topaz as an app tool [S48];
it is dropped (LEDGER 4do). Use the fal upscale routes (read
2026-12-11, see `docs/benchmarks/makers/finish-upscale.md`). Happy
Wan reaches 1080p at generation and Nano Banana 3 reaches 8K, its
upsample taking 1 to 14 pictures and, for 8K, a 2K-class source
[S17631] (official); it
is unused beyond the master; a film is never upscaled past 1080p.

Sheet fields: `source_file` and its measured size, `target_size` from
the ceilings file, `factor`, `reason_no_tier_reaches_it`. Usual
failures: smeared texture, plastic faces, text and print softened or
re-drawn, flicker added in video. Count: one call is one attempt.

## Transcription as a paid step

Two cases. The product's own analysis that transcribes a result to
judge it is not a step and not an attempt (attempt-budget.md). A
transcription of a client's source audio, needed as an input (for
captions or a script), is a paid step of a text piece: declared in
the header, two attempts at most, drawing on its ceiling.

Provider: Scribe v3 lists Arabic, gives word-level timestamps,
supports up to 1,000 key terms and secondary languages for mixed
audio, and diarisation for up to 32 speakers [S7][S6][S17629]. Cheaper
route: a client-supplied script or caption file; if it exists,
transcription is not needed.

Sheet fields: `source_file`, `language`, `key_terms` (brand and
place names), `diarisation`, `timestamps`. Usual failures: names
and numbers misheard, dialect words dropped, speakers merged,
a transcript primed with key terms showing a name as written that was
said otherwise (judging.md). The viewer or reader panel confirms names.

## Failure modes

- Choosing a transformation when a crop or a photograph would do.
- Transforming an unaccepted file.
- Adding a repair step after the second attempt failed.
- Upscaling past the ceiling.
- Removing a background from a real product's photograph and
  redrawing the product.

## Choosing

- Ask the free route first: a crop, a grade, a template move or the
  client's own photograph; a paid transformation is the last route.
- One thing about an accepted clip must change (look, performer,
  motion): video to video, one call per change, with the unchanged list
  written; two changes are two steps.
- A product background: the real photograph composited; never a paid
  redraw of the product.
- A frame too small for the ceiling: choose the right tier next time;
  upscale only under the rule in "Upscaling".
- A transcript needed as an input: a client script first; Scribe v3
  only when none exists, with key terms from the brief.
- Never transform an unaccepted file, and never add a repair step after
  the second attempt of the step it repairs.
