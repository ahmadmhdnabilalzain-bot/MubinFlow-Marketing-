# Nuke scripting and After Effects expressions: read a hand-off, check it

> Advice only: not a service we sell.
> Nuke and After Effects are not ours; kept to read a file we get.

Verified: 2026-12-14

When you need X, read from the line of Y:
- Open a Nuke script someone sends and judge it: "Nuke".
- A repeated Nuke job from the command line: "Nuke".
- An After Effects project with expressions: "After Effects".
- Which tool for which brief: "## Choosing".

## What it is

The agency does not own Nuke or After Effects (both paid; needs the
owner). A vendor or a freelance artist may hand back a Nuke script or an
After Effects project, and the agency must check it without opening a
seat. Both are text underneath, so a reviewer can read them. Not run:
no Nuke or After Effects copy exists here. Everything below is from the
vendors' documentation read today, and a recipe is marked [unverified]
where the page read did not show it.

## Nuke

- A script (`.nk`) is plain text: a list of nodes and their settings.
  Open it in a text editor to read it; a script saved from Nuke
  Non-commercial is encrypted and will not open in the commercial
  version, and cannot be read this way [S10804]. Rule: ask the vendor
  for a commercial or text script, and do not accept a Non-commercial
  file for a paid job (its licence is non-commercial, too: read it).
- Nuke Non-commercial limits that matter to a paid job: output limited
  to HD (1920 x 1080); WriteGeo, Primatte, Ultimatte and GenerateLUT
  disabled; no H.264 or MPEG-4 formats; no third-party plug-ins;
  scripting limited [S10804]. Trap: a 4K delivery from it cannot exist.
- Python: the developer's guide covers creating nodes and setting
  controls from code, getting the nodes of an existing script, and
  rendering with the Write node; start-up scripts `init.py` and
  `menu.py` run at launch [S10805]. Rule: a script from a vendor is
  code; read it before any seat runs it (it can write and delete
  files). Never run one from a source you cannot name.
- Command line: terminal use for a render with no window is described
  in the vendor's pages; the exact flags were not on the pages read
  [unverified]. Rule: ask the vendor for the command they used, the
  Nuke version and the colour config (`compositing-colour-viewing.md`).
- Review checklist for a script read as text: (1) one Read per source
  with its colour space set; (2) every Merge operation named, not left
  at default; (3) premultiplication stated; (4) the Write node's file
  type, bit depth and colour space; (5) no absolute path on a vendor's
  disk; (6) frame range and format; (7) no stray disabled branch with a
  paid effect; (8) Cryptomatte read via the native node or the gizmo
  (`exr-aovs-cryptomatte.md`).

## After Effects

- Expressions are JavaScript plus After Effects objects; the pick whip
  writes property links [S10815]. A project may be hard to review as
  text; ask for the project and a rendered reference of every
  precomp.
- Functions a reviewer meets, as the reference lists them [S10815]:
  `linear(t, tMin, tMax, v1, v2)` and `ease`, `easeIn`, `easeOut`
  (interpolate a value over time; `linear` is straight, the others
  ease); `wiggle()` (random motion; the reference puts `seedRandom` in
  the random section: use it so a render repeats); `loopOut()` and
  `loopIn()` (repeat keyframes, with `cycle` the default type);
  `valueAtTime(t)` (a property's value at another time);
  `smooth()` (smooth a noisy track); `posterizeTime(n)` (update n times a
  second).
- Rule: a wiggle without a fixed seed can render differently on two
  machines; ask for `seedRandom(n, true)` [S10815].
- Trap: a linked property across a precomp breaks when the precomp is
  renamed; ask for the project collected into one folder.
- Hand-off notes are in `playbooks/hand-off-to-nuke-and-after-effects.md`.

## Choosing

- Nuke fits a long hero shot, 3D passes, a studio that already holds
  seats; ask for the script and read it. It does not fit a short social
  clip or a job with no seat holder: use Blender's compositor or
  Fusion (`library/h5/tools-fusion.md`).
- After Effects fits motion graphics and a client's brand template
  already built in it; ask for a rendered reference of every layer.
  It does not fit a long, heavy matte job; and its expressions are
  not a hand-off to Nuke.
- Near alternative: the free route (Blender compositor, Fusion free,
  Natron): you keep the files; slower on heavy shots; none of them
  opens a Nuke or After Effects file.
- Cost: both paid; needs the owner; nothing is bought here.
