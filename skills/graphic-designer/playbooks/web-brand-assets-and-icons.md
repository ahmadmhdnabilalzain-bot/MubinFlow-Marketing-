# Playbook: brand assets and icons for a website

Verified: 2026-12-16

## Trigger

A website order needs the brand's own marks and icons built for the
web: favicon and app icons, the logo as delivered files, an icon set,
the share image. The hero and section pictures are
[web visuals](web-visuals.md); the icon drawing rules are in
[iconography](../library/f1/iconography.md); the flow is in
[website order](../../industry-playbooks/website-order.md).

## Inputs

The order file (`org/order-file.json`: read it first, note its version
in the record), `brand-guidelines` and the `arabic-brand-sheet`, the
logo files from the
`logo-designer` (look first in the client's intake folder; list what is
missing and ask for it, never redraw), the `website-concept`, and the Web
Developer's list of slots (head tags, manifest, header, footer, share
card).

## Steps

1. List the marks the page needs and who draws each: logo lockups come
   from the Logo Designer; you build the small, flat and web versions.
   Done when each slot names a file.
2. Logo lockups for the web, each an SVG: horizontal, stacked, symbol
   only; light and dark. The English and Arabic wordmarks are separate
   files, each set in its own script, never one mirrored. The symbol
   alone is what goes below about 24 px; cut detail that vanishes at 16
   px from the small version, do not shrink it.
3. The favicon set is small; six files serve most needs [S33603]:
   - `favicon.ico`, one 32 x 32 image, at the site root, linked with
     `sizes="32x32"` (some tools ask the root and look nowhere else);
   - `icon.svg`, square, with a dark-theme rule inside it (a
     `prefers-color-scheme: dark` media query in the SVG's own style);
   - `apple-touch-icon.png`, 180 x 180, the mark scaled inside with
     padding and a solid background;
   - `icon-192.png` and `icon-512.png` for the web app manifest;
   - `icon-mask.png`, 512 x 512, marked `purpose: "maskable"`, the mark
     inside a central circle of 409 px, because a launcher crops the
     rest [S33603] [S33604].
   A supplied logo that is a baked tile (rounded corners, transparent
   edges) is not reused for the touch icon or the maskable file: rebuild
   it as the mark on a full-bleed solid square, opaque, because the
   system applies its own mask. The mark sits at about two thirds of the
   width in the touch and manifest icons [judgment]; in the maskable
   file its box is sized so its diagonal stays inside the 409 px circle.
   The dark-theme rule changes the tile fill only; the mark keeps its
   colour. Check the maskable file in the maskable.app preview at every
   mask shape; where it cannot be run, write `not checked`. Done when
   the mark is readable at 16 px in a tab and survives every mask.
4. Optimise: run SVGO over every SVG and compare the render with the
   original at 100 per cent, so no path or `viewBox` was lost [S33605]
   [judgment]; compress the PNGs. Do not put text in an icon file.
5. UI icons for the page: one grid, one stroke, one corner style as the
   [iconography](../library/f1/iconography.md) says. Deliver as SVG
   with `fill` or `stroke` set to `currentColor`, so the page's colour
   tokens, hover and dark mode reach them without a second file. An
   icon that carries meaning has a text alternative; a decorative one
   is hidden from a screen reader (the developer's markup, your note
   per icon).
6. Contrast and size: a meaningful icon, a control's outline and a chart
   mark need 3 to 1 against what is next to them [S33606]; a target is
   at least 24 by 24 CSS pixels (WCAG 2.5.8; design to 44 for thumbs,
   see [WCAG 2.2 design](../frameworks/wcag-22-design.md)).
7. Right to left: an icon that points or shows progress (an arrow,
   back, forward, a list marker, a progress bar) is mirrored in the
   Arabic edition by the developer's logical rules [S33607]; a clock, a
   check, a phone, a search glass and every logo is not. List each icon
   as "mirrors" or "stays" in the hand-off. Done when no icon is left
   unlisted.
8. The share image: the page's `og:title`, `og:type`, `og:image` and
   `og:url` are the four required tags, and an image should come with
   `og:image:alt`, width and height [S33608]. Make one per language:
   the Arabic card is its own composition, in Modern Standard Arabic
   (`LEDGER.md` 4ke). Sizes per platform are in the [share-image
   matrix](../library/f1/share-image-matrix.md). The headline limit is
   words: a client's fixed line that runs over it is not cut by you; the
   Copywriter supplies the short line, and the card waits. Until the
   final hero picture exists, the first card is flat type on the brand
   ground with the mark only; no Arabic wordmark means the Latin name as
   an isolate in Arabic lines, confirmed by the Creative Director.
9. Hand off per [export](export-handoff.md): a manifest of file, size,
   format, purpose and slot, and the colour values from the tokens.

## Accept rows

- Every slot has a file; no icon or mark is a raster where an SVG serves.
- The mark reads at 16 px and survives the maskable preview.
- Icons use `currentColor`; meaningful ones have a contrast of 3 to 1.
- Each icon is listed "mirrors" or "stays" for the Arabic edition.
- One share image per language with its alternative text.

## Failure modes

- A favicon set of twenty files from a generator, none checked.
- The logo mirrored for Arabic instead of its own wordmark.
- Icons with a hard-coded colour: dark mode and hover need a copy.
- A maskable icon with the mark to the edge: the launcher clips it.
- Text inside an icon file: not translatable, not read aloud.

## Effort

Half a day to a day for a brand with its marks already drawn.
