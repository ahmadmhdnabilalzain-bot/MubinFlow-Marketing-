# Sound finishing
 Read when de-essing, setting side-chain ducking, converting sample rate,
matching two microphones, or making stems and a music-and-effects version.
Clean-up comes first (dialogue-cleanup.md); levels and loudness are in
mixing-and-loudness.md and loudness-standards.md. A the viewer's report or a
person confirms by ear (`viewer-or-check`). Numbers are starting points.
[judgment]

## De-esser

- Use when "s" sounds sting: identify the band by measuring where the
  strongest sibilant energy sits (5 to 8 kHz for most voices; 4 to 6
  kHz for male voices, 6 to 9 kHz for female).
- Settings: a band-limited compressor on that band; threshold set so
  it acts only on sibilants (3 to 6 dB reduction), ratio 3:1 to 4:1,
  attack 1 to 3 ms, release 30 to 80 ms.
- Done when the reduction on a normal "s" is under 6 dB and no word
  sounds lisped; the lisp check is `viewer-or-check`.

## Side-chain ducking

Settings are in mixing-and-loudness.md. Wire the music track's
compressor to listen to the voice track (side-chain), not its own
signal. Done when the music dips only while speech is present and
returns within the release time.

## Sample rate, bit depth, dither

- Video work runs at 48 kHz. Convert 44.1 kHz material to 48 kHz once,
  at the highest quality of the tool, at the start; never convert a
  file twice. Record the source rate in the ingest log.
- Work at 24-bit (or 32-bit float inside the editor). Export 16-bit
  files (many web and social formats) with dither: add low-level noise
  once, at the final reduction to 16 bit, and never dither a file
  twice. Lossy encoders (AAC) take 24-bit input; no dither is needed
  before them.
- Code-driven renderers expose resampling and bit-depth conversion in
  their audio filters. [S24]

## Stems and the music-and-effects version

- Stems are premixes by kind, each full length and in sync, at their
  mix levels: voice (dialogue), music, effects, and sometimes
  voice-over. They sum to the final mix without any gain change.
- A music-and-effects (M&E) version has no speech and no sound
  that carries words, so a dubber can lay a new language. It needs
  the music and effects at full length, with the room tone and
  background sounds that sit under dialogue added back so the gaps
  are not silent. Check: sum M&E and voice; the result equals the
  final mix within 0.5 LU. [judgment] This is a level match, not
  broadcast QC (R 128 QC is +-0.2 LU: loudness-standards.md).
- Name each stem file with the project, the stem and the version
  (media-management.md). A broadcaster may specify channel layout and
  stems; its spec governs (export-and-delivery.md).

## Matching two microphones and phase

- Match tone, not only level: compare the two voices' average
  spectrum; correct with 2 to 4 dB moves on up to three bands.
- Match room: add the same room tone and, if one is dry and one
  roomy, a little reverb to the dry one (decay 0.3 to 0.6 s, mix 5 to
  10 per cent). [judgment]
- Phase: two microphones on one source can cancel. Phase test: a drop
  of more than 3 LU of the mono sum against stereo (input 8) means
  phase problems; flip the polarity of one microphone and re-measure
  the mono sum; keep the louder result.
- Delay (a separate fix): a closer microphone hears the voice earlier;
  delay it by the extra distance divided by the speed of sound (343
  m/s, so about 2.9 ms per metre), for example 1 to 3 ms for a lavalier
  0.3 to 1 m nearer than a boom, then re-measure. [judgment]
- Never loudness-match by a single number: match short-term level
  with the voice speaking, and let the viewer's report or `audio-check` confirm.

## Failure modes

- De-essing a voice that is already dull: a lisp appears.
- Converting sample rate in several steps.
- Dithering a file that will be encoded again.
- Stems that do not sum to the mix.

## Filter settings read from the vendor, and runs (2026-12-14)

FFmpeg's reference [S14510], FFmpeg 6.1.1 here, synthetic tones: show the
direction, not a verdict on a real mix.

- `deesser`: `i` 0 to 1 (default 0, inactive until raised), `m` 0 to 1
  (0.5), `f` 0 to 1 (0.5); `s=e` outputs only the removed sibilance, the
  way to hear what is being cut. The band-limited compressor above is
  the alternative where the tool has no de-esser.
- Polarity test: two microphones recording one source can cancel. A 300 Hz
  tone in a stereo pair read -31.9 LUFS on the mono sum in phase and
  -70.0 (silence) with one channel inverted, so a mono-sum drop can be
  total. Flip one microphone's polarity and re-measure.
- Dither: `aresample=osf=s16:dither_method=triangular`; `dither_scale`
  0 to INT_MAX (1). A sine 70 dB down read -88.9 dB at 16-bit without
  dither and -90.0 with triangular dither against -91.1 at 24-bit; the
  overall RMS is not the test for dither (it moved by 1 dB); the reason
  is to turn quantisation distortion into steady noise, judged on a
  spectrum [judgment]. Dither once,
  at the final 16-bit reduction.
- `aresample` converts rate once; dither and rate conversion live in
  the same filter, so write both in one call.

## Choosing

- Stinging "s" on a clean voice: de-esser at 3 to 6 dB; none on a dull
  voice.
- Two microphones on one voice: polarity first, then delay (2.9 ms per
  metre), then tone match; skipping the order hides a cancellation.
- A deliverable at 16 bit (many web files): dither once at the end; a
  file going to a lossy encoder gets none.
- A dubbing request: M&E stem with room tone restored; a plain "no voice"
  bounce leaves holes where the dialogue sat.
