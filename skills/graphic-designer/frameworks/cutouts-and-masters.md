# Cut-outs, resizing, sharpening, TIFF, masters and safe crops

Verified: 2026-12-06

## When to use

Use when an image needs a transparent background or a cut-out subject,
when it is resized or sharpened, when TIFF is asked for, or when one
design must become many sizes. File types, profiles and compression
targets are in the formats framework; photo choice and honest retouch
are in the photography framework; placement sizes and safe zones come
from `platform-specs`.

## Transparent backgrounds and cut-outs

Method:
1. Choose the right source. A subject shot against a plain,
   contrasting background cuts cleanly; hair, glass, smoke and
   fur on a busy background do not. When the client takes the
   photograph, ask for a clean plate or a second frame with the
   background alone (we cannot yet order a shoot).
2. Make the selection non-destructively: a layer mask, not an eraser,
   so edges can be refined later. Keep the original untouched in the
   source folder (photography framework).
3. Refine the edge at 200% on a flat colour close to the final
   background and then on a dark and a light one. Remove the coloured
   fringe from the old background (decontaminate colours), feather by
   under 1 px for hard edges, and keep fine hair detail with a soft
   edge [judgment].
4. Add a matching contact shadow or a reflection if the object will sit
   on a surface; a cut-out floating with no shadow reads as pasted.
   The light direction must match the new scene (visual language
   framework).
5. Export with the background transparent: PNG, WebP or, for a vector
   subject, SVG (formats framework). Preview on both light and dark
   backgrounds before delivery. Done when no halo shows on either.

AI background removal is quick; treat its result as a first selection
and refine the edge by hand. A tool may leave a halo or cut off
thin parts such as handles and straps.

When a real photograph is needed instead:
- the subject has fine, semi-transparent or reflective detail (glass
  bottle, steam, a veil, a chrome kettle) that a mask destroys;
- the cut-out would move the subject into a setting it was not in,
  and that changes what the viewer believes (a clinic's room, a
  technician at a client's home, a result);
- the placement is a claim (a delivered product, a real place, a
  real person's result): use the real photograph (photography
  framework; `compliance`).
In these cases ask the client for a new photograph on a clean
background.

## Resizing and sharpening

1. A raster too small for production: ask for a larger source, rebuild as
   vector, or change the placement. Make a still at the size needed. Upscale
   only a finished still, for print past the model's largest size, last,
   inventing no detail; never a face or a film. Never on a product, a document
   or a chart either, since invented detail is a false record; state any
   upscale in the edit log.
2. Downscale from the largest master once for each size, with a
   resampling method suited to reduction (bicubic or Lanczos) and
   sharpen the result lightly at output size. Sharpen last (photography
   framework).
3. Sharpening is for output, not for the master: keep the master
   unsharpened.
4. Watch for these artefacts:
   - halos: bright or dark rims along edges from heavy sharpening;
     reduce the amount or radius;
   - ringing and blocks: from low-quality JPEG, or from compressing a
     file twice (formats framework);
   - moire: from scaling a fine regular pattern (fabric, a screen);
     change the scale or blur slightly before reducing;
   - banding in gradients: add a little noise or use a higher bit depth;
   - jagged edges: text rendered small as raster; re-render it at
     final size.
5. Export the final once from the master. Re-saving a JPEG to
   change its size is the common cause of generation loss.

## TIFF

- TIFF is a wrapper for raster images that can hold different
  compression schemes, with a 4 GB limit in the standard form [S67].
- Use it for print vendors that ask for it and for archival masters
  with layers or 16-bit depth (print basics; photography framework).
  Do not send it to a social platform or a website: use JPEG, PNG or
  WebP (formats framework).
- Name the colour space: embedded ICC profile. A TIFF without a
  profile is ambiguous.
- Compress losslessly (for example LZW or ZIP) unless the vendor says
  otherwise; check the printer's file specification first
  [unverified].
- Flatten only for the delivered copy; keep layers in the source.

## One master, many sizes

1. Design the master at the largest placement, with all essential
   content inside the central safe area common to all sizes and a
   bleed of background beyond it (platform and print safe zones from
   `platform-specs`). Done when the key subject survives every crop in
   the list.
2. Make a crop map: for each placement (1:1, 4:5, 9:16, 1.91:1, 16:9,
   banner strips) draw the crop box on the master. Where the box loses
   the subject, make a recomposed variant; do not squash,
   stretch or pad.
3. Keep three layers separate in the source: background, subject,
   text and logo, so each size can move text and logo without
   re-cutting the subject.
4. For the web, ship art-directed variants with `<picture>`, which is
   the method for serving different crops to different layouts
   [S69]; resolution switching is separate and serves the same
   picture at different pixel sizes [S69].
5. Name each derived size by the naming framework, with its ratio.
6. Check each crop at its real size: faces and products outside the
   platform overlay zones; no text cut by a rounded corner.

## Worked mini-example

Rimal Roastery (fictional) wants its bag on a transparent background
for a web banner and a story. Source: bag shot on grey sweep; the
clear window on the bag (semi-transparent) shows beans. Decision: cut
out the bag body with a layer mask and keep the window area as a
real photograph (a cut-out would turn the window flat); contact shadow
from the original; export PNG on transparency; check on a cream and
a green background; halo found on the cream at 200%, edge contracted by
1 px, re-checked. Master 4000 x 5000, crop map for 4:5, 9:16 and 1:1;
the 9:16 version recomposed with the bag higher so it clears the
bottom overlay. Print vendor later asks for TIFF: ICC profile named,
LZW, layers flattened.

## Failure modes

- Fringe of the old background colour on a dark placement.
- A flat cut-out of glass, steam or a window that should be see-through.
- A sharpened master that then gets sharpened again at export.
- A TIFF with no profile.
- A square master squashed into a 9:16 story.

## If results are bad, check first

View the asset at 100% on both a light and a dark background, then at
the real device size. Edge trouble shows on dark or light; softness
shows at real size: find which step caused it before redoing the file.

## Choosing

- Clean subject on a plain ground: a mask-based cut-out. Not an eraser.
- Hair, glass or smoke on a busy ground: ask the client for a clean
  plate; near alternative is a rebuilt edge, which costs time and
  often looks hand-made.
- Needs transparency on the web: PNG or WebP with alpha, or an SVG for
  flat shapes. Not a JPEG on a white box.
- Many sizes from one design: a master with safe crops, then derived
  files. Not a new layout per size.
- TIFF: only when the printer or the publisher asks; see formats.

## Traps

- Fringe from the old ground showing on a new colour; test on dark and
  light.
- Sharpening applied before the final resize; sharpen last, for the
  output size.
- A master saved flattened; keep layers and the mask.
