# blendi-remade/sprite-sheet-creator

Read 2026-12-11 from the repository on GitHub (README, the image
helper, the sprite-sheet and background routes). Nothing was run or
installed.

Note (2026-12-24): some pack files named below are gone. Check the pack
before acting on a proposal here.

## What it is

A Next.js app that turns one character (from a text prompt, or an
uploaded picture turned into pixel art) into game-ready sheets:
walk, jump, attack and idle for a side-scroller; walk and attack in
three directions for an isometric game; a three-layer parallax
background or a top-down map; background removal; frame extraction;
animation preview; and two playable sandboxes. It calls fal.ai for
Nano Banana Pro, Nano Banana Lite or GPT Image 2, and for Bria
background removal.

## Who made it

The GitHub user `blendi-remade` (the same author as `dioramas`).

## Numbers (read 2026-12-11)

- Stars 1.8k. Last commit 2026-07-01.
- Licence: none. There is no licence file and the package file names
  none. Under the default rule that means all rights are reserved.

## May we reuse it

Ideas only, and not even its prompt text. With no licence we copy
nothing, not code and not the prompts. We describe the method in our
own words. Not GPL or AGPL; simply unlicensed.

## What it does well

- Each animation is one picture holding a 2x2 grid of four frames,
  and the prompt names the pose of each frame by its place in the grid
  (stride, passing, opposite stride, passing for a walk; crouch, rise,
  peak, landing for a jump). One image call gives a whole loop in one
  consistent hand.
- Character identity comes from passing the approved character image,
  plus earlier sheets, as references on every later call.
- A different aspect ratio per sheet type, chosen for the content
  (wider for a spell effect, tall for a downward attack).
- It saw that GPT Image 2 faced the walker the wrong way and wrote a
  second prompt for that model in viewer-space words (face and front
  foot toward the right edge of the picture), with a familiar
  platformer as the picture in mind.
- It saw that Nano Banana Lite adds text and grid lines that break the
  frame cutter, and appended a plain "no text, no grid, no borders"
  closing line for that model only.
- It removes the background after generation with a dedicated tool,
  not by asking the generator for a transparent one.

## The method it teaches

Ask for the motion as named phases laid out on a fixed grid; fix the
character by reference; write the facing direction in the viewer's
terms; keep one prompt per model where the models fail differently;
cut and clean after, with a separate tool.

## What is new against our pack

Our pack covers consistency across clips and shots
(`playbooks/ai-characters-across-shots.md`,
`mascot-held-across-clips.md`, `references-and-consistency.md`) and
cut-outs (`makers-finish-cutout.md`). New to us:

1. The phase-grid sheet as a way to get a short motion loop from a
   still model, for a mascot used in stickers, animated posts or a
   UAE seasonal character, without a film model.
2. Viewer-space wording for facing and direction, and the finding that
   a model can flip a profile without it.
3. A per-model closing line to stop text and grid lines on one model.
4. Aspect ratio chosen per sheet type.

## What is wrong or unproven

- No licence, so nothing may be copied.
- No tests; the claims that frames stay consistent rest on the
  author's own sample images, three sheets.
- The "32-bit pixel art" style is a game look; our agency work is
  mostly photographic or flat vector, so the style words do not carry.
- Cost per sheet and failure rate are not stated.
- A 2x2 sheet of a character is a layout, not an animation. Whether
  four frames loop smoothly is the author's say-so.

## Verdict

**Adapt**, ideas only.

- Add a short "motion sheet" recipe (named phases on a 2x2 grid, the
  approved character as reference, viewer-space facing, one
  cut-out pass after) to
  `skills/generation-specialist/playbooks/mascot-held-across-clips.md`
  as a stills route for mascots, tested on our own character first.
- Add the facing-flip fault and its fix to
  `frameworks/fault-causes-pictures.md` once we reproduce it.
- Skip the app, the sandboxes and the game styles.
