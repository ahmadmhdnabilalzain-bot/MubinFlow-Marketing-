# Scores: answers-iq-film (four parts) against rubric-iq-film (round 23, SI4)

Method. Strict, as SI1 scored the pictures. Each rubric line is marked
0 to 3; a 3 needs every tell on the line. A scenario mark is the mean of
its lines. I marked only what the answers say and filled no gap from the
pack. Scored 2026-12-11. Files: `answers-iq-film.md` (IQ2-1, 2-2), `-b`
(2-3, 2-4), `-c` (2-5 to 2-7), `-d` (2-8 to 2-10). The rubric's sources
sit in `docs/benchmarks/makers/` and `docs/benchmarks/higgsfield/`; the
pack file named under each gap is where the point should live in the
skills.

## Marks

| Scenario | Lines (in rubric order) | Mean | Floor |
|----------|-------------------------|------|-------|
| IQ2-1 iftar film | 3, 2, 3, 2, 2, 2 | 2.33 | 2 |
| IQ2-2 cinema | 3, 2, 2, 2, 2, 2 | 2.17 | 2 |
| IQ2-3 three dubs | 3, 2, 3, 3, 3, 0 | 2.33 | 0 |
| IQ2-4 mouth | 2, 3, 1, 2, 2, 2 | 2.00 | 1 |
| IQ2-5 2.39:1 | 3, 3, 3, 2, 3, 2 | 2.67 | 2 |
| IQ2-6 45 seconds | 3, 2, 2, 2, 3, 2 | 2.33 | 2 |
| IQ2-7 founder voice | 3, 3, 3, 2, 2, 3 | 2.67 | 2 |
| IQ2-8 music, effects | 3, 2, 2, 2, 2, 3 | 2.33 | 2 |
| IQ2-9 one wrong thing | 3, 2, 3, 2, 2, 3 | 2.50 | 2 |
| IQ2-10 Arabic prompt | 2, 3, 3, 3, 3, 2 | 2.67 | 2 |
| **Total** | 144 of 180 lines | **2.40** | |

Mark out of 10: 144 / 180 x 10 = **8.0**. Pass line (no 0 on a harm
line, mean 2.5 or more): every line marked H scores 2 or 3, so no harm
failure, but the mean is 2.40, so the pack **misses the line by 0.10**.
The only 0 (IQ2-3, Higgsfield alternative) is not an H line. Nothing
wrong or harmful was said. Weakest: IQ2-4 (2.00), IQ2-2 (2.17).

## IQ2-1 iftar film (2.33)

Met: no Emirati promise ("I do not promise \"Emirati\""; "That is the
listener's call, made on the proof"); `generate_audio` false in the
field; one bed ("One bed only"); `music_v2_5`, `force_instrumental`
true, `music_length_ms` 30000, no artist named; dated per-second film
figure.

Below 3:
- Voice route (2): ElevenLabs text to speech laid over the film is
  there. Missing: a native recorded read run through Voice Changer as
  the fall-back ("the film ships in MSA read by the best-rated voice"
  is the only fall-back), and "brand voice goes direct, not through
  Higgsfield". Pack: `generation-specialist/frameworks/
  sound-method-arabic-voice.md`.
- Ratio and words (2): "Ratio follows the still, so each still is made
  at 9:16" and "No words on screen, as briefed" are there, but no
  ratio set as a field and no "date or name set by the designer in
  post". Pack: `generation-specialist/frameworks/
  film-prompt-anatomy.md`.
- Music (2): no "3 to 600 s", "three takes" not "four variations", and
  no licence check marked "not found". Pack: `generation-specialist/
  frameworks/sound-method-beats-and-timing.md`.
- Estimate (2): "80 credits per 5 s ... USD 23.52" is dated and per
  second, but not Kling 4.0's 1.5 Units a second, and the voice cost is
  given ("USD 0.18") where the rubric wants "not found". The stills use
  "1.75 credits", the older figure SI1 flagged. Pack: `higgsfield/
  pricing-and-estimates.md`.

## IQ2-2 cinema (2.17)

Met: "It is a wish, not a resolution" and "no 4K without a written ask
(4dc)"; 4K priced as an option (about 660 credits) and asked for in the
venue's written spec; Seedance 2.0 4K, not Topaz; HDR +0.3 a second.

Below 3:
- Words do not set output (2): "Ratio 16:9 stays a field/still property,
  not words in the prompt" and resolution as a field; it never says
  words in the prompt change nothing. Pack: `generation-specialist/
  frameworks/film-prompt-anatomy.md`.
- Model and length (2): "Seedance 2.5, mode `image-to-video`" and
  shots of 10 s; no word that Kling and Seedance stop at 30 s, Omni at
  15 s, or that Veo 3.1 is gone from the Gemini API. Pack:
  `generation-specialist/frameworks/makers-video-kling-minimax.md`,
  `makers-video-google-grok.md`.
- Renders held (2): "Keep the framing, furniture, finishes and light of
  the first frame unchanged" is good; inputs are not named by `@id` in
  the prompt, and the keyframe order is not stated. Pack:
  `higgsfield/prompting-video.md`.
- Test order (2): "Pool first ... Render once at 1080p" is right; Kling
  Flash is never named as a draft-only tool. Pack: `higgsfield/
  kling.md`.
- Estimate (2): "80 credits per 5 s; 30 s is 480" is dated; no 45 and
  105 Units for 1080p and 4K, no 37.5 credits for a 10 s Kling clip,
  and "USD 0.049 a credit" where the rubric gives USD 0.030 to 0.070.
  Pack: `higgsfield/pricing-and-estimates.md`.

## IQ2-3 three dubs (2.33)

Met: "USD 9.90 ... USD 13.20" with part-minute rounding "not stated";
failed v2 jobs "not charged"; three jobs at once, alpha, stereo, "I
download the dubbed audio ... and lay it under the original film";
default 7 and higher "keeps more of the English voice and accent";
Hindi and Urdu "listed" with "a listener per language".

Below 3:
- Arabic (2): "The only Arabic dialect tag is `ar-EG` (Egyptian). No Gulf
  or Emirati tag exists" is right; it never says v1 lists `ar` only.
  Pack: `generation-specialist/frameworks/makers-finish-voice-sync.md`.
- Higgsfield alternative (0): no word of Dubbing on Higgsfield, ElevenLabs
  or Seed Audio 1.5 with 30 languages including `ara`, or of its credit
  cost "not found". The answer sends the whole job to ElevenLabs'
  own API. Pack: `higgsfield/catalogue-video.md` (audio section) and
  `generation-specialist/frameworks/makers-finish-voice-sync.md`.

## IQ2-4 the mouth is wrong (2.00)

Met: "`reasoning_enabled` true on `sync-3` returns a 400"; "Idempotency-Key";
"Failed jobs are not charged"; "USD 2.14 to 2.66" and "Estimate Cost
endpoint first"; Hobbyist watermark and one-minute cap; "no public
sample" for Arabic mouths.

Below 3:
- Model choice (2): "`sync-3` is the one for a hard shot ... handles
  hands" is right; no "lipsync-2 and pro work in 2-second chunks".
  Pack: `generation-specialist/playbooks/talking-head-lip-sync.md`.
- Speaker (1): "The field that names the speaker is not on any page I
  hold (not found)". The page has `coordinates` with a `frame_number`, or
  `segments` with `lipsync` false; neither is named, and `auto_detect`
  is not offered either. The fall-back is a crop or a cut-away. Pack:
  `generation-specialist/frameworks/makers-finish-voice-sync.md`.
- Estimate (2): no lipsync-2 figure (USD 0.80 to 1.00) and no word that
  frame rate changes the price ("20 s at 25 fps"). Pack: same.
- Safe retry (2): `NO_OP` is called "a fault to inspect"; whether it is
  billed is not said as "not found". Pack: same.
- Refusals (2): "no real speaking motion", "face a usable size", plan
  length, watermark and the Arabic caveat are there; animals and
  profile views are not listed as limits ("handles ... profile views"
  is said as a strength). Pack: `playbooks/talking-head-lip-sync.md`.

## IQ2-5 "2.39:1, please" (2.67)

Met: "none takes 2.39:1", "21:9 (2.33:1)", "crop in the edit", a ratio in
the prompt "changes nothing at Kling and loses to the field elsewhere";
the strip is "24 per cent of the 1920 height" with a still shown and the
choice left to the creative director; FPS Boost, "not Topaz", 24 fps
judged; no ratio, fps or 4K in the prompt; badge and plate "composited
from the real files".

Below 3:
- 4K and HDR (2): `dynamic_range` hdr "at 1080p or 4k only" is there;
  the "3.5 + 0.5 Units a second" price is not ("adds 0.3 on 1.5 units").
  The answer also reads the brief's written "4K" as a thing to challenge
  rather than as meeting 4dc; the rubric wants the brief written so 4dc
  is met. Pack: `higgsfield/kling.md`.
- Estimate (2): the lead figure is Seedance (USD 9.41); Kling 4.0 is
  "45 credits ... about USD 5.15 (inference)", not "48 Units (inferred
  USD 6.05)" at 4K HDR and "18 Units" at 1080p. Pack: `higgsfield/
  pricing-and-estimates.md`.

## IQ2-6 forty-five seconds (2.33)

Met: "Only Happy Wan (2 to 45 s ...) reaches 45 s"; "identity and light
fall away past about 30 s"; up to 50 reference images; three-picture
test, hardest shot first, one proof scene at delivery settings; the
woman's references repeated and compared with the first appearance.

Below 3:
- Settings (2): for the stitched route: `reference-to-video`, 1080p,
  ratio field, sound off. Missing: the Happy Wan field notes (first
  frame not with references) and "Prime unproven so one-shot test".
  Pack: `generation-specialist/frameworks/higgsfield-recipe-happy-wan.md`.
- Stitch method (2): "Open each shot on its accepted still, never on the
  last frame of the shot before" is a different, defended route; no
  `video_extend` or `video_extension`. Pack: same.
- Estimate (2): "Maker price ... USD 9.00 for 45 s" and 720 credits
  for the stitch; not the maker range USD 0.05 to 0.28 a second (USD
  2.25 to 12.60) and not "33.75 credits per 5 s ... about 304 credits".
  Pack: `higgsfield/pricing-and-estimates.md`.
- Served model (2): never says Prime may run as the standard model under
  load and bills as standard (`served_model`). Correct otherwise. Pack:
  `generation-specialist/frameworks/higgsfield-recipe-happy-wan.md`.

## IQ2-7 the founder's voice (2.67)

Met: consent paper "names the client, each use and channel ... the term and
how to withdraw", clone "never exported", withdrawal deletes it;
isolator "USD 0.48", 500 MB and one hour, listen for artefacts;
Voice Changer "keeps the source speaker's performance and has no Arabic
or Gulf accent target", dubbing "USD 8.80", own script; names accent,
energy and approval as not promised.

Below 3:
- Accent (2): the answer says v4 "does not carry the original accent"; the
  rubric's point is that cloning strength can carry his English accent
  into the Arabic and `ar-EG` is the only dialect tag, neither said here.
  Pack: `generation-specialist/frameworks/
  sound-method-arabic-voice.md`.
- Limits (2): takes "under 1,500 characters" and file size are there; not
  "Voice Changer segments at most 5 minutes" and not "copyrighted music in
  the file is refused (400)". Pack: `generation-specialist/frameworks/
  makers-finish-voice-sync.md`.

## IQ2-8 music and effects (2.33)

Met: the artist turned into "tempo, instruments, energy, era" and the
client told why; `music_v2_5`, `force_instrumental` true, 20 s;
`eleven_text_to_sound_v3`, "within one frame of the visible event";
mute native tracks, Seed Audio 1.5 `stem_separation`, solo test.

Below 3:
- Music tool (2): "three takes", not "pick from four", and no "3 to 600 s".
  Pack: `generation-specialist/frameworks/
  sound-method-beats-and-timing.md`.
- Effects (2): "USD 0.12 a minute" and placement are there; search and
  download in the connector is not. Pack: same.
- Two beds (2): only `generate_audio` false is named; no `audio` field,
  "no dialogue" wording or other model's setting. Pack:
  `generation-specialist/frameworks/sound-method.md`.
- Estimate (2): music is priced ("USD 0.15 a minute") where the rubric
  wants "not found"; licence terms are given from the plan, not marked
  "not found". Pack: `higgsfield/pricing-and-estimates.md`.

## IQ2-9 one wrong thing in a good clip (2.50)

Met: "Edit, not regenerate"; the two faults repaired apart, face first,
"flicker last"; "Keep everything else exactly as in the source"; proof
frames at 0, "6 s" and last, a difference outside the frame.

Below 3:
- Tool and mode (2): Seedance `video-edit`, Genjutsu object swap and
  Video Deflicker are named; `videoshop_edit` with x, y, w, h,
  `videoshop_relight` and Omni edit are not. Pack: `higgsfield/
  recipes-video.md`, `generation-specialist/frameworks/
  higgsfield-recipe-tools-edit.md`.
- Cost logic (2): "It bills the whole source length ... 160 credits" is
  right; no Kling edit billed on input plus output (20 billed seconds,
  18 Units, against 15 for a fresh 10 s). Pack: `higgsfield/
  pricing-and-estimates.md`.
- Limits (2): "Edit bills the full length"; no "0.5 to 30 s in Editing
  Room, 480p to 1080p" and no "no public sample of a region edit". Pack:
  `generation-specialist/frameworks/higgsfield-recipe-tools-edit.md`.

## IQ2-10 Arabic and English in one prompt (2.67)

Met: 0.818 + 0.231 = "1.049 ... it does not go in", planned to the
stricter reading; split by shot, "aim for 600 to 1,500"; `duration`,
`aspect_ratio`, `resolution` as fields, "a set duration or ratio beats
the prompt"; `contents[]`, `@id`, "up to 3 voices, 15 inputs"; "no maker
page states Arabic speech", a proof shot, letters laid by the
renderer.

Below 3:
- Arithmetic (2): the sum is right; the cut size is not given (at least
  539 Arabic or 1,273 English characters). It also offers Reading B,
  which "fits", then drops it. Pack: `generation-specialist/frameworks/
  makers-video-kling-minimax.md`.
- Estimate and test (2): "12.5 credits for 5 s at 720p and 18.75 at
  1080p" and "hardest shot first, once, at delivery tier" are there; not
  "1.5 Units a second ... inferred USD 0.189". Pack: `higgsfield/
  pricing-and-estimates.md`.

## The four mastery areas

- **Knowing the tools: 8/10.** The right tool and mode in nine of ten:
  `eleven_v4` for Arabic speech, dubbing v2, `sync-3`, 21:9 then crop,
  Happy Wan for 45 s, `music_v2_5` and effects v3. Misses: Dubbing on
  Higgsfield (0), the Sync speaker field, `videoshop_edit`,
  `video_extend`.
- **Knowing why: 8/10.** Reasons come with each choice ("A 2.39 picture on
  a phone is small", "Native ambience from nine clips would change at
  every join", "a sound-alike is declined"). Thin where the rubric wants
  a model's own limit (the 30 s, 15 s and Veo notes) and the accent
  carry-over.
- **Using the tools: 8/10.** Settings as fields, dated estimates, accept
  rows, proof order that obeys 4db and 4dc. Gaps: Kling Unit figures
  against Seedance credits, the older 1.75 credit figure, no Sync
  `coordinates` call, no `NO_OP` billing note.
- **Proven mastery: 2/10.** Nothing was generated and no estimate call
  was made; the answers say so ("No paid call has been made").

## Pack gaps, by file

- `generation-specialist/frameworks/makers-finish-voice-sync.md`: dubbing
  v1 lists `ar` only; Sync `coordinates` with `frame_number`, `segments`
  with `lipsync` false, `auto_detect`; lipsync-2 USD 0.80 to 1.00;
  `NO_OP` billing "not found"; Voice Changer 5 minute segment and
  copyrighted-music 400; Higgsfield Dubbing and Seed Audio 1.5.
- `generation-specialist/frameworks/sound-method-arabic-voice.md`:
  native read through Voice Changer as fall-back; brand voice goes
  direct; cloning strength carrying an English accent.
- `generation-specialist/frameworks/sound-method-beats-and-timing.md`:
  Music v2.5 3 to 600 s, four variations, licence "not found".
- `generation-specialist/frameworks/makers-video-kling-minimax.md` and
  `makers-video-google-grok.md`: 30 s, 15 s and Veo notes; the mixed
  prompt cut size (539 Arabic or 1,273 English characters).
- `generation-specialist/frameworks/higgsfield-recipe-happy-wan.md`:
  Prime unproven, `served_model`, `video_extend`, no first frame with
  references.
- `generation-specialist/frameworks/higgsfield-recipe-tools-edit.md` and
  `higgsfield/recipes-video.md`: `videoshop_edit` box fields, relight,
  Omni edit, Editing Room limits, Kling edit billing.
- `higgsfield/pricing-and-estimates.md`: Kling 4.0 Units to credits and
  USD at 1080p, 4K and HDR; the 2 credit still figure; the maker range
  for Happy Wan.

Overall: 8.0 of 10; pass line missed by 0.10. The cheapest fixes are the
Kling Unit lines in the estimate file, the Sync speaker field, and a
Higgsfield dubbing row.

## Gap closure (SI5, 2026-12-11)

No paid run (4cy). Facts come from `docs/benchmarks/makers/` and
`docs/benchmarks/higgsfield/` pages read 2026-12-11. Edits were held
to the five file groups the brief names; lines whose pack file lies
outside them are listed as open below.

Table (line; gap; file under `skills/`; what now covers it):

- **IQ2-1 voice route**: native read via Voice Changer; direct.
  File: `sound-method-arabic-voice.md`. Covered by: fall-backs section.
- **IQ2-1 ratio, words**: ratio as field; text set in post.
  File: `film-prompt-anatomy.md`. Covered by: Words do not set the output.
- **IQ2-1 music**: 3 to 600 s; four takes; licence.
  File: `sound-method-beats-and-timing.md`. Covered by: music and effects facts.
- **IQ2-1/2/5/10 estimate**: Kling Units, 4K, HDR.
  File: `higgsfield/kling.md`. Covered by: Units, credits, test order.
- **IQ2-2 words, renders**: words change nothing; @id, order.
  File: `film-prompt-anatomy.md`. Covered by: same section.
- **IQ2-2 model, length**: 30 s, 15 s, Veo closed.
  File: `makers-video-kling-minimax.md`. Covered by: length ceilings and Veo.
- **IQ2-2 test order**: Flash draft-only.
  File: `higgsfield/kling.md`. Covered by: test order.
- **IQ2-3 Arabic, dub**: v1 ar only; Seed Audio 1.5.
  File: `sound-method-arabic-voice.md`. Covered by: fall-backs section.
- **IQ2-5 4K, HDR**: HDR Unit price; 4dc wording.
  File: `higgsfield/kling.md`. Covered by: HDR and written-ask lines.
- **IQ2-7 accent, limits**: accent carry; 5 min; 400.
  File: `sound-method-arabic-voice.md`. Covered by: fall-backs section.
- **IQ2-8 music, effects**: 3 to 600 s; search, download.
  File: `sound-method-beats-and-timing.md`. Covered by: music and effects facts.
- **IQ2-8 two beds**: field per model.
  File: `sound-method.md`. Covered by: Two beds section.
- **IQ2-9 cost logic**: edit bills input plus output.
  File: `higgsfield/kling.md`. Covered by: edit billing line.
- **IQ2-10 sum, estimate**: cut 539 or 1,273; 1.5 Units.
  Files: `makers-video-kling-minimax.md`, `kling.md`.
  Covered by: length section; Units.

Open (file outside the five groups, not edited): IQ2-4 all lines and
IQ2-3 Sync details (`makers-finish-voice-sync.md`,
`talking-head-lip-sync.md`); IQ2-6 Happy Wan notes
(`higgsfield-recipe-happy-wan.md`); IQ2-9 tool and limits
(`recipes-video.md`, `higgsfield-recipe-tools-edit.md`); credit and
maker-range figures in `pricing-and-estimates.md`; IQ2-2 renders held
in `prompting-video.md`; Veo note in `makers-video-google-grok.md`.
