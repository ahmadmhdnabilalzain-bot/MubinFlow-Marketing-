# Natron: the free open node compositor

Verified: 2026-12-14

When you need X, read from the line of Y:
- A free, open compositor with no licence fee: "What it is".
- Run a repeated job on the command line: "Python and the command line".
- Which route for which brief: "Choosing".

## When to use

Natron is a free open-source node compositor, GPLv2, comparable to
After Effects, Nuke and Fusion [S7215]. It reads and writes OpenFX
plug-ins and has a Python API [S7216]. The documentation pages were
only partly readable today (the node pages came back empty), so the
details below are limited to what the project page and its README say.
Nothing was run: Natron was not installed here, and a binary download is
outside this unit's rules.

## What it is

- GPLv2: free to run, copy and give to a client with its source; no
  licence fee, no seat count [S7215].
- Nodes for merge, keying, roto, transforms, colour and blur, and an
  OpenFX host [S7215, S7216; node list not read].
- A project is a file (.ntp) that a person can open and a script can
  edit.

## Python and the command line

- Natron has a Python API and can render a project without its window
  (a background mode) [S7216, detail not read].
- Rule: ask for the project file with every render.
- Trap: a project built on one version may not open in the next;
  keep the version in the file name.

## Choosing

- Fits a job where no one has Nuke and the work is 2D: key, roto,
  merge, grade, tracked pin. Not heavy 3D.
- Fits learning and a free hand-over: the open format helps.
- Fits a server batch: its command line is the reason to pick it over
  Fusion free.
- Does not fit: a studio that needs Cryptomatte, deep or stereo
  support: check each in the version first.
- Does not fit: a job on a short clock; the team will be quicker in a
  tool they know.
- This is the profession's practice, not a standard.
