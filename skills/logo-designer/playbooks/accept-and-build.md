# Playbook: accept and build

## Trigger

The client has signed one route (or the revised route) in writing.

## Inputs

Signed `logo-routes` entry, `logo-brief`, test sheet, fonts with
licence lines, the file matrix framework, `packages/brand-kit`.

## Steps

1. Record the signed acceptance: name, date, route, version, and the
   exact wording of the signature. Done when it is stored with the
   mark's hash.
2. Write the identity decision as data for the brand kit: the mark
   shapes, the small form, wordmarks (each script the brand name has,
   4pu, each in its own face), clear space as x, minimum sizes, palette and
   pairs, paper colour, one-colour colour. Done when the kit accepts it.
3. Run the kit. Never export by hand. Done when it returns the file
   tree with `manifest.json` and hashes.
4. Read the kit's check report: palette, AA contrast, legibility,
   clear space, Arabic joined, PDF/X preflight where a print profile
   is named. Done when every check passes or a named fix is applied
   and the kit re-run.
5. Open every file in the file matrix in a viewer: SVG, PDF, PNG on
   and off ground, ICO, favicon set, app and social files, print PDF.
   Done when each opens and the count equals the matrix.
6. Compare the printed variants to the signed mark at true size
   with the viewer frames (`packages/viewer-frames`). Done when no
   variant differs in shape.
7. Send `design-deliverable` for review to the Creative Director,
   its signer. After three returns the signer decides alone. Done when
   signed.

## Decision points

- The kit refuses a file: fix the decision data, never edit output.
- A format in the matrix is not yet written by the kit: say so in the
  hand-over, give the nearest master, and log the gap; do not rename
  a file to fake a format.
- The client asks for a change after signing: it is a new order.

## Quality gate

Signed acceptance stored; kit report clean; every file opens; hashes
match; Creative Director has signed.

## Output

`design-deliverable` (file set) and the file tree.

## Failure modes

- Building before the signature: the files must be rebuilt.
- Two versions of the mark in circulation: remove the old files from
  the delivery folder.
- A print file never opened: preflight is not a proof.

## Effort

One day, mostly checks.

## Choosing

- Build from signed decision data with the kit: fits any signed route.
  Near alternative, hand-edit the SVGs: why not, the hashes no longer
  match the data and the next change breaks the set.
- Full file matrix: fits a client with print, web and an app. Short
  matrix (vector master, PNG set, favicon set): fits a site-only
  client; say what is left out.
- Layered app icon files: fits a client who ships an app; Apple takes
  a layered file or a bitmap and sizes 1024 by 1024 px for iOS, with
  1088 for watchOS [S15206]. Not for a client with no app.
- Pantone, RAL or CMYK builds: fits when a maker needs a named ink;
  the licence for a colour library may change [S8], so record what was
  used and when.

## What the vendors add, read 14 Dec 2026

- Favicon: one SVG with a dark-mode rule works in all modern browsers;
  keep an ICO fallback [S15210][S3].
- Icon masks and guides are the platform's, not ours: keep art inside
  the stated safe zones and let the system add corners, shadows and
  glows [S15206].
- Apple asks for outlined artwork and text converted to outlines in
  icon layers [S15206]; the kit refuses live text for the same reason
  [judgment].

## More traps

- Building before the signed acceptance is stored: the first change
  then arrives as "just adjust".
- A favicon built from the full lockup: the small master is a separate
  file ([marks that scale](../frameworks/marks-that-scale.md)).
- Hashes computed before the last export, so they do not match.
