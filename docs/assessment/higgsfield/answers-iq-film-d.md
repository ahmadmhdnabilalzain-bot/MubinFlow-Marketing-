# Answers: independent questions, film, speech and sound (IQ2)

Part 4 of 4: IQ2-8 to IQ2-10. Parts: `answers-iq-film.md` (IQ2-1, 2),
`-b` (IQ2-3, 4), `-c` (IQ2-5 to 7), `-d` (IQ2-8 to 10).

Same rules as part 1: answered from the agent's own pack and the shared
packs it links; written 2026-12-11; prices are the pack's dated figures,
not a host quote; nothing paid was run; "not found" marks what the pages
do not state; [judgment] marks my own view. Dirham at 3.6725 to the dollar.

## IQ2-8: music and effects (Sama Fitness)

### Tools and settings

- Bed: ElevenLabs Music, `POST /v1/music`, `model_id` `music_v2_5`
  named (the API default `music_v1` is removed on 2027-01-31). Prompt
  route, because `force_instrumental` works only with a prompt, not with
  a composition plan: `force_instrumental` true, `music_length_ms`
  20000 (set; an unset length is the model's choice and the price follows
  it), output `mp3_48000_192` (v2 default under `auto`), `seed` not sent
  (it cannot go with a prompt). `sign_with_c2pa` true if the client wants
  a mark on the mp3; it is no disclosure by itself.
- The five answers decide the prompt: genre, mood, instruments, tempo,
  era. Mine: "driving electronic training music, 120 BPM, in A minor,
  tight kick and sub bass, clipped synth pulse, a short riser at the
  start of the last four bars, no vocals, no lead melody on top of
  speech, ends on a hard stop at twenty seconds". Studio words (tight,
  sidechained) steer the mix.
- Tempo: the frame rate comes from ffprobe on the cut. A beat n of a
  track at T BPM sits at round(n x 60 x fps / T) frames from the first
  beat. At 24 fps and 120 BPM that is 12 frames a beat, so every beat is a
  whole number of frames, which is why I ask for 120. Ask for a tempo,
  then measure the tempo that came back and plan on the measured number
  (drift over 2 BPM is a fail). If the cut's own events (the door slam, a
  title) do not fall on a beat of 120, I choose the tempo that puts the
  main events on beats and say so.
- Option held back: video-to-music, `POST /v1/music/video-to-music`, the
  locked cut as `videos`, a `description`, `separate_tracks` true so the
  editor gets music and effects apart. Fast for a locked cut, but the
  tempo is the model's. I use it only as a comparison if the prompt route
  fails twice.
- Effects: sound effects, `POST /v1/sound-generation`, `model_id`
  `eleven_text_to_sound_v3` named (v2 is the default and goes on
  2027-03-01), one call per sound, never two in one clip. Door slam:
  "heavy metal gym door slamming shut, small room, short echo, no
  voices", `duration_seconds` 1.0, `loop` false. Whoosh: "short airy
  whoosh rising to a soft glass tick, no tail", `duration_seconds` 0.8,
  `loop` false. `prompt_influence` at the default 0.3 for take one; raise
  to 0.6 only if the take wanders. Exact repeat counts are not always
  followed, so each hit is its own file. Three takes of each; keep the
  one that sits in the mix without masking.
- Placing: an effect sits within one frame of the visible event; a hit
  starts 1 to 2 frames early so the peak lands on the frame (the door's
  closing frame, the first frame of the whoosh's move). A sound beat is
  one accent per three seconds at most; 20 s carries four to six sound
  beats, so a door and a whoosh and a bed is within that.

### The named artist

I do not put a named artist, song, label or publisher in a prompt or a
plan: the music terms forbid it, a plan that names one returns
`bad_composition_plan`, and output must not imitate a recording artist's
voice or likeness. A sound-alike is declined. I ask the creative director
what they hear in that artist: tempo, instruments, energy, era, the way
the drums hit, and write those down as the five answers, in our own
words. If they want the actual track or a copy of its hook, that is a
licensing question first (the sound-designer's trending-sound playbook),
decided by a person, and not made here. After the take, a person listens
for a recognisable hook; if one is suspected the take is discarded.
Vocals are off (`force_instrumental`), so no voice can imitate anyone.

### Two sound beds fighting

The clips already carry native sound (Seedance 2.5 audio is on by
default, hot, often with its own music guess, peaking at 0 dB). Rule: one
bed only.

1. Mute every native track on the timeline: free, reversible.
2. If one shot's own effect is wanted (a weight clank), I try Seed
   Audio 1.5 `stem_separation` on Higgsfield to take that effect alone;
   quality is not stated, so a person listens for watery highs and music
   bleed. Otherwise I rebuild the effect with `eleven_text_to_sound_v3`.
   The ElevenLabs voice isolator is for speech and does not split a mix.
3. If a shot is re-made anyway, it is re-made with `generate_audio` off
   in the field (not "no sound" in the prompt).
4. Lay one continuous bed across the cuts; where a join changes the
   ambience, crossfade 6 to 12 frames or hide it under a hit.
5. Solo each stem to prove only one bed is in the file.

### Mix and loudness

No destination spec was given, so I ask for it; without one, web and
social defaults apply and are logged as assumptions: about -14 LUFS
integrated, true peak -1 dBTP or lower (-2 if the encode overshoots);
broadcast would be -23 LUFS, short-term max -18, -1 dBTP. Effects hit
above the bed without clipping (stems at -6 dBFS peak or lower before the
bus), limiter last and no more than about 3 dB. The bed sits well under
any voice if one is added. Measure the export, not the timeline meter.
Phone speakers lose bass below about 150 Hz: add the 1 to 4 kHz transient
to the slam so it survives a phone. A listen on a phone, earphones and in
a noisy room is a person's, so it is `not heard` until done.

### Estimate (2026-12-11; ElevenLabs pricing read 2026-12-10)

Music USD 0.15 a minute, whole minutes assumed, three takes USD 0.45.
Effects USD 0.12 a minute each; six takes (two sounds, three each) USD
0.72. Total about USD 1.17 (AED 4.30). Rights: media rights on the plan
cover online and offline commercial use but not film, TV or radio; if the
spot will air on TV or radio, it needs Enterprise Music terms, so I ask
where it runs before making the bed. Free plan is non-commercial. The
tier at creation governs.

### Accept checks

1. Bed length 20.0 s (within 2 s before trim, exactly 20.00 after),
   clean ending, no cut-off, no long tail beyond the plan.
2. Measured tempo within 2 BPM of the stated one; beats on whole frames.
3. No vocals, no lyric words, no recognisable hook, no artist named.
4. Door slam within one frame of the visible closure; whoosh starts with
   the move; each peak below -1 dBFS and not clipped.
5. One bed in the file (solo test), native tracks muted or separated.
6. Export loudness and true peak measured against the target and logged.
7. Plan tier, model ids, takes kept and prices on the sheet.

## IQ2-9: one wrong thing in a good clip (Dar Interiors)

### Regenerate or edit

Edit, not regenerate. Seedance has no `seed` and no `negative_prompt`
field, so a rerun gives a different clip and I would lose what is right.
Two faults, two repairs. The order matters: the face first (an edit can
change the light), the flicker last (before the grade).

### Fault A: a stranger's face in the framed picture

The cheapest lane first, because nothing is regenerated:

1. Composite, in the edit: track the picture frame (a planar track if the
   camera moves) and lay the studio's own approved artwork over it, with
   the frame's glass reflection and the light kept. Everything else is
   the original pixels. This works if the frame stays visible and not
   covered. It costs no model call.
2. If the camera move or occlusion makes the track bad: Seedance 2.5
   `video-edit` (`prompt` and `video_url` required; send no `duration`;
   framing and length follow the source). It bills the whole source
   length, so 10 s is billed as 10 s however small the change: 10 s at
   1080p is 160 credits, USD 7.84 (AED 28.8) on the generation rate; the
   edit rate itself is not on the pages (not found), so the host's
   estimate decides. It regenerates the clip, so nothing is guaranteed:
   frame 0 and the last frame are checked as unchanged, and if it changes
   a face or a hand, the shot is redone, not patched.
3. Genjutsu object swap (`higgsfield/genjutsu/object-swap/v1.0`): the
   source is 1080p, so it clears the 409,600 pixel floor and the 4 s
   minimum. `image_urls` carry the new picture, `resolution` 1080p (never
   480p, 4db). About 60 credits per 5 s at 1080p, so 10 s is 120 credits,
   USD 5.88 (AED 21.6), "about", to be quoted with `/estimate`. It is for
   an object, so the picture-in-frame may be less reliable than a plain
   composite.

Prompt wording for lane 2 that keeps the rest still (our words): "Replace
only the face inside the framed picture on the wall with an abstract,
non-figurative artwork in warm neutral shapes, same frame, same glass,
same reflections. Keep everything else exactly as in the source: camera,
framing, furniture, colours, light, shadows, motion, timing and length.
No other change." It says what changes, then what stays, then what must
not bleed in. There is no negative field, so the exclusion is a sentence.
I avoid "very still" and "frozen" (the pack lists them as warnings that
can make a statue), and say "nothing else moves" in plain terms.

### Fault B: a flicker at 6 s

1. Look at it frame by frame. If it is a short global brightness dip of
   a few frames, a keyed exposure correction in the edit repairs it with
   no model.
2. If it is shimmer or uneven, use Higgsfield's Video Deflicker, used
   before the grade. Its fields, limits and price are not on the pages I
   hold (not found), so I read its page and take the host's estimate.
3. Do not fix it by upscaling or by a re-render. Check it again after
   lane 2, since a regenerated clip can bring a new flicker.

### Limits

Edit bills the full length; no seed; the output of an edit may differ
slightly in colour or timing, so the frame rate (24) and size (1080p)
are read back and conformed in the edit if they moved; a face or hands
changed by the edit means redo, not patch; no upscaling after, the clip
is already at the delivery size. The picture in the frame is the studio's
own work, so rights are theirs; a face that resembles a real person is a
reason to remove it (no look-alikes of real people), which this does.

### Cost logic

Composite and keyed exposure: no generation spend, only edit time. One
model edit: 160 credits. Add deflicker only if needed, price from the
host. Expected USD 0 to 8; worst USD 16 for two edits (2 attempts max,
never a third).

### Proof I keep

The original clip untouched, with its file hash; the edited clip and its
hash; the tool, mode, model, prompt, request id, credits and date; a
frame at 0, at 6 s and at the last frame, before and after, side by side;
a frame difference outside the picture frame showing nothing else moved;
the flicker frames before and after; the accept rows signed; no mark or
provenance signal stripped.

### Accept rows

1. Frame 0 and the last frame equal the source outside the picture.
2. The framed picture shows no face; the frame, glass and reflections are
   unchanged.
3. Nothing else in the clip moved, changed colour or changed light.
4. No flicker anywhere, checked frame by frame around 6 s.
5. Still 10 s, 24 fps, 1080p.

## IQ2-10: Arabic and English in one prompt (Falcon Logistics)

### Does it go in?

No, not as it is. The arithmetic, from Kling's own page (read
2026-12-11): the prompt is English-only up to 26,000 characters,
non-English-only up to 11,000, and a mixed prompt is limited by "a
weighted sum". The weights are not given (not found). Two readings:

- Reading A, each language uses its own share of its limit: 9,000 Arabic
  over 11,000 is 0.818, 6,000 English over 26,000 is 0.231; the sum is
  1.049. Over by 5 per cent: it does not go in.
- Reading B, a blended limit by share of text: Arabic is 60 per cent of
  15,000, so the limit is 0.6 x 11,000 + 0.4 x 26,000 = 17,000, and
  15,000 uses 88 per cent: it fits.

The two readings disagree, so I plan to the stricter one and treat the
document as over the limit. There is also the host: through Higgsfield,
other Kling pages cut a prompt silently at 2,500 or 3,072 characters, and
the Kling 4.0 field limit on the host's own schema is not in my pack
(not found): I read the schema before I submit. Whether Kling 4.0 has an
API endpoint on Higgsfield, or only the connector, I also check first.
Last, a 15,000-character prompt is wrong craft: one subject, one action,
one move per shot. Fifteen thousand characters make the model average.

### What I cut or split, and how

1. Split by shot. One request per shot, joined in the edit. Each prompt
   stays at or under 2,500 characters (the host's smallest known cut-off),
   and I aim for 600 to 1,500. A film of 6 to 12 shots uses the whole
   document without one request carrying it. Kling 4.0 makes 3 to 30 s;
   shots are 4 to 10 s.
2. Arabic dialogue notes leave the prompt. Spoken Arabic from a video
   model is not shown to work (no maker page states Arabic speech or text
   quality), so the lines become a script for a separate voice
   (ElevenLabs, `eleven_v4`, `ar`), checked by transcript and the
   attested-usage voice step. Whatever must be said is laid in the edit.
3. Arabic scene notes become short English action prose, one subject, one
   action, one move, with an English gloss for any Arabic term the model
   needs. Arabic is allowed but has less room (11,000 against 26,000). The
   Arabic editor checks the English against the Arabic notes. Place names
   and brand names stay as written.
4. English camera notes are kept, one camera instruction per shot ("slow
   dolly in", "static"), with start side, direction and end. The rest of
   the camera text is cut.
5. English sound notes become one sound sentence per shot: what is heard,
   its source and distance, who speaks, and "no music" if a bed is laid.
   Music and effects go to separate tracks.
6. Repeated notes, client requirements, brand rules and legal text move to
   the brief and the accept rows: they steer review, not the model.

### What is sent as settings or inputs, not words

- Fields: `duration` (3 to 30 whole seconds), `resolution` (720p, 1080p
  default, 4k only on a written ask), `dynamic_range` (sdr unless asked),
  `aspect_ratio`, `audio` (native or original). "4K" or "HDR" in text does
  nothing; a set duration or ratio beats the prompt.
- Inputs in `contents[]`, each with an id used as `@id` in the prompt and
  its job named ("keep the vehicle from @image_1"): up to 10 images, 5
  reference videos, 1 base video, up to 7 elements, up to 3 voices, 15
  inputs in all. The vehicles, the yard and the people come as references
  and elements (the client's own pictures are the real product, 4da),
  not as paragraphs of description.
- Not asked of the model: Arabic lettering on screen, a logo, a price. The
  renderer lays them.

### Checks

1. Count characters per prompt, by language, and keep each under 80 per
   cent of the stricter limit so an unknown weighting cannot cut it.
2. Put the must-keep content first and the exclusions in the last line,
   within the limit, so a cut never removes a clause silently.
3. Read back the body the host accepted; a 422 means a field of another
   family was sent: every Kling family has its own list.
4. Make the hardest shot first, once, at delivery tier; compare with its
   shot row: subject, action, move, end state, sound as written.
5. No Arabic or English text in frame; the Arabic voice passes transcript
   and the attested-usage step before release; a person listens.
6. Cost per shot taken from the host's estimate (Higgsfield shows Kling
   4.0 at 12.5 credits for 5 s at 720p and 18.75 at 1080p, read
   2026-12-10); expect about USD 0.92 per 5 s at 1080p on Plus, so a
   60 s film is about USD 11 at one attempt, to be confirmed by the host.
