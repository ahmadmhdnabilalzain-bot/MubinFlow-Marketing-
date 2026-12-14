# Worked example: Rimal Roastery launch film from phone and render

Verified: 2026-12-14

Fictional client: Rimal Roastery (`docs/standards/fixture-clients.md`).
All figures below marked "worked example" are invented for teaching;
those marked "ran here" were run on test files in this session.

## Brief

A 30-second launch film for a new gold-wrapped single-origin bag. The
footage: eleven clips from a creator's phone in Apple Log (hand-held,
day), four clips from a hired cinema camera in Log C (studio product),
and one Blender render of the bag on a table. Delivery: SDR 1080x1920
for Instagram and TikTok, SDR 16:9 for the site, and a label colour
check for the printer. No HDR route was verified for any destination.

## Step 1: probe and curves

Worked example: the probe table showed the phone clips tagged with the
file's own colour values, the cinema clips untagged, the render sRGB.
`../../scripts/colour-check.mjs tags` flagged the cinema clips with four
missing tags. A grey card in clip 3 read code 398 on the Log C EI 800
curve against a table value of 400 (`camera-curves.md`): within the 20
code tolerance, so the curve and the EI were right. A grey card on a
phone clip read 495 against 500 for Apple Log: also right, though that
table row is [unverified], so the grey was written in the pass as the
reference.

## Step 2: choose the pipeline

Chosen: scene-referred route in ACES, ACES 2.0, ACEScg for the render,
ACEScct for grading, output to Rec. 709 SDR (`aces-transforms.md`).
- Not DaVinci YRGB display-referred: three source types would need
  three hand-made LUTs and no one checks them.
- Not Resolve colour management alone: the render and the ACES
  workflow of the Blender engine are easier to prove in ACES, which
  both engines read (`resolve-colour-management.md`).
- Not a phone-only Rec. 709 route: the cinema clips would clip.
Cost: ACES 2.0 renders a saturated gold slightly lower than ACES 1.3
(`aces-transforms.md`, "Ran here"); the brand gold was proved after.

## Step 3: brand colour and memory colours

Rimal's gold packaging reads in sand territory (hue about 40, saturation
60 to 70 per cent). Memory colours kept: skin per person, the coffee's
brown, the sky in two clips (hue 216, saturation 55 per cent, band 205
to 225) (`memory-colours.md`). Worked example: the sky clip in clip 7
read hue 198, outside the band; a gradient window moved it to 212.

## Step 4: look

Look words in the brief: "warm, premium, honest". Translated
(`looks-catalogue.md`): clean commercial with a +20 mired warm
mid-tone shift; no teal; no bleach bypass; grain 2 levels; no halation
on the gold bag (brand-logo whites and metallic highlights). Not teal
and orange: it pushes skin orange and turns the gold green. Not faded:
a product that sells freshness needs clean blacks.

## Step 5: text contrast

Ran here: `colour-check.mjs contrast "#ffffff" "212,175,55"` gave 2.1:1
(fail); `colour-check.mjs contrast "#000000" "212,175,55"` gave 9.99:1.
The title "Rimal Single Origin" is white on the gold bag at 2.1:1: it fails
the 4.5:1 bar [S7028]. Fix: dark brown text 40,25,15 on the gold, or a
50% black scrim behind the white. The Arabic title "رمال" (Rimal) uses
the same colour pair, at a large size, which passes the 3:1 large-text
bar only with the dark text (`delivery-limits.md`).

## Step 6: delivery and tags

SDR HD tag set on all three files; limited range; yuv420p; BRNG
checked; tag-check passed on all three (`container-tags.md`). The
printer got the brand's CMYK value from the brand guide, not a sample
from the video (`delivery-limits.md`, "Print").

## Choosing, recorded in the grade pass

- Pipeline chosen: ACES 2.0; rejected: display-referred (three LUTs
  to maintain), Resolve colour management alone (render workflow).
- Look chosen: clean commercial with warm mid-tones; rejected: teal
  and orange (skin and gold), faded (freshness).
- Needs the owner: nothing was bought. A Dolby Vision or Studio
  feature was not used.
