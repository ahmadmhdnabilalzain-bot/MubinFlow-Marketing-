# Fusion in DaVinci Resolve (free), node reference

Verified: 2026-12-14

When you need X, read from the line of Y:
- Which compositing work Fusion can do without cost: "What is free".
- A Fusion comp to give to a person: "Graph and hand-off".
- Which route for which brief: "Choosing".

## When to use

The Fusion page of DaVinci Resolve is node based, with 2D and 3D tools
[S7227]. The free version of Fusion has no stereoscopic 3D, no network
rendering and no third-party plug-ins [S7228]; the free Resolve has
no Magic Mask or film grain tool, which the Studio edition adds
[S7227, whose text lists Studio extras]. LEDGER names Resolve free as
a reserve route (4bv). Nothing was run: Fusion is not installed here.
Needs the owner: the Studio licence if a Studio-only tool is wanted.

## What is free

- Node graph, 2D and 3D tools, planar and camera tracking, Delta
  Keyer, roto, merge, transforms, a 3D workspace [S7227, S7228]. Which
  tracker name belongs to which version was not read in detail; check
  in the app.
- Cryptomatte has a Fusion implementation (a Fuse and a Lua module)
  [S7210].

## Graph and hand-off

- Read a comp left to right: Loader, tools, Merge, Saver. A Merge has
  a background and a foreground input; a mask goes into a tool's
  effect mask input.
- Rule: a Fusion comp is a text file (.comp) that a person can open;
  ask for it with the renders, not only the renders.
- Colour: set the colour management at the project level; render the
  delivered format from a Saver; keep the alpha as a separate EXR if
  the next tool needs it (`frameworks/alpha-colour-and-bit-depth.md`).
- Trap: a different frame rate or resolution between the Resolve
  timeline and the Fusion clip. Fix at the start.
- Trap: scripting. Resolve's external scripting needs the Studio
  edition [judgment, from memory of the vendor's readme; not checked
  today]. Do not plan a batch on the free edition.

## Choosing

- Fits a short clip with a screen replacement, a plane track, a
  simple key and a grade: Fusion free. Not Nuke.
- Fits a team that already cuts in Resolve: Fusion saves a round trip.
- Fits a long matte job with a model-made matte: Natron or a Nuke
  artist; the matte comes from the model, not the app.
- Does not fit: a pipeline that needs a script run on a server.
- Names of tools are a vendor's, not standards.
