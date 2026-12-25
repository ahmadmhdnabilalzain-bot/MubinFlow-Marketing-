# Framework: measuring sound in Python (pyloudnorm, librosa, soundfile)

Verified: 2026-12-14

## When to use

Use it when a sound question needs a number a script can store: integrated
loudness of 200 files, the tempo of a track, where speech starts and
stops. For one file, FFmpeg's meter is faster; see
audio-loudness in the ffmpeg pack. Run here (14 Dec
2026): Python 3.13, pyloudnorm 0.2.0, librosa 1.0.1, soundfile 0.14.0,
numpy 2.5.3, FFmpeg 6.1.1.

## Loudness with pyloudnorm

pyloudnorm implements ITU-R BS.1770-4 integrated loudness with a K-weighting
filter and a 0.4 s gating block [S7613]; BS.1770-5 is the version now in
force [S7615], so state which one a number follows.

```python
import soundfile as sf, pyloudnorm as pyln
y, sr = sf.read("mix.wav")          # float array, native rate
m = pyln.Meter(sr)                   # K-weighting, 0.4 s blocks
lufs = m.integrated_loudness(y)
```

Run here: a 10 s, 1 kHz sine at amplitude 0.1 gave -23.05 LUFS; FFmpeg's
`ebur128` on the same file printed `I: -23.0 LUFS`. The 0.05 difference
is within what two meters give; say "about" in a report. A stereo array
with one channel at half level gave -22.08.
Rule: read the file with `soundfile` at its own rate; do not resample
before measuring.
Starting point: `Meter(sr)` with defaults, one number per file, kept in a
CSV with the file name and the standard named.
When to depart: a true-peak limit is part of the spec; pyloudnorm has no
true-peak function (its public names are `Meter`, `normalize`, `IIRfilter`
and helpers), so measure peak with FFmpeg `ebur128=peak=true`.
Trap: three edge cases measured: a clip shorter than the 0.4 s block
raises "Audio must have length greater than the block size"; digital
silence returns `-inf`; a quiet section after a loud one is gated out
(3 s at amplitude 0.1 then 3 s at 0.001 gave -23.27, against -23.05 for
the loud part alone).

Normalising: `pyln.normalize.loudness(y, measured, target)` scales by gain.
Run here: normalising the sine to -16 and measuring again gave -16.0.
Trap: gain only; it does not limit, so a peak can pass 0 dBFS.

## Tempo, onsets and silence with librosa

- `librosa.load` defaults to 22050 Hz and mono [S7614]; pass `sr=None`
  and `mono=False` to keep the file's own.
- `librosa.beat.beat_track(y=..., sr=...)` returns tempo and beat frames;
  `onset.onset_detect(..., units="time")` returns seconds [S7614].
  Run here: clicks every 0.5 s gave 119.68 BPM; the first onsets were
  0.501, 1.003, 1.504 s. Resolution is the hop (512 samples, 10.7 ms at
  48 kHz), so do not quote onsets to the millisecond.
- `librosa.effects.split(y, top_db=40)` returns the non-silent intervals
  in samples. Run here: tone, 1 s of silence, tone gave 0 to 2.027 s and
  2.987 to 5.0 s; the edges move by up to one 2048-sample frame (43 ms).
  The default `top_db` is 60 [S7614].
Rule: use tempo as a cross-check against the music's known BPM, not as
the source of a cut grid; a click track gave 119.68 for 120.
Trap: music with swing or a tempo change; the one number lies.

## Choosing

- pyloudnorm: fits batches and reports; does not fit a true-peak spec.
- FFmpeg `ebur128`: fits one file, true peak, loudness range; why not for
  500 files in a table: a script around it is more work than Python.
- librosa tempo: fits a rough check of a supplied track; why not for
  cutting to the beat: placing cuts needs onsets checked by `audio-check`.
- A DAW's meter: fits the mixer's own work; why not for a repeatable
  record: a number in a CSV can be re-run.
