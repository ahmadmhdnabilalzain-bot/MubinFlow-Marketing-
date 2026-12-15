# Tool questions (P2a): web-developer

Answer from the pack alone. Each shows the expected answer and file.
Questions marked [Expert] ask for the reason, as an interviewer would;
no hands-on task is set (LEDGER 4gs). Read 2026-12-15.

### Q1 [Expert]
You built a page and ran `site_check` on it with `film`. `film-gpu`
fails and the notes say `too-big`. What happened, and what do you do?
Expected: The preview is packed as one gzip tar for filming and the
  pack may hold at most 8,000,000 bytes; yours is over, so the page was
  not filmed. Lighten it (compress pictures, use webp or avif, trim
  film loops, drop unused files), build, take a new preview, check
  again. Report "not filmed" and why until it passes; never call the
  page filmed.
File: library/tools/site-workspace.md

### Q2
A first attempt at a hero picture came back unusable. You want a second
attempt with `media_make`. Which fields must the ask hold, and what must
the `fix` look like?
Expected: A new `key` (8 to 80 characters), and `redo` with `replaces`
  (1 or 2), `why`, a `cause` from the enum (such as `prompt-fault`) and
  a `fix` that is a rule starting "Do ..." or "Do not ..." (at most 300
  characters, no long quotation). Without cause and fix the call is
  `redo-refused` and nothing is spent.
File: library/tools/media-make.md

### Q3
You need `site_workspace` to install `three` and `motion`. What does
each package entry look like, and which entries are refused?
Expected: `{ name, version }` with an exact version from the allowlist,
  such as `three` 0.187.0 and `motion` 15.0.2. A range, `latest`, a
  version not listed for the name, a package not on the list and any
  GSAP package are refused as `action-refused`.
File: library/tools/install-allowlist.md

### Q4 [Expert]
Write the smallest valid `source` for a `media_render` shot of one can
turning on a seamless set, and name two things the validator refuses.
Expected: JSON with `version` 1, `name`, `seed`, `canvas` (even width
  and height, `fps`, `seconds` up to 60), one object (`id`, `model`
  can, `position`, `material` with `baseColor`, `physics` mode `none`),
  `environment` kind `studio`, a `camera` (`position`, `lookAt`, `fov`)
  and a `lighting` rig or at least one light. Refused, for example: a
  `count` above 1 without a `scatter` box, an odd canvas size, no light,
  or a camera whose position equals its `lookAt`.
File: library/tools/shot-source.md
