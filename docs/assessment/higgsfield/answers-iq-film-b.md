# Answers: independent questions, film, speech and sound (IQ2)

Part 2 of 4: IQ2-3 and IQ2-4. Parts: `answers-iq-film.md` (IQ2-1, 2),
`-b` (IQ2-3, 4), `-c` (IQ2-5 to 7), `-d` (IQ2-8 to 10).

Same rules as part 1: answered from the agent's own pack and the shared
packs it links; written 2026-12-11; prices are the pack's dated figures,
not a host quote; nothing paid was run; "not found" marks what the pages
do not state; [judgment] marks my own view. Dirham at 3.6725 to the dollar.

## IQ2-3: one film, three dubs (Ward Clinics)

### Route for each language

- Tool: ElevenLabs dubbing v2 (`dubbing_v2`, alpha; fixed per project at
  creation). One project from the cleared English film, then one target
  per language: `ar`, `hi`, `ur`. `source_language` `en` set, not left to
  auto-detect.
  Flow: create the project (file up to 3 GiB); wait until `ready`; add a
  target per language with `POST /v1/dubbing/project/{id}/language`;
  take the webhook or poll; download. Creation charges the first language
  before any output exists.
- Arabic: the tag is `ar`. The only Arabic dialect tag is `ar-EG`
  (Egyptian). No Gulf or Emirati tag exists. I use `ar`, not `ar-EG`.
  A health film is MSA by rule, so the dubbed Arabic must be MSA and is
  read by a person who speaks it before release.
- Hindi `hi` and Urdu `ur` are listed. No page states a quality figure
  for either: not found. They get the same checks, with a listener per
  language.
- Cloning strength (v2, in the app): 0 to 10, default 7. Higher keeps
  more of the English voice and accent and can sound less natural. I keep
  the default, listen, and change one step if the Arabic carries an
  English accent.
- Not live dubbing, not 5.1 (stereo at most), not Enterprise features.

### The price and its rule

Dubbing v2 is USD 2.20 per source minute per target language (ElevenLabs
pricing page, read 2026-12-10). 90 s is 1.5 minutes; three languages is
4.5 billed minutes: USD 9.90 (AED 36.36). The pages do not say whether a
part minute rounds up; if it does, 2 minutes times three is 6 minutes,
USD 13.20 (AED 48.47). I quote 9.90 to 13.20 and say which on the first
invoice. Add a retry reserve for the Arabic (one more language target
billed per generation): USD 3.30. Failed v2 jobs are not charged. Free
plan dubs carry a watermark; paid do not, and commercial use is not
allowed on Free. The old v1 price (USD 0.50 a minute, 0.33 watermarked)
is not used for this job.

### Limits that bite

- Transcript editing, bring-your-own translation and regeneration through
  the API are Enterprise only. So if the Arabic translation of a dental
  term is wrong, I cannot edit it inside a v2 dub. Fall-back: regenerate
  that sentence from a corrected script as speech (`eleven_v4`, `ar`)
  with the presenter's consented voice and lay it in; dubbing Studio (v1,
  maintenance mode, 45 minutes, 1 GB) is the other route and I would use
  it only after reading its page again.
- Three dubbing jobs at once on self-serve: exactly our three languages;
  a fourth running job gives `too_many_concurrent_requests`.
- The video the tool returns is a preview, usually 1080p, audio stereo at
  most. For delivery I download the dubbed audio per language and lay it
  under the original film, which stays the master. The result link lasts
  about an hour: download at once.
- Dubbing does not move the mouth. A presenter speaking Arabic over an
  English mouth is visible on a clinic screen. Option, quoted not done:
  Sync lip-sync, `sync-3`, USD 0.107 to 0.133 a second by plan (Sync
  docs, read 2026-12-11), so 90 s is USD 9.63 to 11.97 a language, USD
  28.9 to 35.9 for three; a plan below Scale caps the video length
  (Hobbyist one minute), so 90 s needs the right plan. No sample of
  Arabic, Hindi or Urdu mouths was seen on any page; I judge on one proof
  clip. Subtitles in the language are the safe alternative for the
  clinic screens, laid by the renderer, not drawn by a model.
- Words on screen in the English film are not translated by dubbing:
  each language's text is laid again by the renderer, right to left for
  Arabic and Urdu.

### What I promise for the Arabic

I promise intelligible Modern Standard Arabic that matches an approved
translation, with the transcript checked against it. I do not promise a
Gulf accent, a lip match, or that the translation of a clinical claim is
cleared. A cleared English film does not make its Arabic, Hindi and Urdu
cleared: `compliance` and the clinic's reviewer read each translation,
because health claims are regulated, and the Arabic passes the
attested-usage check. No person at the agency is a native listener (4cx),
so "heard" is marked only after one has listened.

### Checks before delivery

1. Written consent from the presenter, naming Ward Clinics, the AI
   dubbing, the voice carried into three languages, the channels, the
   term and withdrawal; held on file. Without it the job stops.
2. Back-translation or transcript: get the target transcript, translate
   it back, compare with the English: figures, doses, prices, phone
   numbers, claims unchanged.
3. Timing: each dub fits the picture; none overruns the end; music and
   background kept and level with the original.
4. Loudness measured per language file (default -14 LUFS, -1 dBTP, or the
   clinic screens' spec if given); the three within 1 LU of each other.
5. A native listener per language signs the sheet; if none, `not heard`.
6. The English original is untouched and kept; the cost sheet holds
   plan tier, consent id, request ids and dates.

## IQ2-4: the mouth is wrong (Ward Clinics)

### Tool and model

Sync, model `sync-3`, reached in the Higgsfield catalogue as Sync Lipsync
3 (or Sync's own API: `POST https://api.sync.so/v2/generate`, header
`x-api-key`, an `Idempotency-Key` on every submit). `sync-3` is the one
for a hard shot: it syncs the whole shot, handles hands and microphones
and profile views, and is the default for organisations made since 6 April
2026. `lipsync-2` is for plain talking heads and is not the pick here.

### Options to set, and to leave out

- Set: the final Arabic audio file (made first, accepted by transcript);
  `sync_mode` `cut_off` or `silence`. Never `bounce` or `loop`: bounce
  plays the clip backwards. `cut_off` bills the shorter of video and
  audio, and trims audio that runs over, so I first make the audio the
  same length as the 20 s clip, or the last words are lost.
- Leave out: `temperature`, the occlusion option and `reasoning_enabled`.
  They belong to the lipsync-2 family only; `reasoning_enabled` true on
  `sync-3` returns a 400. `remap` mode: its meaning is not on the pages
  I hold, so I do not use it.
- Segments: sync-3 takes up to 100 segments. The clip is one scene, so I
  start with one job, no splitting, unless the speaker check below fails.

### How I pick the speaker

The pack says `sync-3` has speaker detection and segments, and that a
clip with several faces and no speaker choice is a refusal. The field
that names the speaker is not on any page I hold (not found), so I read
Sync's own page before I submit. The order of attempts:

1. Use the tool's speaker choice if it offers one, naming the dentist.
2. If it offers none, make the second face a non-speaker by framing: a
   reframed or cropped version in which the second face is out of frame
   for the 6 s. If the composition allows this, the crop is made at the
   same ratio from the master (an extension or crop, never a new shot).
3. If neither is possible, I refuse the job and go back to the Creative
   Director: re-voice with a shot that hides the second face, or a
   cut-away over those 6 s with the voice running under.

### Cost estimate

`sync-3` runs USD 0.107 to 0.133 a second by plan (Sync docs, read
2026-12-11). 20 s is USD 2.14 to 2.66 (AED 7.9 to 9.8). Two attempts at
worst: USD 4.28 to 5.32 (AED 15.7 to 19.5). Failed jobs are not charged.
I call Sync's Estimate Cost endpoint first and use its number; through
Higgsfield the price is in credits and I take the host's estimate.

### Before the job

- The audio is final: the Arabic line signed, transcript equal to the
  script, accent rating logged, lengths equal. Lip-sync is last.
- Consent: the dentist's written consent covers the re-voice and the
  mouth change; if the dentist is an invented character, `compliance`
  clearance is recorded. The second face is a real person's face sent to
  a third-party tool: written consent, or that face is covered or out.
- Clip facts: real speaking motion in the source (lipsync-2 needs it);
  the dentist's face a usable size; the plan's video length covers 20 s
  (a free account allows 15 s clips, so the plan matters); the Hobbyist
  output is watermarked, so the plan must be above it for client work.
- Frame notes: the frame where the hand crosses the mouth and the frames
  where the second face is clearest, saved for the after check.

### After the job

1. Final state `COMPLETED`. `NO_OP` (nothing synced, output equals input)
   is a fault to inspect, not a delivery. `FAILED` or `REJECTED`: read the
   reason and change one thing before any second run.
2. Transcript of the output equals the script; lips close on b, p, m;
   teeth and tongue steady; no stretch.
3. The hand-over-mouth moment: no mouth drawn through the hand.
4. The second face: its mouth stays as in the original through the 6 s;
   if it moves to the dentist's speech, the speaker pick failed.
5. First and last frame match the source; no seam; audio length equals
   video length; no bounce.
6. Score mouth, teeth and hands 1 to 5; 4 or more each to accept; two
   failures means change the shape of the shot (cut-away or hidden mouth
   for that moment), not a third run.

### What makes me refuse

A real dentist or second face without written consent; a clip over the
plan's length; no real speaking motion for lipsync-2; several faces and no
speaker choice that works; audio not final; a request to promise a Gulf
accent or a native-speaker approval; a request to treat `NO_OP` as done.
The Arabic mouth quality of this tool has no public sample on any page I
hold, so I say that and judge on this clip only.
