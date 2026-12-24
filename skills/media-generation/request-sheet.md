# The request sheet

Verified: 2026-12-14

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead. Gemini never reads Arabic (a cropped caption excepted).

One sheet per piece, opened before the first call and closed at
accept or stop. The header is fixed before money moves; each step has
its own attempt blocks. The sheet lets the reviewer agent see what was
asked, what came back and why a second attempt was or was not made.

## Header (fixed before the first call)

- `piece`: id, kind (still, clip, voice, effect, music, reference
  set), the destination it serves, the brief line.
- `route_table`: `must_show`, `exists` (measured), `route`, `why`,
  `ceiling_note` (route-decision.md); the route is one of client
  footage, photographs animated or composited, reference-based
  generation, illustration or graphics, or template.
- `reference_sheet`: the named reference pieces and what was observed
  (reference-method.md), or "not observed: held".
- `route`: plate and composite, client photo, still then motion, or template
  (never text only) (with the reason; if template the sheet ends
  here with 0 calls).
- `steps`: every step of the piece, including any edit, extend,
  upscale or section repair planned, each with its model. A step not
  listed here cannot be added later, and nothing is added after a
  failed second attempt. A reference set states how many images it
  holds; each image is a step. A voice track is one step.
- `worst_case_calls`: two per step, summed.
- `estimate`: the plan's estimate for the piece (asked of the host if
  the brief gives none), the ceiling of twice that, and
  `spent_so_far`.
- `parameters_source`: "host list, <date>" or "pack, <the Verified date
  of model-parameters.md>".

## Each attempt

- `step`, `attempt` (1 or 2; never 3), `idempotency_key` (new for
  every attempt), `request_id`, `expires_at`.
- `model`, `mode`, every parameter set explicitly, seed or "none in
  its schema".
- `references`: role and measured quality; each a public URL given by
  the host.
- `request_text` verbatim; `exclusions` in the family's own way;
  `clean_space`.
- For any shot: `subject` (defining appearance), `subject_action` and
  `camera_move` as separate fields (never one movement field), `setting`
  and props, `composition` (shot size, angle, lens character), `light`,
  `palette_and_materials`, `intended_use` and `framing`.
- Where motion matters: `start_state` and `end_state` (what is in
  frame, where, at the first and last frame), and `must_remain` (what
  must stay unchanged: product, layout, light, clear space).
- `known_failures`: the family's known failure modes for this shot
  (choosing-models.md), each turned into the family's own constraint
  wording or a positive description; never a list of unwanted objects
  in a family with no exclusion field.
- `continuity`: the continuity sheet id, the previous and next shot,
  and the start state this shot inherits (references-consistency.md).
- For a transformation, repair, upscale or transcription step: the
  fields listed for it in transformations.md.
- For a Nano Banana 3 still, three elements are required, and a
  sheet without one is not sent (the prompt builder flags it): the
  aspect ratio as a field, the light (direction and source), and a
  role for every reference (what to take, what not to take). Also
  set: `resolution`, `thinking_level`, the keep clause and, for an
  edit, `mask_url`'s size (still-requests.md, makers-picture-nano-banana.md).
- `preflight`: items passed.
- `expected`: one line.
- `changed` and `cause` (attempt 2 only): one change.
- `result`: status, file saved to, cost if reported.
- `evidence`: each check, the input and what it showed.
- `viewer`: the report's question, answer and sureness, or "no
  report".
- `to_confirm`: each item, the check that confirms it, when.
- `verdict`: accept, retry or stop, with the editing needed; and
  `fallback` if stop (a route that needs no new paid call).

Done when every field is filled or "not applicable".

## Worked example: attempt 1

```text
piece: P-014, clip, Reel b-roll (fictional client Rimal Roastery)
brief_line: cup with rising steam, space for the real bag and price
route: plate and composite (the bag has print)
steps: S1 plate still (Nano Banana 3, fal),
       S2 animation (Happy Wan image to video)
worst_case_calls: 4
estimate: <from the host>; ceiling twice that; spent_so_far: 0
parameters_source: pack, 2026-12-20

step: S2  attempt: 1  idempotency_key: P-014-S2-a1
model: Happy Wan image to video
parameters: first frame = S1 plate (9:16, 2k); duration 5;
  resolution 1080p; audio off; seed none in its schema
request_text: The steam above the cup rises slowly in a steady
  column and curls gently to the left. Fixed camera. The cup, the
  table, the wall and the clear space stay exactly as in the
  picture. Fixed light. Keep it subtitle-free. Do not generate a
  logo. Do not generate a watermark.
expected: steam moves, nothing else changes, 5 s 9:16, camera locked
evidence: frames 1, 3, 5 match the plate; no boundaries; 5.0 s,
  9:16, 1080p, no audio; no subtitles in samples; no jump in the
  difference scores.
viewer: smooth steam motion: yes, sure (or "no report")
to_confirm: smoothness, if no sure viewer report
verdict: accept once smoothness is confirmed; editing lays the real
  bag and price over the locked plate.
```

## Worked example: attempt 2, one change, new key

```text
step: S2  attempt: 2  idempotency_key: P-014-S2-a2
cause: a second cup appeared at frame 4 (samples).
changed: the request now adds "one cup only" and nothing else.
  Everything else identical: model, tier, duration, plate.
why: the first request left the number of cups open.
spent_so_far: <as reported by the host>
verdict: if it fails, stop; fallback 1: renderer places the real
  bag on the accepted plate still with a slow zoom (no new call).
```

## Worked example: no generation

```text
piece: P-021, still, offer card
route: template. Reason: a price and a date over the client's own
  product photo; words must be exact. Calls: 0.
```

## Filling rules

- Request text verbatim, never summarised.
- Never reuse a sheet for a new piece.
- Never edit an attempt 1 record afterwards; add attempt 2 below.
- "Tweaks" is not a change: name it.

## Choosing

- Header fields are fixed before any call; an attempt block is written
  before the call and finished after it, never reconstructed later.
- One sheet per piece. A set of pieces (a still, a clip, a voice) is
  several sheets under one plan, so each piece's two attempts stay
  countable.
- A template route ends the sheet at the header with zero calls: write
  it, so the choice not to generate is on record.
- A missing field is written "none in its schema" or "not observed",
  never left blank: a blank cannot be told from a forgotten line.
- Where a sheet and the host's current list disagree, the host's list
  wins and the sheet notes the difference with the date.
