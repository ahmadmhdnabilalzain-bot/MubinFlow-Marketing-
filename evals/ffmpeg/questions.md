# Questions

Technical questions a senior interviewer would ask; each answered
from the pack. No practical tasks.

### Q1
An engineer writes `ffmpeg -i in.mp4 -ss 3 out.mp4` and another writes `-ss 3
-i in.mp4`. When transcoding, what is the difference, and what happens with
`-c copy`?

Expected answer: Before `-i` it seeks by keyframe and, when transcoding, is
also frame-accurate and fast (frames up to the point are decoded and
discarded). After `-i` it decodes and discards from the start, slow for a late
point but with timestamps not reset. With stream copy the cut snaps to the
keyframe before the point.
File: `seeking-and-keyframes.md`

### Q2
Which of `-t` and `-to` wins when both are given, and what does `-ss` as an
input option do to timestamps?

Expected answer: `-t` takes precedence over `-to`. Input `-ss` resets
timestamps to zero, so `-to` then equals `-t`; `-copyts` keeps the original
timestamps.
File: `command-anatomy.md`

### Q3
To which file does an option apply, and what is the trap with `-r` before and
after `-i`?

Expected answer: An option applies to the next file named after it, input or
output. `-r` before `-i` forces how the input timestamps are read; after `-i`
it converts the output rate. To change a file's rate use the `fps` filter.
File: `command-anatomy.md`

### Q4
Which streams does FFmpeg pick with no `-map`, and what changes once any
`-map` is given?

Expected answer: One video (highest resolution), one audio (most channels) and
the first subtitle. Once any `-map` appears the automatic choice is off and
only mapped streams are written.
File: `stream-selection-and-map.md`

### Q5
What does a trailing `?` do in `-map 0:a:5?`, and what happens without it when
the stream is absent?

Expected answer: It makes the map optional. Without it FFmpeg stops with
`Stream map '0:a:5' matches no streams` and exits non-zero.
File: `stream-selection-and-map.md`

### Q6
A phone clip carries an embedded cover picture. Why can `-map 0:v:0` pick the
wrong stream, and what is the check?

Expected answer: An attached picture is a video stream and can take the first
video slot. Probe the streams and dispositions first; map by index when index
0 of type video is a cover picture.
File: `stream-selection-and-map.md`

### Q7
When do you need `-filter_complex` instead of `-vf`, and how does one source
feed two filters?

Expected answer: When a filter has two inputs or two outputs, or the graph
branches. A source feeds several filters only through `split` (video) or
`asplit` (audio); every label must be consumed or mapped.
File: `filtergraphs.md`

### Q8
What does `setpts=PTS-STARTPTS` fix and why does a trimmed branch need it
before a concat?

Expected answer: It zeroes the branch's timestamps. A `trim` branch keeps its
original start time, so the concat or overlay waits or hangs; `asetpts` does
the same for audio.
File: `filtergraphs.md`

### Q9
Name the three ways to concatenate and the rule for choosing among them.

Expected answer: Concat demuxer (list file, no re-encode, needs identical
codecs and settings), concat filter (re-encodes, needs same size and rate,
accepts mixed sources) and concat protocol (byte-level, only formats such as
MPEG-TS). Same encode and lossless wanted: demuxer; otherwise the filter.
File: `joining-concat.md`

### Q10
A copy cut asked to start at 3.2 s starts earlier and may freeze on a phone.
Explain and give the fixes.

Expected answer: Stream copy can only begin at a keyframe, so it snaps back to
the previous one (2.0 s on the test source); the lead-in is hidden by an edit
list in some players, and the decoder may lack reference frames. Re-encode, or
move the cut to a keyframe time found with `-skip_frame nokey`.
File: `cutting-and-stream-copy.md`

### Q11
How do you compute xfade's offset for a chain of three 5 s clips with 0.5 s
transitions, and what is the total length?

Expected answer: Offset for each xfade is the sum of the clip lengths so far
minus the number of transitions so far times the duration: 4.5 then 9.0. Total
14.0 s. Inputs need the same size, pixel format, frame rate and time base.
File: `transitions-xfade-acrossfade.md`

### Q12
A source reports `r_frame_rate` 25/1 and `avg_frame_rate` 24/1. What is it and
how do you make it constant?

Expected answer: A variable-frame-rate file (ten frames removed, gap in
timestamps). Convert with `fps=25` and `-fps_mode cfr`, which fills the gap by
repeating frames: keep that for a held or paused screen; moving footage is
interpolated or refused. Trim real dropouts first.
File: `timestamps-and-variable-frame-rate.md`

### Q13
What is x264's CRF range and default, and what does +6 do?

Expected answer: 0 to 51 for 8-bit, default 23, 0 lossless. +6 roughly halves
the bit rate, -6 roughly doubles it. 17 to 18 is called visually lossless but
is not lossless.
File: `encoding-h264.md`

### Q14
What is x265's default CRF and why can you not reuse an x264 CRF?

Expected answer: 28, said to look like x264 at 23 at about half the size. The
scales differ per encoder, so x265 at CRF 20 is bigger than x264 at CRF 20 for
the same look.
File: `encoding-h265.md`

### Q15
Why add `-tag:v hvc1` to HEVC in MP4?

Expected answer: Apple software needs the `hvc1` sample tag for compatibility;
without it a file can fail in QuickTime or Final Cut.
File: `encoding-h265.md`

### Q16
In libvpx-vp9 what two options give constant quality, and what happens if
`-b:v 0` is omitted?

Expected answer: `-crf N` with `-b:v 0`. Without `-b:v 0` it runs constrained
quality: the CRF becomes a cap under the default bit rate. CRF runs 0 to 63;
31 is the wiki's figure for 1080p.
File: `encoding-vp9-av1.md`

### Q17
What are SVT-AV1's CRF range, default and preset range?

Expected answer: CRF 0 to 63, default 35. Presets 0 to 13, higher is faster;
13 is for debugging.
File: `encoding-vp9-av1.md`

### Q18
When is two-pass the right rate control, and when is it not worth it?

Expected answer: When a file size or average bit rate is fixed. For normal
social files it gains at most about 1% over the veryslow preset at CRF for
much more time. Use a unique `-passlogfile` per job.
File: `rate-control-and-gop.md`

### Q19
How do you cap a CRF encode below a platform ceiling, and how much headroom do
you leave?

Expected answer: Add `-maxrate` and `-bufsize` (about twice maxrate). libx264
does not control the rate strictly, so leave about 10 to 20% under the ceiling
[judgment].
File: `rate-control-and-gop.md`

### Q20
Which flags give a regular 2 s closed GOP at 25 fps with libx264?

Expected answer: `-g 50 -keyint_min 50 -sc_threshold 0 -x264-params open-
gop=0`. libx264's default is a keyframe at most every 250 frames, 10 s at 25
fps.
File: `rate-control-and-gop.md`

### Q21
Why force `yuv420p` on H.264 deliveries, and what does the 4:4:4 mistake look
like?

Expected answer: Players such as QuickTime and most phones support only 4:2:0
planar. A 4:4:4 file reports High 4:4:4 Predictive, plays on the desktop and
fails or shows wrong colour on many phones.
File: `pixel-formats-profiles-faststart.md`

### Q22
What does `-movflags +faststart` do and how do you verify it?

Expected answer: It moves the `moov` index to the front of the MP4 so a
browser can start before the download ends. Check the box order with `ffprobe
-v trace`: `moov` before `mdat`.
File: `pixel-formats-profiles-faststart.md`

### Q23
Name the four colour tags and say what an untagged file risks.

Expected answer: Primaries, transfer, matrix (`colorspace`) and range. The
player guesses; HD is usually read as BT.709 but SD and some browsers differ,
giving saturation or gamma shifts. Tagging does not convert pixels.
File: `colour-tags-and-range.md`

### Q24
What are limited-range 8-bit luma values, and what does a mismatch look like?

Expected answer: Black 16 and white 235 (full range is 0 to 255). A limited
file read as full looks washed out; a full file read as limited looks crushed.
File: `colour-tags-and-range.md`

### Q25
Give the filter order for HDR to SDR tone mapping and say why.

Expected answer: `zscale` to linear light (`t=linear:npl=100`),
`format=gbrpf32le`, `zscale` to BT.709 primaries, `tonemap` (for example
hable) on float data, `zscale` to BT.709 transfer, matrix and range, then
`format=yuv420p`. The algorithms work only on linear light in floating point.
File: `colour-conversion-and-tonemap.md`

### Q26
When use `zscale` and when `colorspace` or `scale` for colour?

Expected answer: `zscale` (zimg) for anything with HDR or a transfer curve and
for high-quality scaling that carries tags; `colorspace` for simple SDR matrix
changes; `scale` only for size.
File: `colour-conversion-and-tonemap.md`

### Q27
What are loudnorm's default targets and why pass all three explicitly?

Expected answer: I -24, LRA 7, TP -2. EBU R 128 is -23.0 LUFS with a -1 dBTP
ceiling, so the defaults match neither it nor a social target; state I, LRA
and TP every time.
File: `audio-loudness.md`

### Q28
How do you make loudnorm linear, and what makes it revert to dynamic?

Expected answer: Run a first pass with `print_format=json`, then pass
`measured_I`, `measured_LRA`, `measured_TP`, `measured_thresh` and `offset`
with `linear=true`. It reverts when the target LRA is below the source LRA or
the gain would put the true peak above the target. Read the summary's
`Normalization Type`.
File: `audio-loudness.md`

### Q29
What sample-rate trap does loudnorm have?

Expected answer: In dynamic mode it upsamples to 192 kHz to find true peaks
and the output stays at that rate unless `-ar` or `aresample` sets it.
File: `audio-loudness.md`

### Q30
`amix` makes a three-track mix quieter. Why, and what fixes it?

Expected answer: By default `amix` scales each input by the number of inputs
(`normalize=true`). Set levels with `volume` first and pass `normalize=0`;
`duration=first` ends with the voice.
File: `audio-mixing-and-ducking.md`

### Q31
Which filters build a sidechain duck, and how is the key made?

Expected answer: `asplit` copies the voice into a key; `sidechaincompress` on
the music takes the key with threshold, ratio, attack and release in ms; then
`amix` sums voice and ducked bed. Verify the gap by measuring.
File: `audio-mixing-and-ducking.md`

### Q32
Why is the native `aac` encoder used here and what is the licence point about
`libfdk_aac`?

Expected answer: `libfdk_aac` is non-free (its licence is incompatible with
the GPL) so a build with it cannot be redistributed; the native `aac` is in
every build and the wiki ranks it the highest-quality AAC encoder in FFmpeg.
File: `audio-codecs-layouts-rates.md`

### Q33
Why does Arabic go through libass and not `drawtext`?

Expected answer: libass wraps long lines and uses styles per caption;
`drawtext` has no wrapping (a long line ran off the frame in the test), no
per-caption styling and its shaping depends on the build. The `subtitles`
filter's complex shaping is required for correct Arabic.
File: `arabic-captions-libass.md`
