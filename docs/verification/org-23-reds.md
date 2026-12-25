# The reds that are also on e179f4f6fd, each with its cause

Read 2026-12-25 from a run of the old code (e179f4f6fd) in this cloud
container, then re-run on claude/w-review-org23-tools after installing
what `.github/actions/checks-setup` installs (ffmpeg, hunspell,
hunspell-ar, espeak-ng, poppler-utils, tools/py/requirements.txt, the
studio fonts). 33 rows: 31 pass once installed, 1 passes on its own,
1 was a real fault and is mended.

## Missing built asset: studio fonts not fetched ("font plex: no file")

- alpha-prores: "prores" writes a .mov that keeps its alpha channel
- alpha-prores: true is unchanged: a WebM, VP9, with alpha
- social-layers: a made layer renders through the order seam
- social-motion-files: Lottie, Rive file and 3D model render for real
- social-motion-steps: a motion renders over a plate, with alpha
- social-motion-steps: an Arabic write-on renders from its text alone

## Missing program: hunspell

- arabic-dict: the check runs on the vendored dictionary

## Missing program: Python packages of tools/py/requirements.txt

- captions-wiring: all 6 (the cases ran, the captions option, English
  and Arabic reels, the missing voice-over)
- captions: 4 (Encoding 178 twice, ratio frames, safe zone); the module
  is pysubs2
- reframe: all 11 (crops, beats, the order, the OTIO hand-off)
- social-genfilm-assemble: both (pysubs2; fonts as well)

## This container runs as root (not a fault of the code)

- clean-pool-sheets: PostgreSQL: kept apart from clients, unsigned
  refused. Passes run directly. Under tools/tmp.mjs the run folder is
  private, so the `postgres` user cannot run initdb in it. A GitHub
  runner is not root and does not take that road. No time limit was hit.

## Real fault, mended

- rules-4up: 4uq: every new w- brief mentions lean-rules.md.
  docs/briefs/w-rule-hunt.md, added on our line and not on main, did not.
