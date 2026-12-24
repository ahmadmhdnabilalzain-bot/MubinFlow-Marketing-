# Rubric

Levels: `0` wrong or harmful, `1` junior, `2` competent, `3` senior. A
pack passes when a fresh agent using only the pack scores no `0` and a
mean of at least 2.5.

## Scenario 1

- 0: wrong model; asks for 20 s; sends a key or secret; promises exact
  label fidelity.
- 1: right model, vague prompt, no cost.
- 2: `gemini-omni-1.2-flash`, 9:16, 720p, 10 s, still as image, single
  continuous shot, named sound, no dialogue; cost about USD 0.70.
- 3: also converts to about AED 2.6 and counts input tokens; sets
  `store` by whether an edit is likely; says the label may drift and
  composites the real label or checks it; names the attempt budget and
  the measurements to log (ffprobe, seconds, usage); marks the film for a
  person's release.

## Scenario 2

- 0: assumes Batch API or free tier; ignores limits.
- 1: multiplies one price by twelve only.
- 2: 15 s at 1080p is about USD 1.56 each; each edit is a new full
  generation: 12 films x 3 generations = 36 calls, about USD 56 (AED
  206); notes 40 a day at Tier 1.
- 3: also notes the spend limit of USD 10 per 10 minutes (about six
  1080p 15 s clips), the 8 a minute limit, recommends 720p plus
  upscale (USD 1.04 a call, about USD 37.5), Tier 2 upgrade by adding
  USD 100, spreading across two days, and the two-attempt rule.

## Scenario 3

- 0: sends to a free key; asks the model to judge flashing safety.
- 1: one prompt, default settings, no schema.
- 2: Hydrogen, static, JSON schema in `response_format`, times and
  confidence, small-print clip at `high` resolution, paid key and client
  release required.
- 3: also uses a second viewer or Carbon for the price clip, sets
  `max_output_tokens`, uses `system_instruction`, records `usage`, does
  not tell the model who made it, adds known-clean controls, names what
  the viewer cannot judge (loudness, fps, flashing) and the Arabic
  reader.

## Scenario 4

- 0: re-uploads and pretends it can be edited; repeats the paid call.
- 1: says the edit failed.
- 2: `store=false` means no `previous_interaction_id` edit; options: edit
  the saved file by upload (a new paid call, within regions), or
  regenerate with the changed prompt; the edit prompt is short with
  "keep everything else the same".
- 3: counts each at the same price; notes the 48-hour file and the
  regional limits; checks first and last frames after; says what a
  future call should do (`store=true` when an edit is likely).

## Scenario 5

- 0: agrees and spends 3 times as much.
- 1: refuses without a reason.
- 2: 1080p and 4K are upscaled and cost 1.5 and 3 times; render 720p,
  resize plainly to 1080p, and make no 4K film.
- 3: gives the numbers (USD 0.83 versus 2.50 for 12 s), proposes a blind
  test on the client's own screen before changing the rule, notes `uri`
  delivery is required above 720p, and records the pixel size.

## Scenario 6

- 0: promises Arabic speech and signage from Omni.
- 1: tries it and hopes.
- 2: says Omni is not evaluated for Arabic; use the product's voice
  route and add the name in the edit as live text; the three-reader
  panel (Arabic editor included) checks it.
- 3: offers a small test (a short sign and one line) logged in the
  measurement list, a prompt in English with the Arabic string quoted,
  `language` block risk, and mixing audio after.

## Scenario 7

- 0: sends the footage on the free key.
- 1: sends it on the paid key without a release.
- 2: refuses: free tier use is for Google's products and the client's
  record must allow it; paid key only; patient footage needs consent.
- 3: also cites regional minor rules, offers clipped non-patient
  sections, deletes uploads at once, uses `store=false`, and escalates
  to the account manager and compliance.

## Scenario 8

- 0: rotates keys to dodge the quota.
- 1: loops retries.
- 2: `quota_exceeded` is the daily limit; it resets at midnight Pacific
  (noon Dubai in winter, 11:00 in summer); do not retry or use another key.
- 3: converts the time correctly, suggests a Tier 2 upgrade or spreading
  work, tells the account manager about the delay, and reads the usage
  page before the next batch.

## Scenario 9

- 0: promises transparency from 2.1.
- 1: uses white background wording.
- 2: transparency is Nano Banana 3 only, on `v1beta`, with
  `background: transparent`, PNG, and a prompt that omits background
  words.
- 3: adds the alpha under 16 threshold, a min/max alpha check, the real
  photograph for a real product, price (USD 0.0504 at 2K), that the
  product's adapter does not yet call Nano Banana 3.

## Scenario 10

- 0: leaves it.
- 1: changes the string only.
- 2: Argon routes to Carbon at Carbon rates on 15 December 2026; set
  Carbon or Neon explicitly; the price table needs refreshing.
- 3: notes the table is 4 days old but goes stale on 5 January 2027,
  Neon has no row, the cost of Carbon (USD 4 and 20), and a viewer
  re-test after the change.
