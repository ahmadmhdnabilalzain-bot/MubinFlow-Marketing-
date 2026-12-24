# Playbook: image craft, from brief to hand-in

Verified: 2026-12-14 (settings sit in the linked files; figures here
are [judgment] unless a source id follows: icon sizes [S5116][S5117],
sticker and email limits in the example files).

## Trigger

A piece needs a photograph prepared or directed, an illustration, an
icon set, a pattern or a mockup, and the picture is not a ready
asset. Also when a client sends photographs that must be corrected.

## Inputs

`creative-brief`, `creative-direction`, `brand-guidelines`,
`copy-deliverable`, `content-calendar` for the slot, and the
placements and safe zones from `platform-specs`.

## Steps

1. Name the job of the image in one line (sell, prove, set mood,
   explain) and the sizes it must fill. Done when each size has a
   crop and a text area.
2. Choose the image route with the table in "Decision points"; write
   one sentence on why the near alternatives do not fit this brief.
   Done when the sentence is in the hand-in note.
3. Photograph: write the shot brief
   ([photo direction](photo-direction.md)); select
   from the contact sheet; check releases
   ([photo release](../../frameworks/photo-release.md)). Done when the
   pick and the reason are recorded.
4. Retouch or grade only the picks
   ([retouching](retouching.md)): copy, order of work,
   layers kept. Done when the original is untouched and the layered
   file opens.
5. Drawn work: write the style in five lines and the commission or
   build steps ([illustration](illustration.md)).
   Done when two sample pieces obey all five lines.
6. Icons: set the grid and the stroke, draw the ten hard icons first,
   check at the smallest size
   ([iconography](iconography.md)). Done when the set
   passes the checks in that file.
7. Pattern: build on a grid and test a 3 by 3 tile
   ([pattern](geometric-pattern.md)). Done when no seam
   shows at 25%.
8. Mockup: keep three layers, label indicative finishes
   ([mockups](mockups.md)). Done when the file name has
   `-mockup` and it is not in the print folder.
9. Export and name per `naming.md`; apply by reading
   `scripts/asset-spec-check.mjs` where the asset has a published
   limit (icons, share images, stickers). Done when it exits 0.
10. Write the hand-in: route chosen and why, tools used, what was
    changed in each photograph, rights and releases, open items.

## Decision points

- Real people or a real product, trust matters: photograph. Not
  illustration; the picture is the proof.
- An idea that cannot be photographed (a process, a feeling, a
  future): illustration, or a generated picture with its
  finishing steps (`ai-images.md`).
- A repeated small symbol: an icon set; a repeated surface: a pattern.
- A client who must see it on a pack, sign or vehicle: a mockup, flat
  first, photographic or 3D only after direction is agreed.
- A photograph with a defect: retouch if under 5% of the area [judgment] and the
  defect is not the product; otherwise ask the client for a new one.
- A free tool or a paid one: free first ([free tool route](free-tool-route.md));
  name any paid step as needs the owner.

## Quality gate

- Each image has a stated job, a size list and a crop for each.
- Nothing in the picture changes a claim: size, colour, finish,
  result (`../../../compliance/SKILL.md`).
- Releases exist for every face; rights exist for every asset
  (`licensing.md`).
- Layered source and flat export both saved; names follow `naming.md`.
- The checks of each framework used pass; the script exits 0.

## Output

A `design-deliverable` ([template](../../templates/design-deliverable.md))
with the images, the layered sources, and the hand-in note.

## Failure modes

- Retouch before correction: redone work. Detect: a colour cast
  survives the grade.
- A set that does not match: three styles in one grid. Detect: view
  all at thumbnail size.
- A mockup mistaken for a proof. Detect: no `-mockup` in the name.
- Rights guessed. Detect: an asset with no source line.

## Effort

One photograph: 20 to 40 minutes of retouch. A style of six
illustrations: one to two days. A 30 icon set: one to two days. One
mockup: one hour [judgment].

## Choosing

- A photograph to prepare: retouch honestly (see retouching). Not a
  change that alters what the product is.
- An icon set: draw on one grid and one stroke. Not mixed sources.
- A pattern: construct on a unit and test the repeat. Near
  alternative: a licensed pattern; check the licence.
- A mockup: only to show; mark it as a mockup (see mockups).
- A client photo that is poor: say so and ask for a better one. Not a
  filter.

## Traps

- Quoting a platform limit from this file: it lives in the tool or
  format file with its date; link, never copy.
- Icons sized from memory: Android adaptive layers are 108 dp with
  66 dp safe [S18704]; stickers 512 px [S18703].

- Icons that pass at 64 px and fail at 24.
- A mockup shown as the real product.
- Retouch that smooths texture the clinic or product is judged on.
