# Measured film QC: the numbers behind a picture and sound verdict

Read before a film verdict that rests on a file, not only on a viewer's
report. The eye pass still comes first
([the critique](../../frameworks/the-critique.md));
a measure finds faults and cannot find a missing idea. Verified:
2026-12-13. Every command below was run on this host with FFmpeg 6.1.1
and ffprobe on generated test clips; output lines quoted are real.
Scripts in this repository: [probe-report.mjs](../../scripts/probe-report.mjs).
Related: [video metrics](video-metrics.md), [artefacts](artefact-guide.md),
[timed text](timed-text-conformance.md), [tools register](qc-tools-register.md).

Tags: [S#] is a source in [sources](../../sources.md); [judgment] is the
pack's own rule; [run here] means the command was executed in this unit.

You have no command line: these commands are run by the
host or by someone with the tools. Ask for their output; with none,
the row is `held for machine check`, never a pass.

## 1. Read the file before you read the picture (ffprobe, MediaInfo)

Rule: write the container facts first, from a probe, never from the
maker's note. Command [S6801] [run here]:

    ffprobe -v error -print_format json -show_format -show_streams f.mp4

Pipe it to `node scripts/probe-report.mjs [spec.json]`. The script checks
frame rate (constant, and equal to the spec), field order, the four colour
tags, size, audio rate and the gap between stream durations.

Starting point: the spec is the platform's own ceiling sheet
([delivery ceilings](../../../platform-specs/delivery-ceilings.md)) or the
client's contract, written as `{"width":1920,"height":1080,"fps":25,
"sampleRate":48000}`.

Depart when: the file is a master for a later grade (a ProRes or DNxHR
intermediate), where bit rate and GOP are not the point and the colour
tags are.

Trap [run here]: a clip made by FFmpeg's own `testsrc2` source and encoded
without flags carries no colour tags. The probe printed
`fail colour-tags: untagged: color_range, color_space, color_transfer,
color_primaries`. A player then guesses (often BT.601 for small sizes), and
the same file looks different on two phones. Untagged is a fault to name,
not a detail.

MediaInfo [S6822] reads the same facts with a text or JSON view and adds
container-level items ffprobe prints less plainly (writing library, HDR
format flags, timecode track). Use it as the second reader when the two
disagree on a flag; ffprobe is the one the script reads.

## 2. Frame rate, field order, pulldown, drops

- Constant rate: `r_frame_rate` is the lowest rate that represents every
  timestamp; `avg_frame_rate` is frames over duration. Equal means
  constant; apart by more than 0.1 per cent means variable [S6801]. Phone
  files are often variable; a variable file drifts against an audio track
  when it is cut in some editors [judgment]. Fix by a re-encode at a
  constant rate before edit, then measure again.
- Field order: `field_order` prints progressive, tt, bb, tb or bt.
  Interlaced material shipped to a phone feed shows combing on motion.
  `idet` counts frames by type [S6800]:

      ffmpeg -i f.mp4 -vf idet -an -f null -

  Read the last "Multi frame detection" line: TFF, BFF, Progressive,
  Undetermined counts. Pass when almost all frames are Progressive.
  Trap [run here]: on my synthetic progressive clip `idet` printed TFF 99,
  BFF 71, Progressive 80 because the moving test pattern has hard
  horizontal edges. A synthetic or graphic-heavy clip fools `idet`; trust
  `field_order` first and use `idet` on real camera material only.
- Pulldown (3:2): a 24p film in a 29.97 or 59.94 container repeats fields.
  `idet` reports repeated fields in the "Repeated Fields" line; a steady
  repeat every five frames is telecine [S6800]. Name it and return the
  file for an inverse telecine; a QC pass does not fix.
- Dropped and duplicated frames: compare `nb_frames` with
  duration times the rate; a short count means drops. For a stutter you
  can see but not count, `mpdecimate` and `freezedetect` give the
  duplicate runs; section 3.

Choosing: a UAE social film (24 to 60 fps, progressive) needs only the
rate and field-order lines. A TV or cinema delivery adds `idet` and the
pulldown read. Do not run pulldown checks on a pure phone file: the false
alarm costs a re-encode for nothing.

## 3. Black, freeze and duplicate frames

Black [S6800] [run here], an artificial 2 to 4 s black in a 10 s clip:

    ffmpeg -i f.mp4 -vf blackdetect=d=0.5:pix_th=0.10 -an -f null -
    -> black_start:2 black_end:4.04 black_duration:2.04

Defaults: `d` 2.0 s, `pic_th` 0.98, `pix_th` 0.10 [S6800]. Starting point:
`d=0.5` for a social film (a half-second black reads as a hole), `d=2` for
a long film where a fade to black is ordinary. A fade into black is wanted
black; compare the time stamp with the cut sheet before you write a fault.

Freeze [S6800] [run here]:

    ffmpeg -i f.mp4 -vf freezedetect=n=-60dB:d=1 -an -f null -
    -> freeze_start: 2  freeze_duration: 2.04  freeze_end: 4.04

Trap [run here]: the same black block was also reported as a freeze,
because a static black frame has no change. The two detectors overlap. A
freeze that starts and ends exactly where `blackdetect` does is the black,
one finding, not two. A true freeze (a held last frame of an AI shot, a
dropped feed) shows in `freezedetect` only.

Noise tolerance: `n` -60 dB is strict and flags a slow push on a still; a
looser `n=-50dB` stops grain from hiding a freeze [judgment]. Depart from
the defaults when the footage is heavy grain or a locked-off shot with a
long hold that the edit wants.

Choosing: black and freeze checks fit every film. A deliberate hold
(a title card for 3 s) is a freeze the cut sheet explains; list it as
expected, never as a fault.

## 4. Levels, range and colour tags

Two facts decide whether a grade survives: the range and the tags.

- Range: limited (tv) puts black at 16 and white at 235 for 8-bit luma;
  full (pc) uses 0 to 255. A full-range file read as limited crushes
  shadows and clips whites; a limited file read as full looks washed
  [judgment]. Read it: `ffprobe -show_entries stream=color_range`
  printed `pc` for my full-range test clip [run here].
- Levels in the picture: `signalstats` writes YMIN, YLOW, YAVG, YHIGH,
  YMAX per frame in 0 to 255 [S6800]:

      ffmpeg -i f.mp4 -vf "signalstats,metadata=print:key=
      lavfi.signalstats.YMAX:file=-" -an -f null -

  Starting point for a limited-range 8-bit master: YMIN not below 16 and
  YMAX not above 235 by more than a few frames of transient overshoot
  [judgment]; for broadcast delivery take the broadcaster's own limit.
  My clip read YMIN 15 to 17 and YMAX 219 [run here], so the clip sits
  inside the legal band. A YMAX of 255 on a limited tag is a clip to name.
- The four tags: colour range, matrix, transfer, primaries. BT.709 for
  HD SDR; HDR needs a PQ or HLG transfer and BT.2020 primaries and is not
  judged by a script here (the colourist pack).
  Untagged is a fail (section 1).

Trap: `signalstats` reports the file's samples, not what a phone will do
to them in its HDR to SDR mapping. A phone HDR clip needs the colourist
route, not this check.

## 5. Sound sync: how far is too far

Rule: measure the offset, compare to a window, and say which window.

- EBU R37: sound before picture up to 40 ms, after picture up to 60 ms;
  the broadcast chain [S6807].
- This pack's edit rule: within 1 frame either way; cut and conform
  [judgment].
- ITU-R BT.1359: where a viewer first notices, about 45 ms early and 125
  ms late. The title is confirmed [S6808]; the numbers are recalled and
  [unverified]; read the Recommendation on the day.

At 25 fps one frame is 40 ms, so the edit rule and R37's early side
agree; the late side is looser in R37 [S6807]. A phone-only social film
uses the edit rule; a broadcast or cinema delivery uses R37.

Measure it [run here]. Build a rig: a flash frame and a 1 kHz beep at the
same instant each second. The picture flash is read with `signalstats`
(YAVG over 100); the beep with `silencedetect` (`silence_end` is the
onset):

    ffmpeg -i f.mp4 -vf "signalstats,metadata=select:key=
    lavfi.signalstats.YAVG:value=100:function=greater,metadata=print:
    key=lavfi.signalstats.YAVG:file=v.txt" -an -f null -
    ffmpeg -i f.mp4 -vn -af silencedetect=n=-30dB:d=0.1 -f null -

My good file gave flash at 1.000 s and onset at 1.00002 s. A copy with
the audio shifted by 0.08 s gave onset 1.0794 s: 79 ms late, outside R37's
60 ms and over the edit rule. Real footage has no flash; the same method
runs on a clapper, a slate or a hand clap, with the video event read off a
frame grab at the frame the hands meet.

Trap: AAC adds an encoder delay (priming) of about 1024 samples; a
container with a correct edit list hides it, one without shows 20 ms or
more. Re-measure after the final encode, not on the edit master
([sync](../../../video-editing/sync-and-multicam.md)).

## 6. Sound faults you can measure: loudness, silence, noise, hum

- Loudness and true peak: `ebur128=peak=true` [S6800] [run here]. The
  Summary prints Integrated I, Loudness range LRA and peak. A pure tone
  clip printed I -21.8 LUFS, LRA 0.0 LU, and the line under True peak
  read -17.7 dBFS. Windows for each platform are in
  [loudness standards](../../../video-editing/loudness-standards.md); this
  file only gives the reading. Trap: the sample peak and the true peak
  differ, so never hold a sample-peak figure against a dBTP ceiling; read
  the figure under True peak, and run with `peak=true`.
- Silence and dropouts: `silencedetect=n=-50dB:d=0.3` [S6800]. A gap in
  a voice track longer than a breath is a dropout; the time stamps go in
  the fix list. Default `d` is 2 s, too long for a dropout [S6800].
- Noise floor: take a stretch with no speech (found by `silencedetect`)
  and read its level with `astats` (RMS level dB). A voice-over under
  -50 dB RMS in its gaps is clean; -40 dB or higher is audible hiss on
  headphones [judgment].
- Hum: 50 Hz is the UAE mains frequency, so hum sits at 50, 100 and 150
  Hz. Method [run here]: read the RMS of a gap with `astats`, then of the
  same gap after `bandpass=f=50:width_type=h:w=10`. White noise with a 50
  Hz tone read -59.5 dB broadband and -61.3 dB in the band, 1.8 dB apart:
  hum. White noise alone read -58.8 dB and -93.7 dB, 35 dB apart: clean.
  Rule [judgment]: a band within 6 dB of the broadband RMS says the gap is
  mostly hum. The fix belongs to the sound designer
  ([diagnosis](../../../video-editing/diagnosis-sound.md)).
- Sibilance and phase: a harsh "s" shows as a spike in the 5 to 9 kHz
  band; mono-compatibility is read with `pan=mono|c0=0.5*c0+0.5*c1`
  against stereo loudness; more than 3 LU of loss means phase trouble
  [judgment, not run here].

Choosing: loudness is on every paid film; hum and noise are checked when a
voice-over was recorded or cleaned, not for a generated voice, whose noise
floor is synthetic and needs only the silence check.

## Choosing

- A social film for a phone: loudness against the platform's own page,
  black and freeze at the defaults [S18614], sync within the phone-only
  window below.
- A broadcast or cinema delivery: the sheet from the buyer governs; the
  EBU figures are the fallback [S17110].
- A film with a gap in sound: `silencedetect` with `d` near 0.3 s; the
  default 2 s hides a dropout [S18614].
- A suspected freeze that is a long hold: read the frames before you
  refuse; a held title is not a fault.

## Traps

- The defaults moved or differ by build; read the current page
  [S18614] and `ffmpeg -h filter=<name>`.
- Black reported as freeze as well: the trap in section 3.
- Measuring a proxy file instead of the export.

## 7. What a measure cannot tell you

Black, freeze, levels, loudness and sync are faults. None reads a wrong
product, a morphed hand, a mistranslated line or a flat idea. The verdict
form says "measured" for each line above and keeps the eye pass and the
reader panel for the rest ([viewer](../../frameworks/reading-the-viewer.md)).
Never write
that a person watched or listened; write the number and the command.
