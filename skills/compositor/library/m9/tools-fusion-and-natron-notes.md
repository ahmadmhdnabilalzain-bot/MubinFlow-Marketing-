# Fusion free and Natron: what to check before relying on either

Verified: 2026-12-14

When you need X, read from the line of Y:
- Is the free route fit for this deliverable: "Limits that matter".
- A job that can run without a screen: "Natron".
- Which tool for which brief: "## Choosing".

## What it is

Two free routes for a node-based composite. Fusion is the Fusion page
inside DaVinci Resolve; Natron is a free open-source node compositor.
`library/h5/tools-fusion.md` and `library/h5/tools-natron.md` hold the
tool reference. This file adds the deliverable checks. Not run: Natron
is not packaged for this machine (not in the package list, none on the
Python index, the release download returned 404), and no Resolve copy
exists here.

## Limits that matter

- Resolve free, as the vendor page reads today: virtually all 8-bit
  video formats at up to 60 fps, as high as Ultra HD 3840 x 2160;
  multi-user collaboration and HDR grading included [S10814]. Studio is
  sold at a price the page shows (USD 295 on the day read) [S10814].
  Rule: a job that needs more than UHD, more than 60 fps, or a format
  outside the free list goes to a paid seat or to another route (the
  owner decides money).
- The page does not list the Fusion page's separate limits; the
  `library/h5/tools-fusion.md` file records what an earlier source said
  (no third-party plug-in support in free [S7228]) and says that the
  limits change by version. Rule: check the version's release notes on
  the day.
- Natron, as its guide says: premultiplied alpha is its default,
  like other modern compositors [S10806]. Version 2.5 guide read. Trap:
  a project made in one version may not open in another; keep the
  version in the file name (`library/h5/tools-natron.md`).

## What to check on any returned project

- The file format and bit depth written match the delivery (a free
  seat may write 8-bit; a half-float EXR needs a tool that writes it).
- The colour space of every read and write, per
  `compositing-colour-viewing.md`.
- Premultiplication stated for each merge.
- The tool and version recorded in the pass.

## Choosing

- Fusion free fits a 2D to 2.5D job inside a Resolve project that is
  already the grade or the edit, within the limits above.
- Natron fits a scripted batch on a server or a hand-over that must
  stay open and free; it does not fit a deadline job whose team
  already knows another tool.
- Neither fits: a Cryptomatte-heavy 3D shot, deep compositing or stereo
  work (`library/h5/tools-nuke.md`); route it to a vendor.
- Near alternative: Blender's compositor (taught in the blender pack):
  free, reads EXR layers; weaker for a long 2D job.
