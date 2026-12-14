# Playbook: the archive master

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Read for: keeping a finished film so it can be re-used, re-cut or
re-delivered later, with proof that the stored file is the file made.

## Trigger

A film is delivered and the project closes, or a campaign ends and
assets are filed for the client.

## Inputs

The final graded film as ProRes or the render master; the final mix as
audio stems or a mixed WAV; the caption files; the project's command
logs and manifests; the delivery files list.

## Steps

1. Make the archive video: ProRes 422 HQ in `.mov` or FFV1 in
   Matroska at the final size and rate (encoding-prores-and-
   masters.md). Done when the probe matches the plan.

```sh
ffmpeg -i in.mp4 -c:v ffv1 -level 3 -g 1 -slicecrc 1 -c:a pcm_s24le \
  archive.mkv
ffprobe -v error -show_entries stream=codec_name,pix_fmt \
  -of csv=p=0 archive.mkv
```

The probe prints `ffv1,yuv420p` and `pcm_s24le`.

2. Prove it is lossless against the source: decode both to per-frame
   hashes and compare.

```sh
ffmpeg -i in.mp4 -map 0:v:0 -f framemd5 src.md5
ffmpeg -i archive.mkv -map 0:v:0 -f framemd5 arc.md5
diff <(grep -v '^#' src.md5 | cut -d, -f6) \
  <(grep -v '^#' arc.md5 | cut -d, -f6) && echo identical
```

It prints `identical`: FFV1 is lossless, so every frame hash matches.
ProRes is not lossless; compare with SSIM or PSNR instead (analysis-
quality-metrics.md).

3. Write the sidecars: probe JSON, a checksum of the archive file,
   the caption files, the command log and the manifest.

```sh
ffprobe -v error -show_format -show_streams -of json archive.mkv \
  > archive.mkv.json
sha256sum archive.mkv > archive.mkv.sha256
sha256sum -c archive.mkv.sha256
```

It prints `archive.mkv: OK`.

4. Add metadata: title, project code, date, version, rights note.
   No client name in public files; the client folder holds that.
5. Store the project: archive file, sidecars, the delivery files
   list, the fonts used, the LUT, the ASS files. Done when a person
   could remake any delivery from the folder.
6. Verify once more from the stored copy: checksum, probe, one
   playback by a viewer.

## Decision points

- Rule: lossless (FFV1) when the file may be re-graded or re-used
  for years; ProRes HQ when editors will open it; high-quality
  H.264 only when space is the constraint and the client agrees.
- Rule: archive the master and the recipe (commands, versions), not
  only the output.
- Rule: delete working files only on the owner's or client's say
  (LEDGER).

## Quality gate

Checksum verified; frame hashes identical (lossless) or SSIM above
the agreed level; probe matches; fonts and LUT stored; the manifest
lists every delivery.

## Output

An archive folder; `video-deliverable` hand-off note listing its
contents.

## Failure modes

- An archive of a delivery file, not the master.
- Fonts and LUTs missing: captions cannot be rebuilt.
- A checksum made before the final copy.
- A file only the original machine can open (a vendor codec).

## Effort

The proof steps run once and take minutes; storage is the cost.

## Advanced: lossless proved, not assumed (2026-12-14)

Deepened on `ffmpeg 6.1.1-3ubuntu5`. Source: 3 s of `mandelbrot`
720p. Each codec's output was decoded with `-f framemd5` and the
frame hashes compared with the source's hashes [S13900]:

| Archive codec | Size | Frame hashes |
|---|---|---|
| FFV1 (level 3, `-g 1`, slice CRCs) | 18.7 MB | identical |
| libx264 `-crf 0` | 12.5 MB | identical |
| ProRes HQ (`prores_ks` profile 3) | 33.0 MB | different |

- ProRes HQ is high quality, not lossless: the decoded frames
  differ from the source. Call it a mezzanine, never "lossless".
- FFV1 was identical and 43% smaller than ProRes HQ; `-slicecrc 1`
  lets a later check find damage. The cost is player support: FFV1
  plays in VLC and FFmpeg-based tools, not in Premiere or QuickTime
  directly.
- Hash the stored file (`sha256sum`) and keep the framemd5 of the
  source beside it; verify both from the copy you will keep.

Trap: archiving a lossy H.264 delivery as "the master". Archive the
highest-quality source: the render, the graded ProRes, or the
camera files.

## Choosing

- A master that editors will reopen: ProRes 422 HQ; not FFV1, which
  they cannot open.
- A long-term archive that must be bit-exact: FFV1 in MKV with
  slice CRCs and a framemd5 sidecar; not ProRes, which is lossy.
- Render frames from Blender: keep the EXR or PNG sequence as the
  true master; not a video encode of it.
- Near alternative: `libx264 -crf 0` is lossless and smaller but
  needs a High 4:4:4 Predictive-capable player; use only if FFV1
  is not allowed.
