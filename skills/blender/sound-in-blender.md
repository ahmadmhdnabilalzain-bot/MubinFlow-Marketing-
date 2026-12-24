# Sound inside Blender, and where it leaves

Verified: 2026-12-10 (Blender 5.3).

Read for: what the sequencer does with sound and what must be done
outside it. Mixing craft and loudness targets are in
[video-editing](../video-editing/SKILL.md) `mixing-and-loudness.md` and
`loudness-standards.md`; do not restate them here.

Fits: what the sequencer does with sound and what must be done outside it.

Not for: mixing craft and loudness targets, which are in video-editing
`mixing-and-loudness.md` and `loudness-standards.md`.

## What Blender carries

- Sound strips play audio from a file and stay in sync with the
  timing stored in the source file; overlapping strips are mixed
  down at render [S18]. Volume is a property and can be keyframed,
  and the waveform reflects it [S18].
- Pitch is preserved under retiming from 5.0, on by default [S12].
- Output audio: codec, channels (mono to 7.1), sample rate, bitrate
  and volume are set in the output Encoding panel [S11].
- The engine's sound list: strips on separate tracks with gain keys
  for level, fades and ducking (`by`, `db`, `attack`, `release`);
  a picture clip's own sound is heard only at normal speed
  (engine-support.md).
- Background mode disables the audio device; mixdown still renders
  [S2].

## What Blender does not do (in our pipeline)

- Loudness: Blender's mixdown does not target a loudness. The final
  mix, loudness measurement and true-peak limit are done on the
  exported audio with a meter built to ITU-R BS.1770, and the film is
  re-wrapped without re-encoding the picture. Targets are the
  destination's, from `loudness-standards.md`. [judgment]
- Dialogue repair (noise, de-ess, room tone), music editing and
  sound design beyond fades and ducking: the sound designer's tools,
  not the sequencer's.
- Spoken-word timing from transcripts: take it from the transcript
  and place strips by frame.

## The split

1. Blender stage: lay strips, set gain keys, duck music under
   dialogue, write a **stem set** (dialogue, music, effects) and a
   guide mix.
2. Outside stage: repair, EQ, compression, final mix, loudness and
   peak, per destination.
3. Marry: put the final audio onto the finished picture without a
   picture re-encode when the container allows.
Rule: the picture render is never repeated for a sound change. If a
note changes sound only, the picture file stays and the audio is
swapped. That saves the whole render bill.

## Sync

- Sample rate: 48 kHz for video; resample sources at other rates
  before placing them, else drift appears over long files.
- A speed change on picture needs the same change on linked sound or
  a separate sound plan (engine-support.md).
- Frame rate: a 29.97 source in a 30 fps film drifts if retimed
  wrongly; set the project rate first (vse-proxies-sync-framerates.md).
- Waveform sync between cameras: line up the clap or a loud
  transient; confirm on a second transient 30 seconds later [S15].

## Ducking

Decide numbers by the playbook: music under speech by 12 to 18 dB (never under
12) with an attack of 80 to 150 ms and release of 400 to 800 ms for speech;
less for a music-led film. [judgment] The engine takes `by`, `db`, `attack`
and `release` as gain keys.

## Checks the agent can run

- Duration of audio equals duration of picture within one frame.
- No clipping: the peak in the guide mix is under -1 dBFS.
- Silence check: no unintended gaps over 200 ms.
- Sync check: transient in audio against its picture frame at the
  start, middle and end.
- Whether it sounds right: the listening tool hears the file; cite
  its report. The agent never claims it listened itself.

## Failure modes

- Music louder at the end: a fade or duck key missing.
- Out of sync after a speed ramp: sound not retimed.
- Muffled dialogue after a duck: the duck too deep or too long.
- Tinny file: a mono source placed as stereo with phase issues.

## Choosing

Deepened 2026-12-14.

- A film with music and a voice: lay strips, key the gain, duck
  and write stems; the final mix and loudness happen outside
  (the split above).
- A sound-only note after the picture is final: swap the audio
  into the file; never re-render the picture.
- Loudness proof: measure the delivered file with FFmpeg
  (audio-loudness.md in the ffmpeg pack); not Blender's meters.
- Near alternative: a DAW for dialogue-heavy work; Blender is not
  a mixing console.
