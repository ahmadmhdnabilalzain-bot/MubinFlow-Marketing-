# mfahsold/montage-ai

Read: 2026-12-11, from the repository front page, the README and the
licence file. Unit RP5.

## What it is

A local-first video editor that cuts footage you already own. It is not
a video generator. You give it clips and a music track, it finds the
beats and the scenes, assembles a rough cut in a chosen style and
renders with FFmpeg. It runs in Docker, with a web page or a command
line, and can be deployed to a Kubernetes cluster.

## Who made it, and how alive it is

- Maker: one developer, Matthias Fahsold, with a coding assistant and a
  review bot listed as the other two contributors.
- Stars 74, forks 11, 523 commits, no releases.
- Last commit on the main branch: 2026-03-09, about nine months before
  reading. The work looks paused.
- Licence: **PolyForm Noncommercial 1.0.0**.

## Licence: what we may reuse

Noncommercial use only, no sublicensing. That is not an open-source
licence, and we sell a service, so we may not use its code. **Ideas
only**, described in our own words. Nothing is installed or run from it.

## What it does well

- **Beat-synced cuts**: the music is analysed first and the cut points
  follow its beats.
- **Seven built-in style templates** held as small JSON files, so a
  "style" is data a person can read and change.
- **Works with no language model**: the template and beat engine run
  alone; the model only adds natural-language direction and a revision
  loop. A useful split between the part that must be repeatable and the
  part that is creative.
- **Smart reframing** from 16:9 to 9:16 with a plain centre-crop
  fallback when face detection is not available.
- **Hand-off to editors**: exports the timeline as OTIO, EDL or CSV for
  DaVinci Resolve or Premiere, so a person finishes the cut.
- **Quality profiles**: preview at 360p for quick looks, up to a 4K master.
- Caption styles, dialogue ducking, loudness levelling, stabilising and
  grading as switches.
- Setup script that is safe to re-run and warns on low disk or memory.

## The method or prompt pattern it teaches

Two patterns. First, "draft cheap, finish dear": render a low-quality
preview to judge the cut, spend the full render only on the accepted
one. Second, "analyse, then assemble": measure audio and scenes into
data, then let a style template and optional model choose clips from
that data. It teaches nothing about prompts for generation models.

## What is new against our pack

Against `skills/generation-specialist/frameworks/`, `makers-*.md` and
`docs/benchmarks/makers/` almost nothing, because we describe
generation, not cutting. Our `ai-production-chain.md` already gives the
rough cut and assembly to the Film Editor, and says AI may propose a
cut and a person decides. Small new points for the Film Editor pack:

1. Hand the rough cut over as a timeline file (OTIO or EDL), not only
   as rendered clips, so the editor can adjust it.
2. Keep style as a small readable data file per brand.
3. Preview-first rendering as a routine, with the master render last.

## What is wrong or unproven

- Quality of its cuts is the maker's claim; we saw no sample output and
  ran nothing.
- One main developer and no activity for nine months: no promise of fixes.
- README says "single source of truth for onboarding" but sends readers
  to many separate documents; we read only the README and licence.
- No Arabic, right-to-left caption or Gulf-market content anywhere.
- Face detection is missing on ARM machines, so reframing is weaker there.
- Noncommercial licence blocks any reuse of its code or templates.

## Verdict: skip the tool, adapt two ideas

Skip the software: wrong job (cutting, not generating) and a licence we
cannot use. Adapt, in our words, only the timeline hand-off and the
preview-first routine, as a paragraph each in the Film Editor pack
(`skills/film-editor/`), if the lead wants it. No change to the
Generation Specialist pack.
