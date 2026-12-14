# Music and licensing

Verified: 2026-12-07

Read when choosing the route for a film's music. The law of music in
the UAE is in [compliance](../../compliance/SKILL.md); music editing is
in [video-editing](../../video-editing/SKILL.md). This file holds the
routes and what the vendor's own terms allow.

## The routes

1. **A track the client already holds** with a written licence naming
   channels and territory. Safest; the least control over length.
2. **A licensed library or the platform's commercial library.** Check
   that the licence covers paid use for a brand, the channel and the
   country; keep the licence line.
3. **A generated track** from Eleven Music. Control over length, mood
   and structure; its rights depend on the plan (below).
4. **A track built in code** by the sound engine: a bed and cues for
   tests. Not music a client should hear. Never ship it.
5. **A trending sound**: see the trending-sound playbook. Default
   answer for a brand account: no, unless it is in the commercial
   library.

## Generated music: what the pages say

- Models `music_v2_5` and `music_v2`; `music_v1` is the API default and
  is removed on 2027-01-31, so set `model_id` explicitly. [S1][S9]
- Length 3 seconds to 5 minutes on the product page; the API page
  allows 3,000 to 600,000 ms. Plan within 5 minutes. [S8][S9]
- A prompt of at most 4,100 characters or a composition plan, not both;
  `force_instrumental` guarantees no vocals; with v2 and v2.5 the
  section durations of a plan are always enforced. [S9]
- Audio reference: up to about 30 s to guide style, paid plans only,
  screened for copyright; it is not a remix tool. [S8]
- Output MP3 44.1 kHz 128 to 192 kbps, or WAV, on the product page; the
  API's automatic format is 48 kHz 192 kbps MP3 for v2 models. [S8][S9]
- Seed (0 to 2,147,483,647) gives similar, not identical, results and
  the API page allows it with a composition plan only, not a prompt.
  `force_instrumental` is the reverse: a prompt only. [S9] Record the
  seed, but a remake of a prompt track will not match it.

## Generated music: what the terms allow

The terms were last updated 2026-10-09. [S10] Read the plan row, not
the page's headline.

- Free to Pro plans: individuals only; Scale: individuals or entities
  with fewer than 10 employees; Business: fewer than 50; the two
  enterprise rows have no limit. [S10] Whether an agency's account on
  a client's behalf meets "individual use" is not stated: ask the
  Director before using a track in client work. [unverified]
- Media rights on every plan but the top enterprise one exclude film,
  TV, radio and studio games; "online and offline commercial use" is
  permitted otherwise. [S10] Film use (a cinema trailer, a film for
  broadcast) is allowed only on the top enterprise row. Write that
  row's name from the terms page on the day; the pack does not hold
  it. [unverified]
- Rights answer for generated music: it is a licence under the plan's
  terms, not ownership, and no clearance of any claim. On any plan
  below the top row it may be used online and in store, and not in a
  film for cinema, TV or radio. Say that, and offer a licensed
  library track or a commission for the film. [S10][judgment]
- Free plan: attribution required, no downloads. Starter: no
  streaming distribution. [S10]
- No music libraries may be built from output. [S10] Keep a track with
  the film it was made for.
- The page says the music is cleared for "nearly all commercial uses".
  [S8] That is the vendor's statement, not a guarantee of clearance for
  a given claim; do not repeat it to a client as a promise.

A written question to the collecting bodies and the per-platform
commercial-library check are in
[music clearance request](../playbooks/music-clearance-request.md).

## Licence tier for a spot that airs

The licence tier is the media a licence covers: online only,
broadcast, or all media. Ask for it by name, with the territory (the
UAE), the term, and whether both the
sync right and the master right are covered. A library licence for
"online" does not cover a TV spot; "all media includes TV" is a claim
to get in writing. Hold the TV master until the tier is written; make
a voice-and-effects master at the same time. A music cue sheet goes
with the spot. Steps and an example:
[music clearance request](../playbooks/music-clearance-request.md).

## Choosing

1. Ask what the film is for (feed, paid social, broadcast, in store).
   Broadcast, TV or radio, or in-venue play, rules out generated music
   on most plans. [S10][judgment]
2. List who holds the licence for each track and where it is kept.
   Done when the `sound-pass` has a rights row for the music.
3. Prefer instrumental under speech. Vocals compete with the voice and
   carry a rights question of their own. [judgment]
4. Check for a likeness to a known song before use: if the prompt names or
   describes a known song, change the prompt. [judgment]

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
