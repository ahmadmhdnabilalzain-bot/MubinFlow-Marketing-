# Playbook: export, name and hand off

Verified: 2026-12-06

## Trigger

Any asset is design-complete and ready for delivery.

## Inputs

Signed-off source file, `review-decision` where the Director returned work,
placement list from `platform-specs`, the naming framework, the format and
compression framework.

## Steps

1. Freeze the source: version it, flatten nothing, save to
   `02-source`.
2. Build the export matrix: one row per placement and language, every
   row from the same signed-off piece, with
   pixel size, format, profile, weight cap. Done when every row has a
   target from `platform-specs` or the print spec.
3. Export from source with a script where more than ten files are
   needed (see tools): Figma images API, Canva export job, or a sharp
   or ImageMagick batch.
4. Colour profile: sRGB embedded for screen; CMYK per the printer for
   print (formats and print frameworks).
5. Compress to the targets in the formats framework; verify with
   a file-size check against the cap. Done when every file is within
   cap and passes a 100% visual check.
6. Name per the naming framework; verify with a script that splits on
   underscore, counts six fields and checks each against its list.
7. Write alt text per asset and language; attach to a manifest.
8. Build the manifest (CSV or JSON): file, placement, size, KB,
   creative id, media type, language, variant, alt text, licence line,
   version.
9. Package: `03-exports/<campaign>/` with the manifest; zip if
   shared. Only the Creative Director moves to `04-signed-off`.
10. Deliver: send to the Creative Director with the deliverable and
    the manifest; after the Director signs off, hand the files to the
    consumers of `design-deliverable` (Social Media Manager, PPC
    Specialist, CRM Specialist, Web Developer).

## Decision points

- Platform recompresses: export a size inside the platform's stated
  limits and at quality 82 to 88 for JPEG rather than uploading an
  oversized file [judgment].
- PNG vs JPG for text-heavy graphics: PNG if under the cap, else JPG at
  quality 90 or higher [judgment].
- Transparent assets: PNG or WebP; check the edges on dark and light.

## Quality gate

Manifest rows equal files on disk; names pass the regex; sizes match
the matrix; no file over its cap; alt text present; profile
embedded.

## Output

Files plus manifest in the `design-deliverable`.

## Failure modes

- Exports from a flattened or scaled copy: soft images.
- Missing language variants discovered at upload.
- Manifest out of date after a late fix: regenerate it.

## Effort

Thirty minutes for a post; two hours for a full campaign matrix.

## Choosing

- Scripted batch export: more than ten files. Misfit: a single post,
  which exports by hand in minutes.
- Manifest as CSV: a hand-off to the social and PPC desks. Misfit: a
  web build, which takes JSON.
- Export from the signed source every time: always. Misfit: re-saving
  a JPEG for another size, which softens it.
