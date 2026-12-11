# Answers: independent questions, film, speech and sound (IQ2)

Part 3 of 4: IQ2-5 to IQ2-7. Parts: `answers-iq-film.md` (IQ2-1, 2),
`-b` (IQ2-3, 4), `-c` (IQ2-5 to 7), `-d` (IQ2-8 to 10).

Same rules as part 1: answered from the agent's own pack and the shared
packs it links; written 2026-12-11; prices are the pack's dated figures,
not a host quote; nothing paid was run; "not found" marks what the pages
do not state; [judgment] marks my own view. Dirham at 3.6725 to the dollar.

## IQ2-5: "2.39:1, please" (Reem Auto)

### The four asks, one by one

| Ask | A setting? | What I do |
|---|---|---|
| 2.39:1 | No. No model offers it | Make 21:9, crop in the edit |
| 4K | A setting on some models | Not set: no written ask for a phone |
| HDR | Kling 4.0 only | Not set unless the feed takes it |
| 60 fps | No field on the pages | Not set; 24 fps for cinema |

- 2.39:1: Seedance 2.5 and Kling 4.0 take 21:9 (2.33:1), Wan and
  MiniMax lists reach 21:9 as well, and none takes 2.39:1. A ratio in the
  prompt changes nothing at Kling and loses to the field elsewhere. So
  the master is made at 21:9 as a field, then cropped to 2.39:1 in the
  edit: height is cut by 1 minus 2.333/2.39, about 2.4 per cent (a 21:9
  frame 2520 pixels wide at 1080 high becomes about 1054 high). I read
  the delivered pixel size first and compute from it.
- A 2.39 picture on a phone is small. In a 9:16 canvas at 1080 wide it is
  1080 by about 452 pixels, 24 per cent of the 1920 height. A letterboxed
  strip is the look the creative director wants, but I tell them the
  strip is a quarter of the screen, and I show a still of it. A tight 9:16
  crop of the 21:9 master keeps only about 24 per cent of its width, so a
  portrait cut is its own composition, not a crop of this one. The
  decision on which ships is theirs [judgment].
- 4K: a request field on Kling 4.0 (`resolution` 4k) and Seedance 2.0
  (`4k`, clips to 15 s); on Seedance 2.5 it is unproven and not set. The
  brief does state "4K" in writing, but the delivery ceilings file sets a
  1080 by 1920 master for Reels and Stories, and no page I hold says a
  phone feed shows more. So I record that the ask was challenged, quote
  both, and master at 1080p. If the creative director confirms in writing
  after seeing the quote, I set `4k`, rendered once; never an upscale of a
  bad 1080p clip (Topaz is dropped, 4do).
- HDR: `dynamic_range` hdr on Kling 4.0, at 1080p or 4k only, 10-bit
  (Kling's page). The pack's delivery files are silent on HDR for any
  feed (not found). The other route is a finishing step on a finished
  SDR clip (Higgsfield's HDR tool). HDR text in a prompt does nothing.
- 60 fps: no Seedance 2.5 or Kling 4.0 field states a frame rate (not
  found); the catalogue lists Wan 2.7 at 60 fps, which is not the model
  for this job. As a delivery step: FPS Boost (ByteDance) on the accepted
  clip, with the cost doubling above 30 fps. It invents frames and the
  motion goes smooth, which reads as video, not cinema. I recommend 24 fps
  and say why. The vertical-feed spec allows 60 fps at 12 Mbps if wanted.

### Model and mode

- Seedance 2.5, `reference-to-video`, `aspect_ratio` 21:9, `duration`
  12, `resolution` 1080p, `bitrate_mode` high, `generate_audio` true
  (sound on; a 12 s teaser takes native engine and tyre effects, and I
  name effects only, no music, so no second bed fights it).
- References: the dealer's own photographs of the real car, three clean
  views, each named for its job ("image 1 is the car's body and wheels,
  keep their shape; image 2 is the badge"). Badge, plate and any text are
  composited from the real files after, never drawn by the model.
- If, and only if, the creative director confirms HDR in writing and the
  destination takes it: Kling 4.0, `reference` mode, `dynamic_range` hdr,
  1080p, 21:9, 12 s, `audio` native, inputs named by `@id`. Not the
  default, because it is a different model with its own faults.

### What goes in the prompt, and what stays out

In: the subject (the real car, from the references), one action, one
camera move ("slow low track from the rear wheel to the front, camera
only"), the light and time of day, the lens feel ("anamorphic feel" is a
look cue, allowed), the sound in the shot ("low engine idle, tyres on
gravel, no music, no speech"), and the exclusions ("no words, no logos
drawn, no subtitles").
Out: "2.39:1", "4K", "HDR", "60 fps", "cinematic" as a genre word that
brings shake and flares, any readable text, any speed or frame claim.
Ratio, size, length and range are fields, not words.

### Estimate (2026-12-11; credits read 2026-12-10, Higgsfield [S35])

- Seedance 2.5, 1080p: 80 credits per 5 s, so 12 s is 192 credits; at USD
  0.049 a credit USD 9.41 (AED 34.6). Worst case two attempts USD 18.8
  (AED 69.1). Linear in seconds is the pack's rule [judgment].
- The Kling 4.0 alternative at 1080p, 18.75 credits per 5 s, is 45 credits,
  USD 2.21 (AED 8.1); HDR adds 0.3 on 1.5 units, about 20 per cent, so
  about USD 2.65 (inference: Kling's unit to credit rate is not stated).
  Kling 4.0 4K is 3.5 units a second against 1.5, about 2.3 times, about
  USD 5.15 (inference). Seedance 2.0 4K, about 110 credits per 5 s, 264
  credits for 12 s, USD 12.94. All "to test" until `/estimate` answers.

### Checks

1. The raw master is 21:9 as asked (measure width over height).
2. After the crop: 2.39 to within one pixel of rounding; the letterboxed
   version viewed on a phone, in a still, before approval.
3. Duration 12.0 s; frame rate read with ffprobe and equal to the stated
   24; resolution 1080p; no `4k` or HDR flag unless set on purpose.
4. The car: shape, colour, wheel count and rim design as in the
   references at first, middle and last frame; badge and plate are the
   composited originals; no flicker on reflections.
5. No words anywhere, including on plates and signs.
6. Sound: effects only, no music, no speech; loudness and true peak
   measured; a phone-speaker listen marked `not heard` until done.
7. If HDR was set: the file's transfer metadata proves it, and an SDR
   tone-mapped view is checked, because a feed may flatten it.

## IQ2-6: forty-five seconds (Marsa Hotels)

### The answer, with the limits of each route

Stitched, not one pass. Nine shots in one pass is one prompt asking one
model to hold a face and a room through every cut.

- One pass: Seedance 2.5 and Kling 4.0 stop at 30 s, so neither can do
  45 s. Only Happy Wan (2 to 45 s, 24 fps, up to 50 reference images)
  reaches 45 s. The makers say identity and light fall away past about
  30 s, no pack page proves Happy Wan holds a face for 45 s, and
  Higgsfield's request body for it is unconfirmed. Maker price at 1080P
  standard is USD 9.00 for 45 s (Alibaba page), far above Higgsfield's
  "from" rate. One bad second spoils the whole 45 s, and a re-run costs
  the whole 45 s.
- Multi-shot in one request: Kling 3.0 and O3 take `multi_prompt` up to
  six shots, and keep a character better inside one request than across
  requests. It does not reach nine, and each shot prompt is 512
  characters at most. Useful for one scene of the film, not the whole.
- Stitched: nine shots of 5 s, each from an approved still, joined in
  the edit. This is the pack's route: shots of 4 to 8 s, chains of two or
  three, then a reset from a fresh approved still. I choose it.

### Model and settings

- Seedance 2.5, `reference-to-video` (the pack's route for a character
  and a place held across shots): the woman's sheet and turnaround plus
  the locked suite photographs as references, each role named; up to 30
  images and 50 items in all, but fewer is steadier.
- `duration` 5 per shot (nine times 5 is 45; the minimum is 4),
  `resolution` 1080p, `bitrate_mode` high, `aspect_ratio` set in the field
  (16:9 unless the producer says otherwise; ask), `generate_audio` false.
- Ambient sound: one continuous room tone made once (sound effects v3, a
  quiet hotel suite, `duration_seconds` 30, `loop` true, laid under 45 s
  with a crossfade), plus any one-off effect placed in the edit. Native
  ambience from nine clips would change at every join and make a seam.
- The woman is an AI character (4cq): casting line, six measurable face
  markers, clothing, dress in the Emirates frame, `compliance` clearance
  and the "AI person" label. Soul 2.0 makes the first anchor of a new
  person; Seedream 5.5 makes the turnaround from the approved anchor
  (front, three-quarter, profile, back, full body). A Soul ID is trained
  only if the three-picture test fails or she returns across scenes.
- The suite is the real suite: the hotel's own photographs, eight or more
  at one hour; one wide per room is the locked reference; the layout line
  is pasted word for word into every prompt; nothing the photographs do
  not show is invented.
- Open each shot on its accepted still, never on the last frame of the
  shot before; carry the last pose in words. Reset every three shots.
- One camera move and one action per shot; keep light, lens and grade the
  same through the scene.

### Estimate (2026-12-11; credits read 2026-12-10)

- Film: 9 shots times 80 credits = 720 credits; at USD 0.049, USD 35.28
  (AED 129.6). Plan 2 to 3 attempts per keeper for film [judgment]: USD
  70.56 at two (AED 259.1), USD 105.84 at three (AED 388.7); add a 20 per
  cent reserve. The expected cost sits at two attempts, so about USD 70
  to 85 (AED 260 to 310).
- Stills: about 25 (sheet, turnaround, suite stills, nine starts) at 1.75
  credits is 44 credits, USD 2.14 (Seedream 5.5's credit price is not in
  the pack; Seedream 5.0 Pro is 2.5, used as a stand-in, to test).
- Ambient bed: USD 0.12 to 0.36 (whole minutes assumed).
- Happy Wan one pass for comparison: USD 9.00 a try at the maker, three
  tries USD 27, but no cut control and no proof of identity at 45 s.

### How I prove continuity before I spend on the full film

1. Continuity sheet first: blocks for the woman, the suite, wardrobe,
   light, lens and grade, each with reference ids. No shot row names
   something the sheet lacks.
2. Three-picture test: three stills of her in the suite (wide, medium,
   close) from one generation, each against the six face markers, hands,
   dress colour, window and door count, furniture positions, finishes.
   Cost: three stills, under USD 0.15. Fix the references, not the shots.
3. The hardest shot first, rendered once at 1080p: the closest face shot
   in window light. If face and suite hold at first, middle and last
   frame, 80 credits (USD 3.92) have bought the proof.
4. One proof scene before the rest: two angles of the suite and a change
   of performance, logged for hours, attempts and usable seconds, and the
   other seven shots priced from those numbers.
5. Take log for every take; a drifted shot returns to its still and is
   never patched.
6. Past the third chained shot, compare every return with the first
   accepted appearance.

### Accept checks

First frame equals the still; the woman matches the sheet on all six
markers in every shot; suite layout, windows, finishes and light the same
in every shot; hands count and shape; no readable text; shots join
without a jump; one ambient bed across the joins; measured loudness; a
person listens before release.

## IQ2-7: the founder's voice (Al Noor Optics)

### Tools in order

1. Consent first, before any file leaves the building. The founder has
   agreed in writing; I check the paper names the client, each use and
   channel, English cleaned and an Arabic synthetic reading, the term and
   how to withdraw, with the sample files. If it says less, I ask for a
   proper consent file. No clone without it. A clone also needs the
   founder to confirm the right in ElevenLabs' own form.
2. Training opt-out: the terms give ElevenLabs a perpetual licence to
   improve its services from content including the voice; I set the
   opt-out in the Data use menu before upload (it does not undo earlier
   use) and note it. No client confidential text goes in without written
   agreement.
3. Voice isolator, `POST /v1/audio-isolation` (up to 500 MB, one hour;
   4 minutes is far under), USD 0.12 a minute, USD 0.48 (AED 1.76).
   It takes the showroom noise from the English. It is for speech only
   and does not split music from a mix. Keep the original. Do not process
   twice. Listen for watery consonants, clipped endings and a changed room
   tone. Other voices in the showroom (staff, customers) are a risk: they
   cannot all be asked for consent, so I check the isolated file for them.
4. Transcript: Scribe v3 on the cleaned file, USD 0.20 an hour, about USD
   0.01; this is the source text for the Arabic.
5. Arabic script: written from the transcript by the Arabic editor, as
   spoken, numbers as Arabic words, brand names tested; register chosen
   first (MSA unless attested); the line passes the attested-usage check.
6. Clone: an instant voice clone from the cleaned English. Aim for one to
   two minutes of clean audio (more than three gives little), mp3 at 128
   kbps or higher, level between -23 and -18 dB RMS, true peak -3 dB, no
   noise, music or second voice. The clone copies the performance, so a
   slow flat sample gives a slow flat clone, and v4 copies noise and
   plosives: another reason to isolate first. A professional clone needs
   30 minutes or more, so it is not available from 4 minutes.
7. Speech: `eleven_v4`, `language_code` `ar`, the clone's voice id, two
   sliders only, a fixed seed, takes split at sentence ends under 1,500
   characters with `previous_text` and `next_text`, joined with a 150 to
   300 ms crossfade, loudness within 1 LU across joins. Arabic words for 4
   minutes are about 600 to 700, about 4,000 characters, USD 0.32 a take,
   four takes USD 1.28.
8. Fixing the clean English: either the isolated original (step 3), or
   speech regenerated from the transcript in the same clone if the
   isolated file is unusable. Say which in the notes.

Voice changer is not in the chain: it keeps the source speaker's
performance and has no Arabic or Gulf accent target. Dubbing is the
comparison route, not the pick: a 4-minute source is USD 8.80 for one
language (USD 2.20 a minute), but I cannot edit its translation without
Enterprise, and the client wants the same words, so I write the script
myself.

### Settings that matter

Named model every call; `language_code` set; output `mp3_44100_128` for
review and a wav for the edit where the plan allows (Pro and above);
pronunciation dictionary for the brand and product names (whether
Arabic-script entries work on v4 is not stated: test one word and record
it); `apply_text_normalization` left at `auto` with numbers already
spelled out; no `speed` or `style` (v4 has none).

### What the pages say about Arabic and accents

Eleven v4 lists Arabic (`ar`) among 90 or more languages. No page names a
Gulf form as a setting. When the language of the voice and the language
spoken differ, v4 speaks the new language fluently and does not carry the
original accent. So the founder's clone, built from English, will read
Arabic with his timbre but not necessarily any accent of his own. Clones
also struggle with uncommon accents. Quality for Arabic: no page states a
figure (not found).

### What I cannot promise

That the Arabic sounds like the founder speaking his own Arabic; that it
carries a Gulf or Emirati accent; that the performance matches his
English energy (a clone repeats its sample); that the accent or register
is approved by a native speaker (I never mark it approved; a person
listens); that the isolated English is free of artefacts before it is
heard. The clone may drift; I make a 10 to 15 s proof of the hardest
line (a price, a phone number, the brand) first, with transcript and
accent rating, then run the full text.

### Record steps and disclosure

Job notes: plan tier (paid, not Free), opt-out set, consent file id,
voice id, model, seed, date, request ids, every take kept. The clone
lives in the account and is never exported. Disclose that the Arabic
voice is synthetic where the audience would otherwise be misled, as
`compliance` advises; ElevenLabs' marks do not discharge that duty. The
founder can withdraw: the clone is deleted and unused takes removed.

### Cost

Isolator USD 0.48, Scribe about USD 0.01, speech USD 1.28 (four takes),
a retake reserve USD 1.28: about USD 3.05 (AED 11.2), at the pack's
prices of 2026-12-10, not a host quote.
