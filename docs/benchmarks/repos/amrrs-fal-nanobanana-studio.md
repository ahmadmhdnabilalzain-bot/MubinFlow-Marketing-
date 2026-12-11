# amrrs/fal-nanobanana-studio

Read 2026-12-11 from the repository on GitHub (README, changelog,
backend server, the layer model in the front end). Nothing was run
or installed.

## What it is

A small web editor in the style of a photo editor. A React front end
and an Express back end call fal.ai image models: Nano Banana and
Nano Banana Pro for edit and generate, an inpaint model for painted
regions, and a segmentation model for click-to-select. The front end
keeps a stack of layers (source, AI result, empty, segment) and a
crop tool.

## Who made it

The GitHub user `amrrs`. The licence file names the project itself as
the holder ("NanoBanana Studio").

## Numbers (read 2026-12-11)

- Stars 353. Last commit 2025-11-24, so it is over a year old.
- Licence: MIT. We may reuse code as well as ideas.

## May we reuse it

Ideas only, in practice. MIT would allow code, but there is nothing
here we would not write better against our own seams, and it targets
a model generation we have since passed. Not GPL or AGPL.

## What it does well

- It shows one clean way to expose an image model to people who do
  not write prompts: upload, say what to change, optionally say what to
  avoid, download.
- A layer stack with a mask per segment makes "change only this region"
  a normal action. The back end sends the painted mask to an inpaint
  endpoint instead of asking the edit model to find the region by
  words.
- A request timeout of 120 seconds, file type and size checks, and a
  health route that reports whether the key is present.

## The method it teaches

Region edits by mask, not by sentence: select (click or paint), send
the mask with a short instruction, keep the result as a new layer so
the source stays untouched. That is the same ladder our pack already
describes for Nano Banana 3 (prompt with a keep clause, then a soft
mask, then a hard binary mask), reached with older tools.

## What is new against our pack

Little. `makers-picture-nano-banana.md` and
`docs/benchmarks/makers/picture-nano-banana-3.md` give the maker's own
transparency, layering, mask and SVG facts, which this repository
predates. Two small things are not in our pack:

1. The author's code comment that the Nano Banana edit endpoint did
   not accept a negative prompt, a seed or a step count, so the back
   end only passes a negative prompt on the plain generate route. That
   is a 2025 comment on one endpoint and must be checked against
   fal's current page before we rely on it.
2. A segment layer that keeps its mask next to its picture, so a later
   edit can reuse the same region.

## What is wrong or unproven

- Dated: it names the first Nano Banana pair only.
- The main component is a single front-end file of about 1,700 lines
  and the back end has no tests.
- The key is read by the server from an environment file, which is
  right; the README also invites people to paste the key into
  `backend/.env` by hand, which our proxy rule makes unnecessary.
- No evidence of quality: the screenshot is a demo, not a result set.

## Verdict

**Skip.** Take one idea only: keep the mask beside each edited layer
so a second edit on the same region is cheap. If the web agent ever
builds an in-product editor, add that line to
`skills/generation-specialist/playbooks/composite-or-generate.md`.
No code is adopted.
