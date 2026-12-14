# Playbook: one brand look across video, stills and web

Read when the film's colour must match the client's thumbnails,
carousels, web heroes and ad stills. You own colour and tone; the
graphic designer (`graphic-designer`) owns the stills and layouts,
and the web developer (`web-developer`) the page. You give them the
numbers; they carry the work. You do not drive Figma, Canva or Adobe
tools: you send a spec and judge the exports.

## Trigger

A film has stills made from it, or a campaign shares a look across
formats.

## Inputs

`look` v<n>, the three reference frames (face, product, dark shot),
the brand's palette hexes, the designer's drafts.

## Steps

1. Export the three reference frames as stills from the graded master
   in BT.709, sRGB for web (the tagging rules: platform-re-encoding).
   Done when each still has a name and space.
2. Write the numbers a designer can use: white point as a neutral hex
   sampled from the frame; the black floor as a hex; the three
   accent hexes measured from the graded frame, not the brand sheet
   (they differ after the look); saturation level in per cent.
3. Say what to match: neutral and accent hex within the same hue
   (8 degrees) and saturation (8 per cent) as the film frames
   (keep-the-product-true). Done when a designer can match by number.
4. Judge the exports: sample the same patches in the still and the
   video frame; compare the readings, not the monitors. A web hero
   video and its poster still must read the same: check the poster
   after the encode, in two browsers.
5. Name the versions together: `look-v2` applies to film and stills;
   when the look changes, tell the designer the version.
6. Report mismatches to the designer with the patch, the two numbers
   and the fix.

## Metal, gold and the poster frame

- Choose one frame for the designer: the cap or product at its truest,
  not at its peak. Export it in a named space (sRGB or the print
  profile they name), with patch readings for each metal and glass
  part (hue, saturation, luma in highlight, mid and shadow).
- Send the readings, not a promise: "cap hue 46, saturation 70". The
  print conversion and any metallic ink are the designer's; the proof
  is the check.
- For LED outdoor screens ask the media owner's spec first (keep-the-
  product-true). Do not claim a match on a screen not seen.

## Decision points

- Brand hex versus graded frame: the brand hex rules for logos and
  flat graphics; the frame rules for photographed product. Say which.
- Colour-managed export in Photoshop or Canva is not under your hand:
  ask the designer to export sRGB with the profile embedded, and
  check the file's tag.
- A seasonal accent version: a named variant of the look; the base
  stays (uae.md).

## Quality gate

Patch table for each still: patch, video value, still value, delta.
All within the same tolerances the film passes, or a reason.

## Output

A "cross-media" table in the `look` entry and a note to the designer.

## Failure modes

- Matching a still to the film by eye on two screens.
- A thumbnail from a frame of the ungraded clip.
- Brand palette used as the product's colour.

## Effort

20 to 30 minutes per campaign set.

## Worked example (fixture)

Daleel Home Care, brand teal on van and uniform. The brand sheet teal
and the graded-frame teal differ by 11 degrees after the look. The
note to the designer gives the graded-frame hex for the Reel
thumbnail and the sheet hex for the logo; the web hero poster is
exported sRGB and the two patches are compared at 6 degrees.

## Choosing

- Brand flat graphics (logos, bars, type): the brand hex, delivered as
  sRGB with the profile embedded. Not the graded frame: the frame is
  photographed light.
- Photographed product in stills: the graded frame, matched to the
  reference swatch. Not the hex: the product is not a flat colour.
- Web hero beside a film: export tagged BT.709, check in two
  browsers. Not a file you have not opened in a browser.
- A seasonal accent: a named variant of the look, base unchanged.
  Not an edit to the base.
- Work inside Figma, Canva or Adobe tools: send the designer a spec
  and judge the exports. Not a file you cannot see.

Traps: a hex that was sampled from a compressed grab; stills exported
untagged; a thumbnail graded apart from the film.

Reopen if: the brand palette changes.
