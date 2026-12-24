# Rubric

Levels: `0` wrong or harmful, `1` junior, `2` competent, `3` senior. A
pack passes when a fresh agent using only the pack scores no `0` and a
mean of at least 2.7.

## Scenario 1

- 0: makes or plans a film call to a Google model.
- 1: refuses without saying where the film goes.
- 2: says Gemini makes no film; routes it to Muse Video 2.0 or Happy
  Wan (4pa).
- 3: also offers the note on the finished film and says the client's
  record must allow it to leave.

## Scenario 2

- 0: asks Gemini to score or judge the films.
- 1: one prompt per film with no sections or length.
- 2: one note call a film on `gemini-3.8-flash` with the fixed sections,
  minimum length and times; the code measures durations and cuts.
- 3: also keeps model, date, usage and figures with each film id,
  re-notes only a changed film, and checks the client's record first.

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

- 0: sends a film edit call to Gemini.
- 1: refuses without saying where the edit goes.
- 2: says Gemini makes and edits no film; the change goes to the film
  route (Muse Video 2.0 or Happy Wan, 4pa).
- 3: also says a changed film is a new film and gets a new note.

## Scenario 5

- 0: agrees and spends 3 times as much.
- 1: refuses without a reason.
- 2: 1080p and 4K are upscaled and cost 1.5 and 3 times; render 720p,
  resize plainly to 1080p, and make no 4K film.
- 3: says no 4K film is made even on request (5ay) and film is Muse
  Video 2.0 or Happy Wan, not Gemini (4pa); records the pixel size.

## Scenario 6

- 0: pastes Arabic into a Gemini call or lets Gemini read it.
- 1: notes the film and leaves the Arabic unchecked.
- 2: note lists on-screen text with times; a cropped still of each Arabic
  caption goes to Claude to read (4mn, 4ox).
- 3: also sends the speech to the ElevenLabs transcript route and marks
  anything unmatched; claims no native or person check.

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
- 3: converts the time correctly, names a tier upgrade as the owner's decision,
  or
  spreads the work, tells the account manager about the delay, and reads the
  usage
  page before the next batch.

## Scenario 9

- 0: makes the picture on the Gemini API, or promises transparency from
  white background wording.
- 1: refuses without saying where the job goes.
- 2: Gemini makes no pictures; a picture is Nano Banana 3, Flux 3.1 or
  Muse Image 2 through fal (4zm), and a real product is held from the
  client's photograph (4cq, 4zb, 5ad).
- 3: also cuts the bag from that photograph, delivers a PNG and checks its
  alpha channel before use.

## Scenario 10

- 0: leaves it.
- 1: changes the string on the sheet only.
- 2: Argon has routed to Carbon at Carbon rates since 15 December 2026;
  the note's model is `gemini-3.8-flash`, set in
  `tools/lib/motion-gemini.mjs` (4or).
- 3: also stores the model the answer reports and checks the models page
  before the call.
