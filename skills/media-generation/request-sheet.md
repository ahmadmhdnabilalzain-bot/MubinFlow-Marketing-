# The request sheet

One sheet per piece, opened before the first call and closed at
accept or stop. Each step of the piece has its own attempt blocks.
The sheet lets the operator see what was asked, what came back and
why a second attempt was or was not made.

## Fields

Piece header (before any money moves):
- `piece`: id, kind (still, clip, voice, effect, music, reference
  set), the destination it serves, the brief line.
- `route`: plate and composite, client photo, still then motion,
  text only, or template (with the reason; if template the sheet
  ends here with 0 calls).
- `steps`: the list of steps and the model of each.
- `worst_case_calls`: two per step, summed.
- `estimate`: the plan's estimate for the piece, and twice it as the
  ceiling; `spent_so_far`.
- `parameters_source`: "host list, <date>" or "pack, 2026-12-06".

Each attempt:
- `step`, `attempt` (1 or 2; never 3), `idempotency_key` (new for
  every attempt), `request_id`, `expires_at`.
- `model`, `mode`, every parameter set explicitly, seed or "none in
  its schema".
- `references` with role and measured quality; each a public URL
  from the host.
- `request_text` verbatim; `exclusions` in the family's wording;
  `clean_space`.
- `preflight`: items passed.
- `expected`: one line.
- `changed` and `cause` (attempt 2 only).
- `result`: status, file saved to, call cost if reported.
- `evidence`: each check, the input and what it showed.
- `person_to_confirm`: each item, who confirmed, when.
- `verdict`: accept, retry or stop, with the editing needed; and
  `fallback` if stop.

Done when every field is filled or "not applicable".

## Worked example: attempt 1, accepted pending a person

```text
piece: P-014, clip, Reel b-roll (fictional client Rimal Roastery)
brief_line: cup with rising steam, space for the real bag and price
route: plate and composite (the bag has print)
steps: S1 plate still (Marketing Studio Image),
       S2 animation (Seedance 2.0 image to video)
worst_case_calls: 4
estimate: <from the plan>; ceiling twice that; spent_so_far: 0
parameters_source: pack, 2026-12-06

step: S2  attempt: 1  idempotency_key: P-014-S2-a1
model: Seedance 2.0 image to video
parameters: image_url = S1 plate (9:16, 2k); duration 5;
  resolution 1080p; generate_audio false; seed none in its schema
  (master 1080 x 1920 from delivery-ceilings.md, vertical short)
request_text: The steam above the cup rises slowly in a steady
  column and curls gently to the left. The camera pushes in very
  slightly. The cup, the table, the wall and the clear space stay
  exactly as in the picture. Fixed light. Keep it subtitle-free. Do
  not generate a logo. Do not generate a watermark.
expected: steam moves, nothing else changes, 5 s 9:16
evidence: frames 1, 3, 5 match the plate; no boundaries; 5.0 s,
  9:16, 1080p, no audio; no subtitles in samples; difference scores
  show no jump.
person_to_confirm: smoothness of the steam; steady push-in
verdict: accept after a person confirms; editing adds the real bag
  and price.
```

## Worked example: attempt 2, one change, new key

```text
step: S2  attempt: 2  idempotency_key: P-014-S2-a2
cause: a second cup appeared at frame 4 (samples).
changed: the request now adds "one cup only" and nothing else.
  Everything else identical: model, tier, duration, plate.
why: the first request left the scene open about the number of
  cups.
spent_so_far: <as reported by the host>
verdict: if it fails, stop; fallback 1: renderer places the real
  bag on the accepted plate still with a slow zoom.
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
