# Music: craft

Verified: 2026-12-10

How to brief a track, and how to tell a good one from a cheap one. API
fields are in [music-api.md](music-api.md). No generated music goes into
a client piece: these pages are craft reference and the briefs below are
for agency tests only.

## The five answers

Every prompt answers genre, mood, instrumentation, tempo and production
era. A question left open is answered by the most average choice [S20].
Decide all five. Example: "French house, 122 BPM, filtered disco sample
chops, sidechained bass, tight four-on-the-floor kick, rooftop-at-sunset
mood, warm analog glue" [S20].

## Levers that move the result [S20]

- Studio words change the mix: sidechained, close-mic'd, bone-dry, tape
  saturation, plate reverb. No vocabulary: describe the room.
- Name an era to set production character; the era can change inside a
  track.
- State BPM and key ("130 BPM", "in A minor"); the model holds them well
  enough to layer another recording over it.
- Narrate arrangement in order with small words: "start with just",
  "then", "bring in". Mark silences, or the model fills them.
- Delivery words for voices: whispered, belted, conversational,
  stacked harmonies.
- Loops: bars, BPM, key and exclusions ("no melody, just drums").
- Length: say "60 seconds" or set `music_length_ms`.
- Lyrics: by default most prompts get lyrics; add "instrumental only", or
  set `force_instrumental` in the API [S20][S5].
- Isolation: "solo piano in C minor"; "a cappella female vocals" [S20].
- Longer prompts do not always give better music; short evocative words
  invite surprise [S20].

## Briefs for marketing pieces [judgment]

1. Reel bed, 15 s, instrumental: "Warm lo-fi hip-hop, 88 BPM, dusty
   drums, soft electric piano, no vocals, light and unhurried, starts
   with just drums for one bar, then piano". Leaves room for a voice.
2. Retail sting, 5 s: "Bright pop pluck motif, 120 BPM, ends on a clean
   stop at five seconds, no reverb tail".
3. Podcast bed, 60 s: "Minimal acoustic, 70 BPM, fingerpicked guitar,
   very sparse, instrumental only, steady level for speech".
4. Ramadan evening piece: "Gentle oud and soft percussion, 76 BPM,
   instrumental only, warm and reflective, no heavy drums" [judgment].
5. Branded sonic motif: use a finetune on the client's own tracks (see
   below), not a prompt copied from a famous song.

Never name an artist, song, label or publisher in a prompt; the terms forbid it
[S12]. "Arabic Groove" is a curated finetune in the app [S4]; whether it fits a
client is for the reader panel and `packages/audio-check` to judge.

## Making room for a voice

Music under speech sits 12 to 18 dB below the voice, never under 12
[judgment], with a gentle dip
around 1 to 4 kHz where speech lives [judgment]. Ask for "sparse,
steady, no lead melody" and avoid vocal samples, or the voice and the
track fight. A prompt that says "instrumental" is not enough on its own:
use the API flag.

## Judging a track (checklist)

1. Length within 2 seconds of the brief.
2. Ends cleanly (no cut-off, no long tail beyond the plan).
3. Stated BPM holds: tap or measure; drift above 2 BPM is a fail
   [judgment].
4. No unrequested vocals; no lyric words you cannot read aloud to the
   client.
5. No near-copy of a known song: the audio is matched against known
  hooks by fingerprint; if a near-copy is suspected,
  discard and do not publish [S12].
6. Level and balance: no clipping; low end controlled on small phone
   speakers [judgment].
7. Fit with the voice and with the cut: bring it under the actual edit.

## Cheap tells

- Mushy transients and smeared cymbals on sustained hi-hat patterns.
- Vocals that slur or invent words, especially in Arabic or mixed language
  lyrics (judge by audio-check and the reader panel; the platform states no
  quality figure for Arabic singing).
- Endless building with no payoff; sections that repeat identically.
- Generic "corporate" feel with stock brightness: the five answers were
  not decided.

## Rights and marking

No client piece carries generated music (closed for clients) ([terms and
rights](terms-and-rights.md)) [S12].
Check the plan against Exhibit A before commercial use, especially radio
and film, and clear the output yourself [S12]. C2PA can be asked for on
mp3 files [S5].

## Audio reference and finetunes

Audio Reference needs a track you own, and guides sound but is not a
remix tool [S4]. A finetune on client-owned tracks can build a brand
sound; the page says uploads are screened, and enterprise customers may
train on catalogues they exclusively own [S4]. A finetune costs USD 1.50
[S11].

## Choosing

Read 2026-12-14 [S17402]: a prompt answers genre, mood,
instrumentation, tempo and era; what is left open the model fills
with the most average choice.

- A brand bed: answer all five, add a BPM and a key, say
  "instrumental only", since most prompts get lyrics by default.
- A loop: state bars, BPM, key, and what is banned ("no melody, just
  drums"); for loops the exclusion is the prompt.
- A cue that changes: narrate in order with "start with just ... then
  bring in"; unmarked silence gets filled.
- A voice-over sits on top: leave the mid range thin; see "Making
  room for a voice" above.
- Exploration: short evocative keywords; long detail is not better
  [S17402].
