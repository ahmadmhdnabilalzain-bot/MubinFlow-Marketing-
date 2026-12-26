# Loudness by placement and the sound-off first three seconds

Verified: 2026-12-21

Read when a short piece is about to be exported, checked or handed
over, and the question is "how loud, how peaky, and does it work
muted". It extends [levels, ducking and bands](levels-ducking-and-bands.md) and
the loudness standards file in video editing. Lines carry ids (`LUD1`). Where a
platform page states no figure, the figure here is the product's own and is
labelled so. [judgment]

## Working targets in this product

- LUD1. Reel, story, short, feed video: -14 LUFS integrated, true
  peak -1 dBTP or lower, tolerance 2 LU either side. No platform page
  read states a target or a tolerance; this is the product's own
  choice (the delivery profiles hold it). Never write it as "the
  platform's requirement".
- LUD2. Audio ad (a spot for an audio service): -16 LUFS, -2 dBTP,
  tolerance 1.5 LU, stereo, 44.1 kHz, a bit rate of 192 to 320 kbps;
  the delivery profile holds the figures and where they came from.
- LUD3. A UAE broadcast or cinema spot: the buyer's delivery sheet
  decides. With none, the common broadcast recommendation (-23 LUFS,
  -1 dBTP, 0.5 LU) is a starting point only, labelled third party,
  not a UAE rule, and the file is held until the sheet arrives
  (levels file, "Loudness by destination").
- LUD4. A video for several placements: make one mix for the quietest
  and most dynamic placement and derive the rest, or mix the social
  one directly when no broadcast placement exists (loudness
  standards, "One mix, several destinations").
- LUD5. Louder is not better. A platform that turns a file down
  gives a squashed mix no benefit. Keep the voice within 2 LU of the
  integrated value in speech.

## Measuring

- LUD6. Integrated loudness, true peak and range in one pass:
  `ffmpeg -i f.mp4 -af ebur128=peak=true -f null -`. Read the
  Summary block: `I`, `LRA`, `Peak`. The audio-check package gives
  the same measures with a target and a verdict.
- LUD7. Normalise to the target in two passes: measure with
  `loudnorm=I=-14:TP=-1:LRA=11:print_format=json`, then run again
  with the measured values. A single pass can miss by 1 to 2 LU on a
  short file with quiet gaps. The delivery profile builds this
  filter from its own target.
- LUD8. A 6 to 15 s piece: integrated loudness is the loudness of
  the voice and the bed together; a long silent tail pulls it down.
  Measure the file as delivered, tail included.
- LUD9. Peaks: after the loudness is right, the true peak must be -1
  dBTP or lower. A lossy re-encode by the platform can raise peaks;
  hold the file at -1.5 dBTP when the margin costs nothing.
- LUD10. Gating: a mostly silent film reads loud once the quiet is
  gated out; a voice-led reel at -14 may sound 2 LU quieter than a
  music reel at -14. Mix by the short-term loudness of the voice
  (LUD5), then check the integrated value.

## Sound off and the first three seconds

- LUD11. Most feed views start muted. A piece that needs sound to be
  understood fails the first view. Test: check it with sound off; the offer,
  the product and the next step must be clear from picture and
  captions alone.
- LUD12. Captions: on screen by the first spoken word, inside the
  safe area, one to two lines (captions package). In Arabic or
  English, the captions are the piece's voice when muted.
- LUD13. The sound the viewer meets when unmuting: a bed already
  running at -14 equivalent, not silence, not a rising riser from
  nothing. A piece that starts with 1 s of silence loses viewers who
  turn the sound up and hear nothing.
- LUD14. A hook sound (a hit, a pop, a spoken word) in the first 0.5
  s helps a scrolling viewer who has sound on. It must be the real
  first event of the picture, not decoration.
- LUD15. The end: no louder than the body. A sting at the end is the
  same level as the bed's peak, not above it; an end that jumps 6 dB
  is the loudest moment on a muted-then-unmuted phone and is
  remembered as an annoyance.
- LUD16. Variants: a cut-down (6, 10, 15 s) keeps the master's
  tempo and loudness; measure each file, never assume.

## Phone check

- LUD17. Phone speakers have little below 150 Hz and are mono or near
  it. Fold the mix to mono (`pan=mono|c0=0.5*c0+0.5*c1`) and
  give it to the listening tool; anything that disappears or flips polarity is a
  fault.
- LUD18. Check a low-level copy too. A mix that is clear at low volume
  holds on a crowded train, in a car, or in a café.
- LUD19. Bluetooth earbuds delay the sound by 100 to 200 ms. The
  piece cannot fix that; a player aligns it. Do not nudge sync to
  suit earbuds. [judgment]

## Checks

- LUD20. Measured: integrated within tolerance, true peak at or under
  -1, no clipping (sample peak under 0 dBFS), no silence over 1 s
  inside the piece, loudness range under 12 LU for a short ad,
  stereo or mono as the profile says, sample rate 48 kHz for video
  (44.1 kHz for the audio ad), and the speech window gap of 12 dB or
  more.
- LUD21. Heard: the muted test passes; the hook has a sound; the end
  is not louder; the phone copy holds. The listening tool judges this;
  where it has not run, write "not heard", never "passed".

## Choosing

- Reel, story, short or feed video: take LUD1 (-14 LUFS, -1 dBTP); the
  delivery profile holds it.
- An audio spot: take LUD2; a broadcast or cinema spot: hold it for the
  buyer's delivery sheet (LUD3), never a made-up UAE rule.
- One film for several placements: mix for the quietest and most
  dynamic one and derive the rest (LUD4).
- A piece that will start muted: check it with the sound off first
  (LUD11 to LUD14), then set the level.

## Failure modes

- The file is -9 LUFS "to stand out": turned down on playback, with
  a flat voice. Re-mix to -14 with the dynamics intact.
- Only the muted version was checked: the sound has a click at the
  join. Give the join alone to the listening tool.
- A cut-down is the master trimmed: it ends mid-bar and 3 LU quieter
  because the build was cut. Re-edit from the stems and measure.
- Two languages, two levels: the Arabic mix is 4 LU under the English.
  Match them to the voice's short-term loudness.
- The platform's own library music is mixed into a paid ad: a rights
  fault, not a level fault; use cleared music (rights files).

Source: ebur128 and loudnorm filters of ffmpeg, run on this machine on
2026-12-21; targets from the product's delivery profiles (the code
states where each came from); the broadcast figure is the third party
recommendation the delivery profiles hold, read 2026-12-21.
