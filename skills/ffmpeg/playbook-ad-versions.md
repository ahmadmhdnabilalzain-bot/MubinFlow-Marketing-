# Playbook: ad versions per platform

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

Read for: one approved ad becoming the files a campaign needs, by
platform, length and ratio, each checked against its own spec.

## Trigger

An ad is approved and the media plan lists placements. Sizes, lengths,
bit rates and ceilings come from [platform-specs](../platform-specs/SKILL.md)
(its [ads](../platform-specs/ads/meta-ads.md) files per platform);
a platform that publishes a new rule outranks this file.

## Inputs

The approved master; the media plan's matrix of placement, ratio and
length; the spec file per platform; the loudness target for ads from
the sound designer; the caption files; the end-card artwork.

## Steps

1. Build the matrix as a table in the job: one row per file with
   platform, placement, ratio, size, length, rate, max size, caption
   rule. Done when every row cites its spec page.
2. Write the spec JSON for each distinct row (see `scripts/spec-*.mjs` for
   the format). Done when the spec checker runs against a probe of the
   master without crashing.
3. Make each length from the master: cut at the beat, add the end
   card, never speed up (cutting-and-stream-copy.md, joining-
   concat.md).

```sh
ffmpeg -t 3 -i in.mp4 -t 2 -i b.mp4 -filter_complex \
  "[0:v]fps=25,scale=1920:1080,setsar=1,format=yuv420p[v0];\
[1:v]fps=25,scale=1920:1080,setsar=1,format=yuv420p[v1];\
[0:a]aresample=48000,aformat=channel_layouts=stereo[a0];\
[1:a]aresample=48000,aformat=channel_layouts=stereo[a1];\
[v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]" -map "[v]" -map "[a]" \
  -c:v libx264 -crf 14 -preset fast -c:a aac -b:a 256k ad5s.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 ad5s.mp4
```

The duration is about 5 s: 3 s of the ad and a 2 s end card. The
bench sources are 25 fps; a delivery runs at 24 cinematic or 30 to 60,
reached by true in-between frames (frame-rate-conversion.md).

4. Reframe, caption and encode each file (reframing-social-ratios.md,
   platform-handoff.md). Done when each probe passes its spec.
5. Measure loudness on every file; an audio ad and a film have
   different targets, so the target is a row in the matrix (audio-
   loudness.md).
6. Run the spec checker on each file against its row's JSON. Done when
   every file prints PASS or its failing fields are explained.

```sh
ffprobe -v error -show_format -show_streams -of json ad5s.mp4 \
  > ad5s.json
test -s ad5s.json && echo probe saved
```

```text
scripts/check-probe-spec.mjs ad5s.json scripts/spec-social-9x16.mjs
```

(Run the checker from `skills/ffmpeg` in the repository; its own tests
cover the cases, `scripts/readme.md` lists them. The 16:9 `ad5s.mp4`
above prints FAIL lines for width, height and colour space: the file is
16:9 and untagged, which is the checker doing its job.)

7. Name by the matrix; write a manifest with the row, the command,
   the measures and the verdicts. Done when the manifest has a row
   for every file.

## Decision points

- Rule: separate encode per platform from the master; never convert
  one delivery into another (encoding-prores-and-masters.md).
- Rule: a platform with a published cap gets a capped-CRF encode
  below it (rate-control-and-gop.md); one with only a recommendation
  gets CRF.
- Rule: no claims about approval or performance: the file meets a
  published spec, which is not a guarantee of acceptance.

## Quality gate

Every file passes its spec JSON; loudness in tolerance; frame
grabs at caption and logo times; the matrix has no empty row;
release stays with the client (LEDGER 4a).

## Output

`video-deliverable` per file, plus the matrix and the manifest.

## Failure modes

- A file made for the wrong row (a 15 s version labelled 6 s).
- A spec from memory instead of the page.
- Caption in an area covered by the platform interface.
- Mixed frame rates in one campaign set.

## Effort

Proportional to the matrix: a few seconds of compute per short file; the
matrix and the checks are the work.

## Choosing

Deepened 2026-12-14 on `ffmpeg 6.1.1-3ubuntu5`; the concat of an
ad and an end card ran (about 5 s). The spec checker is the gate;
the choices around it:

- Many placements from one ad: one master and one encode per row;
  not a chain of conversions from one delivery.
- The end card longer than the ad's own idea: cut the ad; never
  speed it up.
- A platform with a stated cap: capped CRF below it; a platform
  with only a recommendation: plain CRF
  (rate-control-and-gop.md).
- Audio of a station file and of a social ad: separate loudness
  targets in the matrix; not one master level for both.
- Check every row's spec on the platform's own page on the day of
  delivery; a spec from memory fails the gate.
