# Playbook: layout craft, from grid to hand-in

Verified: 2026-12-14 (limits read in the format files: email clipping
102 KB [S18705], sticker limits [S18703], link preview 1200 x 630
[S18706]; grid and effort figures are [judgment]).

## Trigger

A piece needs a layout system rather than one post: a multi-page
document, a deck, a share image, a sticker set, or any
page that must follow a grid and stay consistent across versions.

## Inputs

`creative-brief`, `creative-direction`, `brand-guidelines`, `copy-deliverable`
in each chosen language, `content-calendar`, and the
formats and limits from `platform-specs`.

## Steps

1. List the pieces and the reading mode of each (scan, study,
   reference, glance). Done when each piece has one mode.
2. Choose the format file and read it: [long
   documents](long-documents.md),
   [slides](slide-design.md),
   [email](email-design.md),
   [share images](share-image-matrix.md),
   [stickers](stickers.md). Done when the limits are
   written on the note.
3. Set the grid first ([grids](grids.md)): margins,
   columns, gutters, baseline, and the text area as a whole number
   of baseline steps. Done when a test page shows every element on
   a line.
4. Set the space and density budget
   ([density](density-and-rhythm.md)): the pieces
   ranked, three levels of emphasis, a spacing scale. Done when the
   three-second test passes at real size.
5. Set the styles, masters and tokens (`tokens.md`). Done when no
   element has a local override.
6. Build the pieces with the copy in each chosen language at the longest real
   length; mirror the grid for Arabic (`playbooks/bilingual.md`). Done when
   both versions share the grid lines.
7. Check the limits: size, weight, ratio, safe centre
   (`scripts/asset-spec-check.mjs` where it covers the kind). Done
   when it exits 0.
8. Check for accessibility and print: contrast, reading order, alt
   text, fonts embedded, bleed (`accessibility.md`, `print.md`).
9. Hand in with the export set and the note of choices.

## Decision points

- One grid or a different one per format: one family of grids, scaled;
  breaking it per format only for a reason written down.
- Which document tool: the file's "Choosing" section of the tool
  ([Scribus](tools-scribus.md),
  [Figma](tools-figma-depth.md),
  [Canva](tools-canva-depth.md)).
- Dense or airy: by the reading mode, not by taste.
- A template or a one-off: a template if it will be made more than
  three times (`template-system.md`).

## Quality gate

- Every element on a grid line or a stated exception.
- A page read by its title and first line alone tells the story.
- Limits met for each format, shown by the script or the file's
  checks.
- Each chosen language checked with real text, not placeholders.
- No local overrides; styles named.

## Output

A `design-deliverable` with the grid sheet, the styles, the masters
and the exports, plus a note of the choices and why alternatives were
not used.

## Failure modes

- A grid set after layout: elements force it. Detect: guides added
  last.
- Filling the space. Detect: remove one element and nothing is lost.
- English-first layout mirrored late. Detect: Arabic text breaks the
  frame.
- A file over a client's limit (a clipped email). Detect: the script.

## Effort

A 16 page document: two to three days with copy ready. A 12 slide deck:
one day. An email: half a day plus tests. A share image set: two
hours [judgment].

## Choosing

- A multi-page document: a grid, master pages and styles first. Not
  page-by-page drawing.
- A deck: one idea per slide and a type scale for the room.
- An email: a table-safe layout (see email design). Not the web
  responsive system.
- A share image or sticker: a size and crop set from the placement.
- Near alternative: a template system (see template-system) when the
  piece repeats monthly.

## Traps

- An email over 102 KB: Gmail clips it [S18705]; keep the HTML lean.
- A share image under 1200 x 630 px looks soft on high resolution
  screens [S18706].

- A grid that works in English and breaks on Arabic line length.
- Styles overridden by hand, then lost on update.
