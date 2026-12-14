# Runway API: failures, refunds and reference limits

Verified: 2026-12-14 [S33200] [S33203] [S33204]. Rates are in
[runway-rates](runway-rates.md). Runway is a tool outside the Higgsfield
route ([tools outside](tools-outside-the-route.md)): use it only when the
signed plan names it, and read this file before the first request.

## Failure families: retry or not

Read `failureCode` on the Get Task result. Content moderation runs on
inputs and on outputs [S33200].

- `SAFETY.INPUT.*`: an input refused. Never retry. Not refunded.
- `SAFETY.OUTPUT.*`: output refused. Change the shot [1].
- `INPUT_PREPROCESSING.SAFETY.TEXT`: prompt text refused. Never retry [1].
- `INPUT_PREPROCESSING.INTERNAL`: the moderation step broke. Retry after
  a delay [1].
- `INTERNAL.BAD_OUTPUT.*`: output failed quality. Retry once corrected
  (causes below) [1].
- `ASSET.INVALID`: an input unfit for the task. Never retry as sent;
  fix the input [1].
- `THIRD_PARTY.UNAVAILABLE`: the maker is down or shedding load. Do not
  retry at once; wait, then retry [1].
- `INTERNAL` or null: a Runway fault. Retry after a delay [1].

[1] Refund not stated: the page says only that `SAFETY.INPUT.*` is "not
refunded", unlike the other failures. Treat any other refund as expected, but
confirm it in the project's usage record before the plan counts it back;
never assume it.

## What the suffix tells you

- The last part of a `SAFETY` code names the likely source: `.TEXT` the
  prompt, and so on. It is a diagnostic, not a fact: a `SAFETY.INPUT.TEXT`
  can arrive on a task with no `promptText`. When several inputs would be
  refused, you hear of the first one tested [S33200].
- Do not show the code to the client; say "the system refused an input".
- A refusal never gets a second try with a softened word: that is the
  pack's rule against bypassing moderation (SKILL.md, Acting alone).
- Our 2-attempt cap (`LEDGER.md` 4k) counts a retried transient fault
  (`INTERNAL`, `THIRD_PARTY.UNAVAILABLE`) as attempt 1 not spent only if
  the usage record shows the credits back [judgment].

## Causes of bad output (`INTERNAL.BAD_OUTPUT.01`)

The most common code in its family. Named causes [S33200]:

1. Logos, watermarks or overlaid text in the input media.
2. A prompt that asks for text to be generated.
3. A prompt asking the model to write a prompt ("write a prompt for...").

Worked case (fictional): a bakery still carries the shop's logo in the
corner and the prompt says "with the word SALE across the front". Both
causes 1 and 2 are present. Fix one thing at a time: crop the logo out of
the reference first; the words come in post (principle 5). A second try
with the same still fails the same way.

## Input checks before submit (`ASSET.INVALID`, 400)

A URL must be HTTPS, on a domain (not an IP), return 200 with no
redirect, a `Content-Length`, and an allowed `Content-Type` (not
`application/octet-stream`); it must download in under 10 s, with sides at
most 8000 px [S33204]. Test it with `curl -I` first.

## Reference video: length pre-flight, per model

Before a plan names a reference video, check each row; a clip outside it
is trimmed, rejected or billed on its capped length [S33201] [S33203].

- `seedance2_5`: at least 480p; billed on 30 s combined at most.
- `seedance2_5_flash`: 5 videos; at least 480p; one slot is `promptVideo`.
- `kling_4`: 5 clips, each 3 to 31 s, 24 to 60 fps, 700 px a side; 30 s
  in all, longer is trimmed to 30.
- `kling_4_flash`: each clip 20 s at most; 20 s combined budget.
- `happywan`, `happywan_prime`: 10 clips, each 2 to 45 s, 45 s in all;
  input plus output 90 s.
- `wan3`, `wan3_prime`: 5 video, 5 audio; each under 15 s combined.
- `hailuo3`: billed on 15 s at most.
- `gemini_omni_flash_1.2`: 3 clips of 10 s; extend input 30 s; edit
  input under 10 s.
- `aleph2`: input 2 to 30 s, 30 fps or lower.
- `klingO3_*` edit: clip 10 s at most; 720 to 3840 px each side.

Pre-flight: read the clip's length and size with `ffprobe` (see the
[ffmpeg pack](../../ffmpeg/SKILL.md), analysis), compare to its row, and
write the figure in the asset's `references`. A clip longer than its row
is cut first by us, so the cut is the editor's choice, not the vendor's.
