ROLE: WORKER

# Brief: the shared pack `ffmpeg` (unit U-ffmpeg-mastery)

Lead: `session_01CnH9wt6XhAcUhHV3HNiWX3`. Branch `claude/u-ffmpeg`
from `origin/claude/adoring-franklin-htqrwx`. Push only there, at
least every 30 minutes. Open no pull request. Time limit 150
minutes; check `date -u`. Send a progress line to the lead at 90
minutes and the report at the end, with `send_message`. Run
`pnpm install --frozen-lockfile` once. Skills worth loading:
`ffmpeg-llm:ffmpeg`, `ffmpeg-llm:ffmpeg-command`.

## Why

`LEDGER.md` 4gs: an agent's expertise in a tool must be in a pack it
loads, to the depth a senior would answer technical questions from.
Blender has a 43-file shared pack. FFmpeg, which the agents use to
cut, join, mix, subtitle, grade-check and encode every film and
asset, has only `skills/motion-design/tool-ffmpeg-assembly.md` (270
lines) and a few encoding notes in `skills/blender/`. This unit gives
FFmpeg a shared pack at the depth of the Blender pack.

## Done when

1. `skills/ffmpeg/` exists, built to `docs/standards/knowledge-pack.md`
   as a shared pack (read `skills/blender/` as the model of depth and
   layout). At least 25 topic files and 35 sources, each source dated
   and from FFmpeg's own documentation (ffmpeg.org, trac.ffmpeg.org)
   or the encoder's own (x264, x265, libvpx, SVT-AV1, libass, EBU
   R128). It covers, each with a decision rule, a default, when to
   depart and the trap:
   - Command anatomy: input and output options, stream selection and
     `-map`, filtergraphs (`-vf`, `-filter_complex`, labels, split),
     seeking (`-ss` before or after `-i`, accuracy and keyframes).
   - Cutting and joining: stream copy against re-encode, the concat
     demuxer and filter, `xfade` and `acrossfade`, frame-accurate
     cuts, variable frame rate and timestamps.
   - Encoding: H.264, H.265, VP9, AV1 and ProRes; CRF, two-pass and
     capped CRF; presets, tunes, profiles and levels; GOP and
     keyframes; pixel formats; faststart; what each platform in
     `skills/platform-specs` re-encodes and what to hand it.
   - Colour: colour primaries, transfer and matrix tags; full and
     limited range; `zscale` and `colorspace`; tone mapping HDR to
     SDR; applying a LUT (`lut3d`); keeping tags through a pipeline.
   - Scaling and framing: `scale` flags, aspect, padding and crop for
     9:16, 1:1, 4:5 and 16:9; reframes; `fps` and `minterpolate`.
   - Audio: loudness with `loudnorm` (two-pass, the targets in
     `skills/sound-designer`), `ebur128` measurement, ducking with
     `sidechaincompress`, `amix`, `amerge`, channel layouts, sample
     rates, AAC and Opus settings.
   - Text and subtitles: Arabic and English captions through
     `subtitles` and libass (shaping, right-to-left, fonts), burn-in
     against soft subtitles, SRT and ASS, why `drawtext` is not used
     for Arabic.
   - Graphics and overlays: `overlay` with alpha, PNG sequences,
     ProRes 4444 and WebM alpha, logo and safe areas.
   - Analysis: `ffprobe` (streams, frames, JSON), `signalstats`,
     `blackdetect`, `silencedetect`, `freezedetect`, scene change,
     `psnr`, `ssim` and `libvmaf` for checking an encode.
   - Stills, GIF and web: frame grabs, thumbnails, contact sheets,
     palette GIFs, WebP and AVIF, poster frames.
   - Running it headless at scale: hardware encoders (NVENC) and
     when not to use them, threads, error handling, logs, exit codes,
     reproducible commands, the licence rule (LGPL or GPL build).
   - Judging an FFmpeg output: what a senior checks before hand-off.
   - A playbook per job: social cut-down set, bilingual captioned
     master, ad versions per platform, generated-clip assembly,
     podcast or audiogram, archive master.
2. Every command in the pack was run here (`ffmpeg 6.1.1`, the
   system build) on a generated test source (`testsrc2`, `sine`), and
   the file says so; a flag this build lacks (for example `libvmaf`,
   `libsvtav1`) is marked `[not in this build]` with its source.
3. `scripts/` holds at least two tools with tests beside them: one
   that checks an `ffprobe` JSON against a platform spec and prints
   each failing field; one that builds a loudness two-pass command
   from a first-pass measurement. Two cases each, one an edge.
4. `skills/motion-design/tool-ffmpeg-assembly.md` keeps its editly
   content and points to `skills/ffmpeg/` for FFmpeg itself; nothing
   is said twice in conflict.
5. Holders: add the `ffmpeg` pack to the "Shared packs" line of each
   SKILL.md that holds `blender` or `motion-design` (film-editor,
   colourist, compositor, sound-designer, generation-specialist,
   quality-reviewer, creative-director, graphic-designer,
   social-media-manager), one link each, keeping SKILL.md within 250
   lines. Add the pack's entry to `org/packs.json` as `blender` has
   one.
6. `evals/ffmpeg/` holds at least 32 technical questions with keys,
   as a senior interviewer would ask (4gs), no practical tasks.
7. `tools/landed-ffmpeg.test.mjs` proves the pack, the holder links
   and the scripts are present and the scripts pass their cases.
8. `npm run gen` run; generated files committed.

## Decisions made

- No hands-on render test is a substitute for the pack (4gs).
- UAE only (4fq); no claim of compliance or certification; British
  spelling; lines at most 80 characters; files under about 300.
- No client names; invented UAE businesses only in examples.

## Scope

In: `skills/ffmpeg/`, `evals/ffmpeg/`, `org/packs.json` (its entry),
the one-line link in each holder's SKILL.md named above,
`skills/motion-design/tool-ffmpeg-assembly.md`,
`tools/landed-ffmpeg.test.mjs`, generated files from `npm run gen`.
Out: everything else.

## Checks

`node tools/validate-pack.mjs --all`, `node tools/check-org.mjs`,
`node tools/check-lines.mjs`, `node --test tools/*.test.mjs`,
`node --test skills/*/scripts/*.test.mjs`, `npm run -s gen:check`.

## Report

Branch and tip; files per item; the commands that could not run here
and why; each check's last line; anything the brief got wrong.
