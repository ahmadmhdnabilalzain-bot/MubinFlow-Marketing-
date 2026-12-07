# Playbook: build a look

## Trigger

A film needs a look (tone and colour mood) tied to a brand, or a
client's existing look must be continued.

## Inputs

`brand-guidelines` (palette as numbers), `creative-brief`,
`video-brief`, the client's reference frames, the previous look
version.

## Steps

1. Choose the direction from looks-by-sector, then the brand. Done
   when the direction names white point, contrast, saturation and a
   tone push as numbers.
2. Pick three reference frames: a face, a product or a space, and a
   dark shot. Done when they are stored and named in the pass.
3. Correct them first (grade-a-film steps 4 to 5). A look built on
   uncorrected frames is wrong everywhere.
4. Build the look as a CDL; add one LUT only for what a CDL cannot do
   (cdl-and-lut-discipline). Done when it switches off cleanly.
5. Test on the three frames: skin on the line; product hue inside the
   allowed shift; brand colour within 10 degrees; peaks and floor
   inside limits.
6. Test against the re-encode (platform-re-encoding): is the look
   still visible at 3 per cent differences? If not, strengthen it.
7. Version it: `look-v1`, with the date and the reason.

## Decision points

- The brand's palette cannot be shown without moving skin: the
  palette goes to graphics and backgrounds, not to a skin-wide push.
- A trend look is requested: say what it does to skin and the
  product; offer a milder version; escalate to the Creative Director
  if it still moves them.
- Seasons: Ramadan evenings or National Day may move the accent; the
  base look stays and is versioned.
- Continuing a series: do not edit the look silently; new version.
  New footage from a changed model or camera will not meet an old
  LUT the same way. Grade the three stored reference frames and the
  new shots to the same readings, not the same numbers; keep the old
  LUT only if the references still read within the strict table,
  else make `look-v2` from the readings and say what moved.

## Quality gate

Look is numbers; skin and product guards pass; three reference frames
stored; version and reason recorded.

## Output

The `look` section of the `grade-pass`, with the CDL or LUT
references.

## Failure modes

- Look first, correction after.
- Palette-as-filter: every shot tinted in the brand colour.
- A look that needs a particular screen to be seen.

## Effort

45 minutes for a new look; 10 for a continued one.
