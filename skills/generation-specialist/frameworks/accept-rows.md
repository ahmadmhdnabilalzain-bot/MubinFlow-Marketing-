# Accept rows: checks a reviewer can pass or fail

Verified: 2026-12-06

Use when writing `accept` for an asset. A row is a promise the maker makes
before the attempt and the `quality-reviewer` tests after it. At least three
per asset; the reviewer can refuse only against a row or a brief line, so a
missing row is a fault of the plan, not of the reviewer [judgment].

## What makes a row good

1. One thing looked at, one pass condition: "the label equals the client's
   photograph at 0 seconds and at the last frame" passes or fails.
2. It names its evidence: a frame, a time range, the transcript, the
   measured loudness, the client's photo, the brand sheet.
3. It could fail: a row that no result could fail ("good quality") is
   noise.
4. It is in the reviewer's reach: what a model reader can see or hear, or
   what the host's analysis gives (frames, shot boundaries, transcript,
   loudness).
   What no measure can show is confirmed by the client (see
   `media-generation`).
5. It covers the brief's line, the faults of this subject, and the cultural
   fit: one row from each group.

## The groups

- **The brief:** the shot shows what the plan said: the action, the count of
  people, the setting, the ending state.
- **Truth:** the product equals the reference (shape, colour, label at the
  first and last frame); the place is the place; the person is the consented
  one or the invented one, the same in each shot.
- **Faults:** the catalogue's entries that the shot risked: hands, text,
  drift, duplication, physics, sound.
- **Fit:** dress, gesture, setting and tone right for the Emirates and the
  brand ([dress, settings and gestures](emirates-dress-settings.md)).
- **Delivery:** the aspect ratio, resolution, length and audio as set in
  `settings`; a clean area where the words go.

## Examples, by kind

Picture (the tin on a stone counter):
- Tin shape, lid and label equal the client's photograph [S11].
- The top third is plain and empty, no text anywhere in the frame.
- One cup only, handle to the right, no steam; light from the left.

Film from a still (a push-in on the tin):
- Frame 0 equals the accepted still; the tin is unchanged at the last frame.
- The only movements: the camera's slow push-in and steam; nothing else.
- Ends held for at least 0.5 second on the stated composition; no text.

Film from words (a morning on a Dubai balcony):
- One person at most, seen from behind; no fingers visible.
- The beat order: coffee poured, cup lifted, view; all three present.
- No subtitles or lettering; ambient sound only, no speech, no music.

Voice:
- The transcript equals the script word for word, figures as written.
- No clipping; pace within the brief's range; the dialect as named.
- Names and brand read as the `arabic-brand-sheet` says.

Speech to camera:
- The transcript of the clip equals the script; lips close on b, p, m.
- The face at the first and last second is the same person.
- Dress as specified; no second voice; no on-screen text.

## Standing rows for a shot that goes into a live cut

Add to every generated shot placed beside live footage:
- A blind model viewer looks at the shot in the cut at full speed, beside its
  neighbours (the agent cannot watch motion): same light direction,
  grain and speed; owner the Film Editor.
- Audio-off test: the shot still reads with the sound muted; and its
  sound, if any, is replaced by the Sound Designer's ambience.

## A pass rule on a small sample

A rule such as "five of six shots pass" supports a small claim only: see
[how much can a small test show](../playbooks/choose-the-model.md)
for the interval, and state the claim as "passed this sample".

## Mistakes

- Taste rows ("elegant"): turn into a visible cause: "one light source, no
  clutter, three colours at most".
- A row about the model's name or settings: the reviewer cannot see it.
- Five rows that all test the same fault.
- A row that tests brand colour on a generated frame: the grade owns it.
- Rows that the maker can pass by luck on a draft but not on the final: test
  rows on the final tier.
- No row for sound on a film with audio on.

## Platform edits after generation

Meta Advantage+ translation and uncrop change a finished picture. Each
needs an Arabic review gate (platform-specs ads/meta-advantage-
creative.md).

## Worked mini-example

Asset: still `rr-still-1`, the tin on a counter. Rows: (1) label and lid
equal the client's photo 1; (2) top third empty and text-free; (3) one cup,
handle right; (4) light from the left, one soft shadow right. Result: the
label's second line is smeared. Refusal row: (1). Cause class: model limit on
small print. Action: composite the real label (see [composite or
generate](../playbooks/composite-or-generate.md)); one attempt left unused.

## Choosing

Pick the kind of row by what can be checked and by whom:

- A thing a frame shows (label, colour, count): a frame-evidence row,
  with the time stamp. Cheapest and most reliable.
- Sound, loudness, a transcript: a measured row from the host's
  analysis; name the number.
- Culture, dress, a claim: a cultural-fit row, owned by the plan and
  not left to the reviewer's taste.
- Feel, "looks premium": not a row. Rewrite it as a visible condition
  or leave it to the client's confirmation.
- A shot going into a live cut: add the standing rows (edge frames,
  match to neighbours).
- Near alternative: one row per brief line. Right for short pieces;
  for a long film, group rows per shot, or the review never ends.

## Decision rule

Write the row before the attempt. If no result could fail it, delete
it. If a brief line has no row, the plan is at fault, not the
reviewer.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Errors: 400 fix the request; 401 stop; 403 balance; 404 not found for the
  account; 409 still running; 422 validation or key reuse; 423 model blocked;
  429 wait Retry-After; 500 and 503 retry with backoff and jitter. Poll from 2
  s up to 10 s with a total deadline; keep the X-Correlation-ID with the
  request_id [S16403].
- Billing: only successful requests are charged; failed and nsfw are not, and
  a reserved amount is refunded. Cancel works only while every job is queued,
  and is refunded. Funds added to the balance expire one year later. Estimate
  with the same parameters first [S16401].
- Retention: files are kept seven days after the request ends; Hf-Expires-
  After (one hour or more) shortens it; DELETE removes a finished request's
  files and prompt at once, a running one returns 409; billing records stay
  [S16401]. Download what must last.
