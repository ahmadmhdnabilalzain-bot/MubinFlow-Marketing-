# The request sheet

One sheet per component, opened before the first attempt and closed
at accept or stop. The sheet is the record that lets the engine and
the operator see what was asked, what came back and why a second
attempt was or was not made.

## Fields

- `component`: id, kind (still, clip, voice, effect, music), piece
  and destination it serves.
- `brief_line`: the sentence of the brief this serves.
- `route`: client photo, still then motion, text only, or template
  (with the reason; if template, the sheet ends here).
- `model` and `mode`: the family, the workflow or endpoint path, and
  the page tag read.
- `references`: each URL or file id, its role, its measured quality.
- `request_text`: the exact text sent.
- `parameters`: size or resolution, aspect ratio, length, sound
  flag, seed (where the model has one), voice id and settings.
- `exclusions`: what must not appear.
- `clean_space`: where the renderer will place words.
- `preflight`: items passed, with any "not applicable" reasons.
- `attempt`: 1 or 2. Never 3.
- `idempotency_key` and `request_id`.
- `changed`: for attempt 2, the single thing changed and why.
- `cause`: failure cause from second-attempt.md.
- `result`: provider status, file id, saved location.
- `evidence`: for each check, the input and what it showed.
- `verdict`: accept, retry, or stop; with the editing needed.
- `fallback`: if stop, the route taken.

Done when every field is filled or marked "not applicable".

## Worked example: attempt 1 and accept (fictional client Rimal Roastery)

```text
component: C-014, clip, Reel hook, Instagram 9:16
brief_line: Show the 250 g bag with steam, 5 seconds.
route: still then motion. Reason: real product; the accepted
  still S-009 exists.
model: Seedance 2.0 image to video
  (/bytedance/seedance-2.0/image-to-video); page read today.
mode: image to video, resolution 720p, duration 5.
references:
  image_url = S-009 (9:16, bag fills 60 per cent, sharp,
  measured 1080x1920).
request_text: The steam above the cup rises slowly and curls to
  the left. The camera pushes in very slightly toward the bag. The
  bag, its printed design and its position stay exactly as in the
  picture. Fixed light.
exclusions: any new object, hand, text, logo, watermark.
clean_space: upper third plain (renderer places the price).
parameters: aspect follows image; generate_audio false.
preflight: 22 of 22 pass (item 9: reference measured).
attempt: 1
idempotency_key: C-014-a1
request_id: (from the provider)
result: completed; saved as C-014-a1.mp4
evidence:
  - frames 1, 3, 5 vs S-009: bag shape and band position match.
  - shot boundaries: none.
  - technical: 5.0 s, 9:16, 720p, audio track absent.
  - text check: none in any frame.
verdict: accept. Editing: overlay price in renderer; trim 0.2 s.
```

## Worked example: attempt 2 with the single change

```text
component: C-015, clip, product orbit, 6 s, 9:16
attempt: 2
cause: product drifted: the print band slid in frames 4 and 5.
  The camera orbit was too large (a big move on a pack with print).
changed: camera move only: from "orbit" to "very slight push in".
  Everything else the same (model, mode, still, seed none,
  length 6 seconds, aspect, exclusions).
why: the Seedance guide asks for one slow camera move, and a
  small move keeps the pack's print stable.
verdict after judging: accept. If it fails: stop, template render
  with the real photo and a slow zoom, client told: "built from your
  own photograph".
```

## Worked example: no generation

```text
component: C-021, still, offer card
route: template. Reason: the piece is a price and a date over the
  client's own product photo; words must be exact; renderer does
  it. No request is sent. Attempts used: 0.
```

## Filling rules

- Write the request text verbatim, not as a summary.
- Never reuse a sheet for a new component.
- Never edit an attempt 1 record after the fact; add attempt 2 below.
- A change recorded as "tweaks" is not a single change: name it.
