---
name: ffmpeg
description: >-
  Shared knowledge pack on FFmpeg 6.1 for cutting, joining, mixing,
  captioning, colour-handling and encoding every film and asset: command
  anatomy, stream selection and filtergraphs, seeking and frame-accurate
  cuts, stream copy against re-encode, concat and crossfades, variable
  frame rate, H.264, H.265, VP9, AV1 and ProRes settings, rate control,
  platform hand-off, colour tags and tone mapping, scaling and 9:16, 1:1,
  4:5 reframes, loudness with loudnorm, ducking, Arabic and English
  captions through libass, overlays and alpha, ffprobe and quality
  checks, stills, GIF, WebP and AVIF, headless running, hardware
  encoders and licensing, judging an output, and a playbook per job.
  Load before running or reviewing any FFmpeg command.
---

# FFmpeg

## What this pack is for

FFmpeg cuts, joins, mixes, captions, checks and encodes every film
and asset the agency hands over (`LEDGER.md` 4gs). Held by the film
editor, colourist, compositor, sound designer, generation specialist,
quality reviewer, creative director, graphic designer and social media
manager. Every command was run on `ffmpeg 6.1.1` against generated
sources ([test bench](test-bench.md)); the one thing the build lacks
(`libvmaf`) and the one thing the machine lacks (a graphics card for
NVENC) are marked where they matter.

Each topic file gives, for each choice: the **Rule** (how to decide),
the **Default** (what to run when nothing says otherwise), **Depart
when** (the conditions that make the default wrong) and the **Trap**
(the failure that looks like success).

Pointed to, never restated: loudness targets and mixing
([video-editing](../video-editing/SKILL.md), and the sound designer's
levels sheet); platform ceilings
([platform-specs](../platform-specs/SKILL.md)); the editly render
route ([motion-design](../motion-design/SKILL.md)); Blender finishing
([blender](../blender/SKILL.md)); the quality bar
(`docs/standards/quality-bar.md`).

## Operating principles

1. Probe before you run, and probe after. Every job starts with
   `ffprobe` on each input and ends with `ffprobe` on the output
   (analysis-ffprobe.md, judging-an-ffmpeg-output.md).
2. State the map. Never let FFmpeg pick streams on a file with more
   than one video or audio stream (stream-selection-and-map.md).
3. Copy only on a cut at a keyframe with matching settings; anything
   frame-accurate re-encodes (cutting-and-stream-copy.md).
4. Encode once from the best source. A master is made once and each
   destination is encoded from it, never from another delivery file
   (encoding-prores-and-masters.md, platform-handoff.md).
5. Tag the colour you mean. Untagged output is guessed by the player;
   say primaries, transfer, matrix and range on every file
   (colour-tags-and-range.md).
6. Measure loudness on the exported file with `loudnorm` two-pass and
   `ebur128`, and read the target from the sound designer's sheet
   (audio-loudness.md).
7. Arabic captions go through `subtitles` or `ass` and libass, not
   `drawtext`, which needs a build with HarfBuzz and FriBidi to shape
   Arabic at all (arabic-captions-libass.md).
8. Count frames and seconds, not just durations: a cut that is "about
   right" fails sync three scenes later (timestamps-and-variable-
   frame-rate.md).
9. Fail loudly: `-v warning`, check the exit code, keep the log and
   the exact command with the output (headless-at-scale.md).
10. The agent reports measures and names what a reviewing agent must
    still judge; no step waits for a person
    (judging-an-ffmpeg-output.md). "A viewer" in this pack means a
    reviewing agent.
11. House film rules [judgment]: films are 1080p or 720p, nothing past
    1920 wide, no generation upscaler (a plain resize of 720p to 1080p
    is allowed); 24 fps for a cinematic film, 30 to 60 new frames a
    second for all other movement; no broadcast or cinema master is
    made. Client footage may be larger to crop from.

## Definition of done

An FFmpeg job is done when: the command is saved with its log, the
output was probed and matches the platform spec on every field
(the spec checker in `scripts/` prints each failing field), loudness
was measured on the file, colour tags are present, frame count and
duration agree with the plan, and the judging sheet has a line for
every area with its evidence.

## Escalation

Creative questions go to the creative director; a loudness or mix
question to the sound designer; a colour question to the colourist; a
platform spec that looks wrong to the quality reviewer with the probe
output. A client file with rights or consent gaps goes to the
compliance owner before it is processed.

## Acting alone

- Alone: probe and measure files, build and run commands on working
  copies, make drafts and proofs, write command logs and judging
  notes, run the bundled scripts.
- Prepared for the client to release (release level, LEDGER 4a): any
  final file sent to a client, anything published.
- The owner's: any spend on a rented machine above the approved budget.
- Never: overwrite a source file; run `-y` on a path that holds a
  source; encode client footage on a machine the owner has not
  approved; claim a platform will accept a file; assert smoothness,
  sync feel or sound quality that was only measured.

## Router

Start here:
- [Test bench](test-bench.md): read when you need to reproduce a
  command, or to know what this build can and cannot do.
- [Troubleshooting](troubleshooting.md): read when a command fails,
  the output looks wrong, or a client says it will not play.

Command anatomy and streams:
- [Command anatomy](command-anatomy.md): read when you write or fix a
  command and need to know where an option goes and what it applies to.
- [Stream selection and -map](stream-selection-and-map.md): read when
  the wrong video, audio or subtitle track ended up in the output.
- [Filtergraphs](filtergraphs.md): read when a filter chain, a label
  or a split is needed, or `-vf` and `-filter_complex` confuse.
- [Seeking and keyframes](seeking-and-keyframes.md): read when a cut
  starts in the wrong place or `-ss` is slow.

Cutting and joining:
- [Cutting and stream copy](cutting-and-stream-copy.md): read when a
  client wants a trim and you must choose copy or re-encode.
- [Joining clips](joining-concat.md): read when you join clips with
  the concat demuxer, the concat filter or the protocol.
- [Transitions](transitions-xfade-acrossfade.md): read when a
  crossfade, dissolve or wipe is wanted between two clips.
- [Timestamps and VFR](timestamps-and-variable-frame-rate.md):
  read when sync drifts, frames drop or a phone clip has uneven timing.

Encoding:
- [H.264](encoding-h264.md): read when delivering a standard social,
  web or ad file.
- [H.265](encoding-h265.md): read when a smaller file, 10-bit or HDR
  is wanted, or a platform asks for HEVC.
- [VP9 and AV1](encoding-vp9-av1.md): read when a web target wants
  WebM or AV1, or an alpha WebM is needed.
- [ProRes and masters](encoding-prores-and-masters.md): read when
  making the master, an intermediate or an archive file.
- [ProRes data rates](prores-data-rates.md): read when sizing a
  ProRes master, budgeting disk or checking a file's bitrate.
- [Rate control and GOP](rate-control-and-gop.md): read when choosing
  CRF, two-pass, capped CRF, keyframe spacing or B-frames.
- [Pixel formats, profiles and faststart](pixel-formats-profiles-faststart.md):
  read when a file will not play on a phone or starts slowly.
- [Platform hand-off](platform-handoff.md): read when preparing a file
  for Instagram, TikTok, YouTube, LinkedIn, X, Snapchat or a TV spot.

Colour and picture:
- [Colour tags and range](colour-tags-and-range.md): read when
  colours look washed out or crushed, or tags are missing.
- [Colour conversion and tone mapping](colour-conversion-and-tonemap.md):
  read when converting HDR to SDR, BT.601 to 709 or applying a LUT.
- [Scaling and aspect](scaling-and-aspect.md): read when resizing,
  padding or cropping, or the picture looks stretched.
- [Social reframes](reframing-social-ratios.md): read when one 16:9
  film must become 9:16, 1:1 or 4:5.
- [Frame rate conversion](frame-rate-conversion.md): read when the
  source rate and the target rate differ.

Audio:
- [Loudness](audio-loudness.md): read when a file must hit a loudness
  target or be measured.
- [Mixing and ducking](audio-mixing-and-ducking.md): read when music
  goes under a voice or several tracks are mixed.
- [Audio codecs, layouts and rates](audio-codecs-layouts-rates.md):
  read when choosing AAC or Opus settings, channels or sample rate.

Text and graphics:
- [Soft and burned subtitles](subtitles-soft-and-burned.md): read when
  captions are wanted as a track or in the picture, SRT or ASS.
- [Arabic captions with libass](arabic-captions-libass.md): read when
  any Arabic text or bilingual caption goes on a film.
- [Overlays and logos](overlays-and-logos.md): read when a logo, a
  lower third or a watermark goes on a film, and for safe areas.
- [Alpha and sequences](alpha-and-sequences.md): read when a clip with
  transparency or a PNG sequence is made or consumed.

Analysis:
- [ffprobe](analysis-ffprobe.md): read when you need stream, frame or
  format facts from a file as data.
- [Detectors](analysis-filters-detectors.md): read when you hunt black
  frames, silence, freezes, scene changes or clipped levels.
- [Quality metrics](analysis-quality-metrics.md): read when you must
  prove an encode is close to its source with PSNR, SSIM or VMAF.

Stills, GIF and web:
- [Stills and contact sheets](stills-and-contact-sheets.md): read when
  a poster frame, thumbnail or contact sheet is wanted.
- [GIF, WebP and AVIF](gif-webp-avif.md): read when an animated or
  still image format is requested.

Running at scale:
- [Headless at scale](headless-at-scale.md): read when jobs run
  unattended, in batches, with logs, exit codes and reproducibility.
- [Hardware encoders and licensing](hardware-encoders-and-licence.md):
  read when a faster encode is wanted or a build is chosen or shipped.
- [Judging an FFmpeg output](judging-an-ffmpeg-output.md): read before
  any file leaves for a client or a platform.

Playbooks:
- [Social cut-down set](playbook-social-cutdown.md): read when one
  master becomes a set of vertical, square and landscape cuts.
- [Bilingual captioned master](playbook-bilingual-captioned-master.md):
  read when a film needs Arabic and English captions.
- [Ad versions per platform](playbook-ad-versions.md): read when one
  ad needs a file per platform and length.
- [Generated-clip assembly](playbook-generated-assembly.md): read when
  clips from a generator are joined, matched and finished.
- [Podcast and audiogram](playbook-podcast-audiogram.md): read when
  audio becomes a captioned waveform video.
- [Archive master](playbook-archive-master.md): read when a final
  film is kept for the record or for later re-use.

Scripts and sources:
- [Scripts](scripts/readme.md): read when you check a probe against a
  platform spec or build a two-pass loudness command.
- [Sources](sources.md): read when you need the page behind a fact.
