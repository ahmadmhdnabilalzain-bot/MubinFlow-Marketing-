# Answers: independent questions, film, speech and sound (IQ2)

Part 1 of 4: IQ2-1 and IQ2-2. Parts: `answers-iq-film.md` (IQ2-1, 2),
`-b` (IQ2-3, 4), `-c` (IQ2-5 to 7), `-d` (IQ2-8 to 10).

Answered as the generation specialist, from the agent's own pack and the
shared packs it links (Higgsfield, ElevenLabs, platform-specs). Written
2026-12-11. Every price is the pack's dated figure (read 2026-12-10), not
a quote from the host. The host's estimate for the exact request is the
authoritative figure and is taken before any spend. No paid call has been
made for these answers (4cn). A fact the pack does not state is marked
"not found"; a view of mine is marked [judgment]. Dirham figures use
3.6725 to the dollar.

## IQ2-1: iftar film, Gulf voice (Sahab Dates)

### What the founder asked, in two parts

"The Emirati accent, not Egyptian" is two things: which words (register)
and which sound (accent). The pack states no Gulf or Emirati setting in
any tool. On Eleven v4 the accent of an Arabic read comes from the
voice's own training sample: a voice with an Arabic sample keeps that
accent, a voice sampled in another language reads Arabic fluently with
no accent of its own (ElevenLabs pack, arabic-and-gulf, S10). So the
accent is chosen by choosing a voice, and proved by test, not set.

### Route for the voice

- Separate voice, never the film model's own speech (sound method: a
  brand line, Arabic, any length goes separate). Seedance audio is off in
  the field (`generate_audio` false), not by writing "no sound".
- Tool: ElevenLabs speech, `POST /v1/text-to-speech/{voice_id}`.
  Model `eleven_v4` named in every call (the default is an old model).
  `language_code` `ar`. v4 has two sliders only, Stability and Similarity;
  no Style, no Speed, no SSML. Start at the defaults (0.5, 0.75) and
  change one at a time after three takes.
- Pace is set by the script (short sentences, punctuation), not `speed`.
  A fixed `seed` per voice so takes compare fairly.
- Output `mp3_44100_128` for the proof; `wav` or `pcm` at 44.1 kHz only
  if the plan tier allows (Pro and above). Paid plan only: the Free plan
  is non-commercial and cannot use library voices by API.
- Register: a date seller is retail and food, where Gulf colloquial is
  natural. By the pack's rule I write MSA unless the lines pass the
  gulf-reader's attested-usage check. So the script is MSA with at most
  one colloquial phrase, and any colloquial line goes through that check
  (two blind reads, back-translation, two dated Gulf sources per phrase).
- Casting: a person shortlists three to five voices whose own sample is
  Arabic, hears each on the founder's own line (never on demo text).
  The dated list (read 2026-12-10) holds candidates, never a pick:
  Yousuf (narrator), Mohammed, Fares (advertising), Hamad. Every Gulf
  voice there is labelled `ar-SA`; "Emirati" is the uploader's word. One
  generation file calls Khalifa robotic in rhythm, so he is out for a
  warm read. Prefer a 730-day notice period for a brand voice and log the
  voice id, model and notice days.
- Script rules: numbers and "dirhams" as Arabic words; the brand name
  tried in Latin inside the Arabic sentence first, then in Arabic letters
  as the founder says it; one breath per sentence; tashkeel only where a
  word reads two ways.
- Words and time: 70 words at 2.5 to 3 words a second is 23 to 28 s.
  The slot is 0.3 s after the first frame to at least 0.4 s before the
  last: about 29 s. It fits, with little air. Measure the proof to 0.01 s.
  Within 4 per cent of the slot, trim gaps; over 4 per cent, cut a word.
  Never speed past 1.1. The cut follows the Arabic, not the reverse.

### What I promise about the accent, and what I do not

- I promise a voice whose sample is Arabic, chosen by ear on the real
  line, with a transcript check (Scribe or Gemini through the relay) and
  Gemini's accent rating for the UAE on its first 15 seconds, all logged.
- I do not promise "Emirati". No page states a quality figure for Gulf
  Arabic. Gemini's rating is evidence for a person's release, not a
  native listener (4cx); I never mark the Arabic "approved" myself.
- Not Egyptian: I do not use ElevenLabs dubbing for this (its only Arabic
  dialect tag is `ar-EG`), and I drop any shortlisted voice a listener
  hears as Levantine or Egyptian. If no voice passes, the film ships in
  MSA read by the best-rated voice, and I tell the founder that plainly
  rather than call it Emirati.
- Reply if asked "will it pass for a local?": that is the listener's
  call, made on the proof.

### Picture, and how voice and picture meet

- Pictures first: six start stills at 9:16 (GPT Image 2.6, the host's
  picture default; `high` quality, 2k at most, never above the delivery
  size). The date product comes in as the founder's own photograph or is
  composited; no label drawn by a model. No words on screen, as briefed.
- Film: Seedance 2.5 `image-to-video`, six shots of 5 s (4 to 30 allowed;
  I avoid one 30 s clip, since identity and layout drift grows past about
  15 s). `resolution` 1080p (the delivery size for 9:16), `duration` 5,
  `bitrate_mode` high, `generate_audio` false. Ratio follows the still,
  so each still is made at 9:16. One action and one camera move per shot.
- Hands passing small objects is a known weak spot. Design the shots so
  it cannot fail: one pair of hands, one date, a slow push-in, no
  fingers crossing, medium close shots, the hardest shot made first.
- Iftar frame: sunset, a table at rest, warm light; nothing eaten in a
  public daytime scene; no party energy (Ramadan rules).
- Voice meets picture in the edit: the proof voice is measured, the cut
  is set to it, one continuous bed runs under all six joins.
- Music: `music_v2_5`, `force_instrumental` true, `music_length_ms`
  30000, prompt with no artist or song named: "slow solo oud with soft
  frame drum, 72 BPM, warm and unhurried, sparse with room for a voice,
  no vocals, no lead melody, ends on a held note". Measure the tempo got
  and plan on the measured number. The bed sits about 18 dB under the
  voice. No call to prayer as decoration. Export about -14 LUFS with true
  peak -1 dBTP or lower (no destination spec given, so logged as an
  assumption); measure the export.

### Estimate (2026-12-11; pack figures of 2026-12-10, not a host quote)

- Film: Seedance 2.5, 1080p, 80 credits per 5 s, so 6 shots is 480
  credits; at USD 0.049 a credit (Plus, derived) USD 23.52 (AED 86.4).
  The API floor of USD 0.1177 a second is a floor, not the price.
- Stills: 6 at 1.75 credits, two attempts: 21 credits, USD 1.03.
- Voice: three voices on a 200-character excerpt, then four takes of
  about 400 characters: about 2,200 characters at USD 0.08 per 1,000,
  USD 0.18. Music: three takes, whole minutes assumed, USD 0.45.
- Expected total about USD 25 (AED 91). Worst case, two attempts on every
  shot: about USD 49 (AED 179). "Budget for tests is small": there is no
  cheap test of the film (4db, no draft or 480p). The tests are the
  stills, the voice proof and the hardest shot at delivery tier, so the
  small budget goes there and the film is rendered once at the tier that
  ships. If the money reserved is below the worst case, I cut shots to
  four (20 s of picture, the voice set to fit) and tell the Creative
  Director, never a lower tier.

### Accept checks

1. Transcript of the take equals the approved script word for word;
   every number and the brand name are read as written.
2. Gemini accent rating for the UAE logged; the register is the one
   approved; no Levantine vowel, no Egyptian cadence, no digits read out.
3. Voice length within 4 per cent of the slot; measured to 0.01 s.
4. First frame of each shot equals its still; the dates and hands keep
   the same count and shape from first to last frame; nothing drawn on
   the label; no words anywhere.
5. One bed only: Seedance audio off confirmed by soloing the file.
6. Loudness and true peak measured on the export; phone-speaker listen
   marked `not heard` until a person has done it.
7. Voice id, model, plan tier and consent or licence note on the sheet.

Not done by me: a person hearing the Arabic and releasing it.

## IQ2-2: "high quality, like cinema" (Najm Developments)

### What I do with "as sharp as possible"

It is a wish, not a resolution. Under the ledger there is no 4K without a
written ask (4dc), and the delivery ceilings file says the default is the
destination's size. So I ask the account manager for one thing in
writing: the event screen's native resolution, frame rate, whether the
chain is HDR, the file type and the sound spec. Until it arrives I plan
1080p.

### What I say about 4K

4K costs more and is slower, and a screen scaler can lift a clean 1080p
master. If the venue's written spec asks for 4K, then 4K is made in the
model, not by an upscale of a 1080p clip: Seedance 2.0 at `4k` (proven on
2.0, clips up to 15 s, so three 10 s shots fit), or Kling 4.0 `4k`.
Seedance 2.5's own 4K is unproven (its pages disagree), so it is never
set. Topaz is dropped (4do). An upscale after acceptance to the delivery
size is allowed but never repairs bad motion; a re-render at a higher tier
is a new attempt, not an upscale.

### Model, mode and settings

- Three renders, three places: a walk-through is three shots of about 10
  s, one camera move each, in the floor plan's order: lobby, pool, unit.
- Model: Seedance 2.5, mode `image-to-video`, one render per shot as the
  start frame. Client renders are the real product (4da); the renders are
  never redrawn. Ratio follows the image, so each render must already be
  16:9; if one is not, I extend it by the host's outpaint, I do not crop
  in the prompt.
- `duration` 10, `resolution` 1080p, `bitrate_mode` high,
  `generate_audio` false (the venue gets one controlled mix; a native bed
  under a laid one doubles the music).
- Dynamic range: SDR. HDR is a Kling 4.0 setting (`dynamic_range` hdr, at
  1080p or 4k only, adds 0.3 units a second at 1080p). I set it only if
  the venue's chain is HDR and says so in writing.
- Frame rate: no field on the Seedance 2.5 pages I hold (not found).
  I read the delivered rate with ffprobe and conform in the edit to the
  venue's rate; the editor decides if they differ.
- Ratio 16:9 stays a field/still property, not words in the prompt.
- Prompt per shot (built from the brief, not copied): "Keep the framing,
  furniture, finishes and light of the first frame unchanged. Slow push-in
  along the walkway, camera only; nothing else moves except steady water
  ripples. No people, no text, no signage drawn, no new objects."
  The layout line for the room is pasted word for word in each prompt.
- Sound: ambience from sound effects v3 (`eleven_text_to_sound_v3`, a
  quiet hotel lobby and a pool, `duration_seconds` 10 each, one take
  kept of three) and an instrumental bed from `music_v2_5`
  (`force_instrumental` true, `music_length_ms` 30000, tempo stated and
  then measured). Music about 18 dB under any ambience peaks; mix once,
  loudness to the venue's number (default -14 LUFS, true peak -1 dBTP,
  logged as an assumption; broadcast would be -23 LUFS).

### Order of tests (no draft, every render is a real attempt, 4db)

1. Get the venue spec in writing (screen, rate, HDR, sound, file).
2. Audit the three renders: count windows, doors, fixed furniture,
   finishes, light direction; write a one-line layout per room; choose
   the widest, sharpest render per room as the locked reference.
3. Pool first, because water and reflections are the hardest. Render once
   at 1080p; drift check on frames 1, middle, last. If it holds, the rest
   usually do.
4. Lobby, then unit, same settings.
5. Sound: make the proof of the bed and the ambience; measure tempo,
   length and loudness.
6. Cut to the plan, not to the nicest frames; measure the export.
7. Only if 4K is asked in writing: quote Seedance 2.0 `4k` first, render
   the hardest shot, then the rest.

### Estimate (2026-12-11; credits table read 2026-12-10, Higgsfield [S35])

- Seedance 2.5, 1080p: 80 credits per 5 s; 30 s is 480 credits; at USD
  0.049 a credit (Plus) USD 23.52 (AED 86.4). Two attempts per shot at
  worst: USD 47.04 (AED 172.8). Ultra's credit price is lower (about USD
  0.043) so the figure is a ceiling for a Plus user.
- Sound: effects three takes of two beds at USD 0.12 a minute, whole
  minutes assumed, USD 0.72; music two takes at USD 0.15, USD 0.30.
- Total expected about USD 24.5 (AED 90); worst about USD 48.1
  (AED 177). If 4K is asked: Seedance 2.0 4K is about 110 credits per
  5 s, so 30 s is about 660 credits, USD 32.34 (AED 118.8), and that
  row is "about": quote with `/estimate`. Kling 4.0 4K credits: not found.

### Accept checks on the three real renders

1. First frame of each shot equals its render (framing, ratio).
2. Window and door count, fixed furniture position, floor, wall and
   ceiling finishes, pool edge and shape, the view out of the window:
   all as in the render at first, middle and last frame.
3. No room, balcony, amenity or tower view that the renders do not show;
   no room larger or brighter than its render (a misleading claim about
   the property, refused).
4. No flicker, no melting furniture, no water that changes colour;
   one camera move per shot; each shot ends at the stated place.
5. Any text or signage in the render is untouched or composited.
6. The film is labelled as generated from the developer's renders, as
   the proof plan sets; `compliance` reads the property claims.
7. Sound: one bed, loudness and true peak measured on the export, a
   listen on the venue's own system marked `not heard` until a person has.
