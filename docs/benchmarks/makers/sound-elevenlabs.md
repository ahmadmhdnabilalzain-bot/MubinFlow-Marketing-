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
- Official: speed 0.7 to 1.2, default 1.0; extremes hurt quality.
- Official: write numbers, dates, money, phones, links and units as they
  are spoken; normalisation is on by default but smaller models miss.
- Official: fix a name with IPA between slashes on v4, or a phoneme or
  alias tag where the model takes it, and check it by listening.
- Official: several speakers need a voice each; keep dialogue text to
  2,000 characters a request and split longer scripts.
- Official: output varies between runs; a seed helps, not fully.

## Sound effects

- Official: describe the action, setting, atmosphere and performance,
  not a broad category; wording changes the result.
- Official: a sequence is said in order ("then", "followed by"); long or
  tricky sets are made in parts and layered.
- Official: exact repeat counts are not reliably followed.
- Official: use audio terms where they fit: impact, whoosh, ambience,
  one-shot, loop, stem, braam, glitch, drone.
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
- Official: a reference track of about 30 seconds guides style, is
  copyright screened, and is no genre change tool.
