# ElevenLabs: speech, sound effects and music, the maker's guide

Read 2026-12-24 (5aw). Own words only. Sources: ElevenLabs's
documentation pages, listed in org/guide-coverage/elevenlabs. The pack
skills/elevenlabs holds the longer working notes.

## Speech

- Official: v4 and v3 take audio tags in square brackets, punctuation,
  capitals and ellipses, and no SSML break tags; older models take
  break tags up to 3 seconds, and many in one request unsettle the voice.
- Official: describe the voice quality wanted, so a tag is not read as a
  sound; match tags to the voice and test them on it.
- Official: ellipses add a pause, capitals add stress; a narrative,
  script-like style steers tone and pace.
- Official: speed 0.7 to 1.2 (default 1.0) on older models only;
  extremes hurt quality. v4 has no speed setting.
- Official: write numbers, dates, money, phones, links and units as they
  are spoken; normalisation is on by default but smaller models miss.
- Official: fix a name with IPA between slashes on v4, or a phoneme or
  alias tag where the model takes it, and check it by listening.
- Official: several speakers need a voice each; keep dialogue text to
  2,000 characters a request and split longer scripts.
- Official: output varies between runs; a seed helps, not fully.

## Eleven v4

- Official: v4 is advised over v3; it takes Stability and Similarity
  only, plus Clone Strength for a professional clone (start at 0%);
  no Style or Speed slider and no SSML. v4 Turbo is the fast variant.
- Official: the same language keeps a voice's accent; another language
  comes out native, so test an accent you need to keep, Arabic included.
- Official: a clone copies the recording's faults too: give it clean
  audio in one speaking style.
- Official: older models: stability about 50, similarity about 75, style
  0, then small changes; a native voice of the language sounds best.

## Voice design, remixing and voice changer

- Official: name the language and regional variant in the first
  sentence; then age, gender, tone, accent, pace, persona and emotion.
- Official: say intonation when you mean intonation; "accent" can shift
  the dialect. Leave effect words (reverb, echo, phone) out.
- Official: ask for clean audio quality, unless a rough sound is wanted.
- Official: the preview text should suit the voice described.
- Official: remixing changes age, accent or delivery of your own or a
  default voice; accent changes work best within the voice's language.
- Official: the voice changer keeps the performance; take a few takes,
  and convert accents only between similar ones.

## Sound effects

- Official: describe the action, setting, atmosphere and performance,
  not a broad category; wording changes the result.
- Official: a sequence is said in order ("then", "followed by"); long or
  tricky sets are made in parts and layered.
- Official: exact repeat counts are not reliably followed.
- Official: use audio terms where they fit: impact, whoosh, ambience,
  one-shot, loop, stem, braam, glitch, drone.
- Official: prompt influence starts at 30% in the app.
- Official: 0.1 to 30 seconds, set or automatic; loop for longer
  ambience; prompt influence trades literalness for variation.
- Official: use eleven_text_to_sound_v3; v2 is removed on 1 March 2027.

## Music

- Official: decide genre, mood, instruments, tempo and era; what is
  left open gets the most average choice.
- Official: production words move the mix (close miked, tape, plate
  reverb); describe the space if the word is unknown.
- Official: a stated BPM and key are followed.
- Official: narrate the arrangement in order and mark silences.
- Official: say "instrumental only" for no vocals; time vocals with
  cues such as "lyrics begin at 15 seconds".
- Official: loops and exclusions state bars, BPM, key and what is
  banned.
- Official: stems: "solo" before an instrument, "a cappella" before a
  voice.
- Official: 3 seconds to 10 minutes; use music_v2_5; music_v1 is removed
  on 31 January 2027.
- Official: for set sections use a composition plan instead of a text
  prompt: up to 30 chunks of 3 to 120 seconds; the first chunk's styles
  set the tone (give six or more); styles in English, lyrics in any
  language; section names in [ ], short cues in { }.
- Official: to change one part of a song, keep the rest as audio
  reference chunks and regenerate only that chunk.
- Official: a reference track of about 30 seconds guides style, is
  copyright screened, and is no genre change tool.
