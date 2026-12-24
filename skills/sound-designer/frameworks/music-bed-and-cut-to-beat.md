# Music beds and cutting to the beat

Verified: 2026-12-21

Read when a short ad needs a music bed made or chosen, when a cut
must follow a beat, or when a bed must be fitted to a new length. It
extends [beat grid and sync](beat-grid-and-sync.md) (frame arithmetic,
finding a grid) and [music direction](../../video-editing/music-direction.md)
(genre, motifs, rights). Lines carry ids (`MUS1`). Frame numbers are at 30
fps unless a line says 24, the rate of a cinematic film. [judgment]

## Pick the tempo before the track

- MUS1. Tempo follows the cut, not the genre. Fast cuts (one shot
  every 1 to 1.5 s) want 110 to 130 bpm; calm pieces with 2 to 4 s
  shots want 70 to 95 bpm. A retail offer reel is 115 to 128; a
  clinic or villa film 70 to 90.
- MUS2. Prefer a tempo whose beat is a whole number of frames at the
  cinematic film's 24 fps: 120 bpm is 12 frames, 96 bpm is 15, 90 bpm is
  16, 80 is 18, 72 is 20. Then every cut lands on a frame with no
  rounding. Other motion at 30 fps: 120 bpm is
  15 frames, 100 bpm is 18, 90 bpm is 20, 75 bpm is 24.
- MUS3. A bar is 4 beats: 2 s at 120 bpm (48 frames), 2.5 s at 96
  bpm (60 frames), 2.67 s at 90 bpm (64 frames), all at 24 fps.
- MUS4. A film is a whole number of beats when `seconds x bpm / 60`
  is whole: 15 s is 30 beats at 120 bpm, 24 beats at 96 bpm; 12 s is
  18 beats at 90 bpm. It is rarely a whole number of bars, so plan
  the last beat as the end with a clean stop (MUS9), not a bar line.
  Done when the beat count is whole to within 1 frame; if not, change
  the bpm, never the film.

## The shape of a short bed

- MUS5. Four parts for a 15 to 30 s ad: a hook (first 1 to 2 bars,
  one sound and one rhythm, no melody under the first spoken word), a
  build (bars 3 to 4), the payoff (the offer or reveal on a downbeat)
  and a clean end (a stop or a short tail, never a fade out for a 15
  s piece).
- MUS6. For a voice-led ad, the bed is a floor: sparse, steady, no
  lead line in the speech band. The payoff may open up after the last
  word.
- MUS7. For a music-led ad (no speech), put the biggest change (a
  drum fill, a new layer) on the reveal downbeat and nowhere else.
- MUS8. First three seconds for sound-off viewers: the picture and
  captions carry them; the bed starts anyway at low level so a
  viewer who turns sound on is not met with silence. [judgment]
- MUS9. End: a stop on the last frame of the logo or call to act is
  the tidiest. A reverb tail (0.3 to 0.6 s) is allowed only if the
  platform does not cut at the last frame.

## Cutting to the beat

- MUS10. Hard scene changes land on a downbeat or the beat before
  it; a small move (a push, a text pop) lands on an off beat. A cut
  that falls between beats reads as a mistake to a trained ear.
- MUS11. Snap a cut within 2 frames of the beat; a half-beat late is
  heard, a 1 to 2 frame offset is not. Move the cut, not the music.
- MUS12. Not every beat is a cut: cut on bar starts, or every second
  beat for a calm piece; a cut on every beat at 120 bpm is a 0.5 s
  shot and is only for a montage.
- MUS13. Phrase edges: new sections of the track start at bar 1, 5,
  9. Put a scene change or a new product there, not at bar 3.
- MUS14. Accents (hits, text pops) follow the bed's own accents: the
  kick on the beat, a clap on 2 and 4. An accent between them is a
  syncopation and is only fine when the bed has it.
- MUS15. Honour a speech window: cut to the beat, but never cut on a
  word start if the word is the point; a cut half a beat after the
  first word is better than on it.

## Fitting a bed to a new length

- MUS16. Cut on a bar line at a low-energy point (the start of a
  phrase), never through a note. Crossfade 6 to 12 frames, longer on
  pads, shorter on drums.
- MUS17. To shorten: remove a whole 2 or 4 bar loop from the middle,
  keep the hook and the ending. To lengthen: repeat a 2 or 4 bar
  loop from the middle, not the hook.
- MUS18. Loops need at least 8 s of unrepeated material, or two
  copies offset by 2 s and crossfaded; a 4 s loop is heard.
- MUS19. Make a variant: a 15 s cut-down uses the same bed, the same
  tempo and the same last bar as the 30 s master. A cut-down on a new
  track is a different piece.
- MUS20. Check the join alone: cut the
  bed 2 s either side and give it to the listening tool. A click, a pitch jump
  or a rhythm stumble is a fault.

## UAE taste and timing [judgment]

- MUS21. Arabic voice-over over a vocal track: never. Words in two
  languages at once; use an instrumental bed. Ask for it and confirm
  with the voice-free check (below).
- MUS22. Oud, qanun, soft frame drum and ney read as local warmth;
  use them for heritage, hospitality, Ramadan and National Day
  tones, with a light touch and no pastiche. Contemporary retail and
  tech pieces use modern pop, electronic or lo-fi.
- MUS23. Ramadan evenings (family, food, charity): slower (70 to 85
  bpm), softer percussion, no heavy drops, no riser into a sale. The
  call to prayer is not music: never use it as a bed or a sting.
- MUS24. Clearances: a library or generated bed with a written
  licence for business use and the platform. A viral sound lifted
  from a platform's library is for that platform only, in that
  platform's own tool.

## Checks a reviewer can apply

- MUS25. Measured: tempo (measured, not the asked one), the beat
  offset, the length against the film, no vocals (`checkVoiceFree`
  passes, voice stem at least 25 dB below), end level (the last 0.5 s
  is quieter than the last bar or is a clean stop), true peak.
- MUS26. Heard (by the listening tool): the hook lands before the first
  second of speech; the payoff is on the right frame; the bed does
  not shout under the voice. Where the tool has not run, write "not
  heard".

## Choosing

- A bed for a built reel: a licensed instrumental bed (a generated one
  only once the music plan covers client work), tempo measured. A client track:
  ask for the written
  licence; keep their tempo and fit the cut to it.
- Cut-to-beat: when the track is chosen first, plan cuts on bars.
  When the film is cut first, ask for a tempo whose beat is a whole
  number of frames and the length in whole beats.

## Failure modes

- The bed was asked at 100 bpm and measured 92: the grid slides. Use
  the measured grid, or ask again with the bpm and "steady, no
  tempo drift".
- The track has a vocal murmur: ask "instrumental only" and set the
  instrumental flag; run the voice-free check.
- The hook is a full melody and the voice starts at 0.3 s: they
  fight. Begin with drums or a pad for a bar.
- The 15 s cut-down is the first 15 s of the 30 s bed: it ends in
  mid-build. Re-edit so the last bar is the master's last bar.

Source: own synthesis of practice; frame arithmetic checked against
the beat grid file and its engine test; tempo and key control of the
music door from the music craft and API files.
