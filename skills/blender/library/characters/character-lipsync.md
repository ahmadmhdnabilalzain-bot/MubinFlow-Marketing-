# Characters: lip sync to an ElevenLabs voice

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

Read: 2026-12-13 from the Rhubarb Lip Sync README, the Blender 5.3 manual
and the ElevenLabs pack; read again in full 2026-12-14, with the README
(S728, S19012) re-read and matching (WAV or Ogg input, `pocketSphinx` the
default, `phonetic` for other languages, dialog file ASCII or UTF-8,
`--extendedShapes` default `GHX`). The key job written by
scripts/viseme-keys.mjs was tried with the bpy 5.3.1 module [S755] and again
on 2026-12-14: its own test file passed 9 of 9 with the
bpy module and the whole scripts group passed 24 with the official Blender
5.3.1 binary on the path (2 skipped). The Rhubarb program itself was not
run here: it is third-party code. FFmpeg lines were run on FFmpeg 6.1.1.

Read for: making an invented character speak a script in the voice
the film uses, in English or Arabic, in 3D or 2D. The voice itself
(choice, settings, Arabic delivery, rights) is in
[elevenlabs](../../../elevenlabs/SKILL.md); only the mouth is here.

## Choosing

- A short English line for a mascot: fits Rhubarb pocketSphinx; does not fit
  alignment cues, because the English recogniser is better.
- A hero Arabic line: fits alignment cues then edit; does not fit Rhubarb
  pocketSphinx, because it is English only.
- A 2D mouth: fits the same cues driving drawing swaps; does not fit shape
  keys, because there is no mesh to key.

In the job note say why the chosen method fits this brief and why
the near alternatives do not (LEDGER 4gx). Where none fits, say so.

## Methods at a glance

- **Rhubarb cues.** Decision rule: pick it for short lines. Starting point:
  `pocketSphinx` for English, `phonetic` otherwise [S728]. Depart when: a hero
  Arabic line. Trap: the English recogniser on Arabic [S728].
- **Alignment cues.** Decision rule: pick them for hero Arabic lines. Starting
  point: `alignment-cues.mjs`, then edit. Depart when: English, where Rhubarb
  is better. Trap: trusting the table without checking frames [judgment].
- **Shape-key keys.** Decision rule: pick them for any 3D mouth. Starting
  point: `viseme-keys.mjs` with an 80 ms lead. Depart when: a 2D mouth. Trap:
  a scene rate that differs from the key rate.

## The chain

1. Script, then voice: render the audio with the ElevenLabs pack
   (see [speech-request.md](../../../elevenlabs/speech-request.md)).
   Approve the take before any animation; a re-recorded line
   re-does the sync.
2. Times: character timings come from the speech endpoint with
   timestamps, or forced alignment of the finished file
   ([alignment](../../../elevenlabs/transcription-and-alignment.md)).
   The product's adapter does not call these today and needs a
   change request first
   ([adapter-and-gaps.md](../../../elevenlabs/adapter-and-gaps.md)).
3. Mouth cues: Rhubarb Lip Sync reads the audio and writes mouth
   shapes over time [S728].
4. Keys: `scripts/viseme-keys.mjs` turns cues into a key plan and writes
   the headless bpy job (3D), or the same plan drives drawing swaps (2D).
5. Mux and check: FFmpeg joins picture and audio.

## Rhubarb, exactly

- Input: WAV or Ogg Vorbis; output tsv, xml, json or dat [S728].
  Convert first: `ffmpeg -i voice.mp3 -ar 44100 -ac 1 voice.wav`.
- Recognizer: `pocketSphinx` for English, `phonetic` for non-English
  [S728]. For Arabic always `-r phonetic`; the default is `pocketSphinx`
  (English) [S728].
- Dialog file: give the script text with `-d`; it makes results more
  reliable, even when the text is not exact [S728]. For Arabic, write
  the dialog file in UTF-8, which the README accepts (ASCII or
  UTF-8); it says Rhubarb prefers words that occur in the file and
  ignores the file where it audibly differs [S19012]. The README
  does not say whether the phonetic recognizer uses it, which
  recognises sounds and not words [S19012]; test one line [unverified].
- Mouth shapes: six basic (A to F) and three extended (G, H, X)
  [S728]; all three extended shapes are on by default (`GHX`) [S728].
  A closed lips (P, B, M); B slightly open with teeth, most
  consonants and EE; C open (EH, AE); D wide open (AA); E rounded
  (AO, ER); F puckered (UW, OW, W); G upper teeth on lower lip
  (F, V); H tongue raised (L); X idle [S728].
- The last line of a TSV result is special: its time is the end of the
  recording, truncated to 0.01 s, and its shape is a closed mouth, X or A
  by the `extendedShapes` setting [S19012]. A job that reads the last line
  as a cue will key a shape at the file's end; treat it as the end marker.
- Command: `rhubarb -f json -r phonetic -d script.txt -o cues.json
  voice.wav` [S728].
- The result belongs to the user; the tool is MIT licensed [S729].
  The Blender add-on wrapper found has no licence and is not used;
  call the command line from the job script (see
  [repos-b3.md](repos-b3.md)).

## Arabic: be honest about the limit

Rhubarb's English recogniser is not an Arabic one; the phonetic
recogniser is the generic route [S728]. Arabic has few mouth shapes
that differ on screen, so a decent result is possible, but check
every line [judgment]. Decision rule:
- Short lines (under 10 seconds, mascots): run Rhubarb phonetic,
  then edit by eye.
- Hero lines: derive cues from the character timings of the
  alignment with `scripts/alignment-cues.mjs` and its letter-to-shape
  table, then edit [judgment]. It reads either the forced-alignment
  `characters` list or the speech-with-timestamps `alignment` object
  (field names read from the ElevenLabs reference on 2026-12-14:
  `characters`, `character_start_times_seconds`,
  `character_end_times_seconds`, with a `normalized_alignment` of
  the same shape [S13924]) and writes Rhubarb-style
  cues for `viseme-keys.mjs`. The table:
  - م ب → A; ف → G; ل → H; و ؤ and damma → F;
  - ا آ أ إ ى ع → D (open); ه ح ء and fatha → C;
  - other consonants, ي ئ and kasra → B; spaces and pauses → X.
  - Latin letters get a rough English table; prefer Rhubarb for English.
  The script `scripts/alignment-cues.mjs` turns the alignment json
  into the cues json; a gap over 0.12 s between letters becomes a rest.
- Never judge Arabic sync by ear alone: check closed-lip and vowel
  frames against the cue times; no person or native reader is used.

## Shape keys for the face

- Make nine relative shape keys named `Mouth_A` to `Mouth_X`
  [S707]; keep values within 0 and 1 because values beyond them
  extrapolate [S707]. Split complex shapes with vertex groups so
  they do not double [S708].
- Run on 5.3.1 [S755]: the job keyed 16 points on four shape keys, all
  linear and between 0 and 1. Setting the preference
  `keyframe_new_interpolation_type` did not change new keys (they came
  out Bezier), so the job sets each key's interpolation itself through
  `strip.channelbags[].fcurves[].keyframe_points`. The job also stops
  when the scene's frame rate differs from `--fps`.
- The plan makes, for each cue, value 1 on that key at its start
  and 0 at the next cue, so one shape is on at a time. Rest shape X is
  the basis, so it needs no key unless asked.
- **Lead** the audio by about 80 ms (2 to 3 frames at 30 fps)
  [judgment];
  eyes read the mouth before the ears hear the sound. The script has
  a `--lead` option in seconds.
- Hold each shape at least 2 frames; merge shorter cues [judgment].
  The script's `--min-hold` does this.
- Add jaw drop from loudness only if the mouth looks dead; Blender's
  `graph.sound_to_samples` operator ("Bakes a sound wave to samples
  on selected channels") exists in 5.3.1, read from its RNA; it needs
  a Graph Editor context and was not run [S13920].
- Add blinks every 3 to 6 seconds at random, brow raises on stressed
  words, and a slight head sway, so the face never freezes [judgment].
- 2D mouths: nine drawn mouths (see
  [character-grease-pencil-2d.md](character-grease-pencil-2d.md)),
  swapped by the same cue list.

## Mux and check

- Join: `ffmpeg -framerate 30 -i %05d.png -i voice.wav -c:v libx264
  -pix_fmt yuv420p -c:a aac -shortest out.mp4`.
- Frame rate: sync is in seconds; frames are `round(t x fps)`. If
  Give the script's `--fps` the scene's own rate: 30 by default, 24
  only for cinematic film (5ai).
- Check: step the clip at P, B, M sounds (closed lips) and wide
  vowels; the mouth must be closed on the first and open on the
  second within one frame.

## FFmpeg finish

Starting point: mux the approved voice file onto the PNG sequence as above,
never a re-encoded copy of it. Depart for a film with music and
effects: mix first, then mux the mix, and keep the voice at the level
set by the sound designer. Captions, Arabic shaping and the end card
follow
[tool-ffmpeg-assembly.md](../../../motion-design/tool-ffmpeg-assembly.md).

## Rights and disclosure

- The voice must be one the client may use; no real person's voice is
  cloned
  ([terms-and-rights.md](../../../elevenlabs/terms-and-rights.md)).
- The character is invented; a synthetic voice on a synthetic
  character is disclosed where the platform or the client requires
  it; no claim of compliance is made here.
- No generated Emirati voice in an advert.

## Cost

Rhubarb runs on the processor and is quick relative to the render
[judgment]; the render cost of a talking head is the same as any
animated shot (see
[render-engines-and-cost.md](../../render-engines-and-cost.md)). A line
re-record repeats the render of its shot, not the film; render shots
separately.

## Failure modes

- Mouth moves in silence: no X (rest) at pauses.
- Mouth lags the sound: no lead.
- Slow-motion look: cues keyed at one rate on a scene of another.
- Arabic sync off: English recogniser used [S728].
- Keys jitter: min hold too low.

## Quality gate

Audio approved first; cues file saved; shapes checked on closing
sounds; lead set and recorded; frame rate matches the scene; Arabic
line checked by the Arabic gate and frame checks; rights of the voice noted.
