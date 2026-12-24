# Playbook: the social cut-down set

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Read for: turning one approved master into the set of vertical,
square, portrait and landscape cuts, at several lengths, with burned
captions and a checked loudness.

## Trigger

A client approves a master film and asks for social versions. The
approved master and the caption files exist (arabic-captions-libass.md
for Arabic).

## Inputs

The approved master (ProRes or a CRF 16 H.264, encoding-prores-and-
masters.md); the cut list for each length (start, end, from the film
editor's `rough-cut`); caption files in ASS; the loudness target from
the sound designer; the platform list with sizes from
[platform-specs](../platform-specs/quick-reference.md).

## Steps

1. Probe the master and write the JSON next to it. Done when size,
   rate, colour tags and audio layout are recorded
   (analysis-ffprobe.md).
2. Cut each length from the master with input seeking and a
   re-encode to a working intermediate. Done when each cut's frame
   count equals length times rate.

```sh
ffmpeg -ss 1 -i in.mp4 -t 6 -c:v libx264 -crf 14 -preset fast \
  -c:a aac -b:a 256k cut6.mp4
ffmpeg -ss 0 -i in.mp4 -t 9 -c:v libx264 -crf 14 -preset fast \
  -c:a aac -b:a 256k cut9.mp4
for f in cut6 cut9; do
  ffprobe -v error -select_streams v:0 -count_frames -show_entries \
    stream=nb_read_frames -of csv=p=0 $f.mp4
done
```

The counts are 150 and 225.

3. Reframe each cut to each ratio (reframing-social-ratios.md): crop
   for people, blurred fit for graphics. Done when each file has the
   target size and `setsar=1`.
4. Burn the caption file for that ratio (the ASS file is made per
   ratio, with its own margins). Done when a frame grab at the first
   and last caption exists and is not blank.
5. Encode the delivery: H.264, yuv420p, closed GOP of 2 s, tagged
   BT.709, AAC 48 kHz, faststart (platform-handoff.md). Done when the
   probe matches the spec.

```sh
for r in 9x16:1080x1920 1x1:1080x1080 4x5:1080x1350; do
  n=${r%%:*}; s=${r##*:}; w=${s%x*}; h=${s#*x}
  ffmpeg -i cut6.mp4 -vf "scale=$w:$h:force_original_aspect_ratio=increase,\
crop=$w:$h,setsar=1,format=yuv420p" -c:v libx264 -preset slow -crf 20 \
    -maxrate 12M -bufsize 24M -g 50 -keyint_min 50 -sc_threshold 0 \
    -x264-params open-gop=0 -colorspace bt709 -color_primaries bt709 \
    -color_trc bt709 -color_range tv -c:a aac -b:a 192k -ar 48000 \
    -movflags +faststart client-6s-$n.mp4
done
ls client-6s-*.mp4 | wc -l
```

The count is 3.

6. Measure loudness on each delivery (audio-loudness.md); adjust the
   final gain by under 1 LU or go back to the mix. Done when each
   file is within 2 LU of the target and under the ceiling
   [judgment].
7. Run the spec checker and the hand-off check on every file
   (judging-an-ffmpeg-output.md). Done when each passes or is held.
8. Name files `client-slug_piece_ratio_length_v01.mp4`; write the
   command log and the manifest next to them (headless-at-scale.md).

## Decision points

- Rule: crop when the subject is centred and text is inside the safe
  area; fit with blur when anything touches the edges (reframing-
  social-ratios.md).
- Rule: a 6 s version is a cut, not a speed-up: pick the single idea.
- Rule: if a platform's caption area collides with the burned
  caption, move the caption (a second ASS file), not the picture.

## Quality gate

Probe matches the spec; loudness in tolerance; no detector findings
that are not listed; frame grabs present; Arabic captions passed by
the Arabic gate; file names consistent.

## Output

A set of `video-deliverable` files, one per platform, length and
ratio, with their probe JSON, logs and a table of measures.

## Failure modes

- A vertical cropped from 1080p and delivered as "1080x1920": soft;
  state the source resolution (reframing-social-ratios.md).
- Captions inside a platform's overlay area.
- Loudness measured on the master and shipped on a re-encode.
- A different rate in two files of one set.

## Effort

A set of nine files: about ten minutes of compute for short clips on
one machine, and a reviewing-agent pass of every cut.

## Advanced: the set, measured (2026-12-14)

Deepened on `ffmpeg 6.1.1-3ubuntu5`. The three-ratio loop above
produced 2.28 MB (9:16), 3.58 MB (1:1) and 3.12 MB (4:5) from one 6 s
cut. Probes on the 9:16 file: profile `High`, level 50, tags `tv` and
`bt709`; keyframes at 0, 2 and 4 s from `-g 50` with
`-sc_threshold 0`; the `moov` box second in the file (after `ftyp`),
so faststart held. The audio stream measured 6.016 s against a
6.000 s video: the 16 ms is AAC priming, not a fault [S13902].

- `-sc_threshold 0` stops scene-cut keyframes so the 2 s spacing
  holds exactly; leave it out and a hard cut adds a keyframe.
- Keep the same time base and rate for every file of a set.
- The set is one command per ratio from the same cut: never
  convert a 9:16 file into a 1:1 file.

## Choosing

- Many lengths of one film: cut each length from the master;
  not from a delivery file, which would add a generation.
- Centred people: crop; graphics and wide shots: blurred fit
  (reframing-social-ratios.md); not one method for the whole set.
- Few files: sequential; a dozen or more: parallel jobs, one per
  core (headless-at-scale.md).
- A platform with a stated bit-rate ceiling: the capped CRF above;
  not a bare CRF.
