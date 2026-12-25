# Worked example: portrait retouch and app icons for Sahaab Skin Clinic

Verified: 2026-12-14 (Android layers and safe zone [S18704]; iOS icon
[S5117], page not re-read; GIMP tools [S5107]; 3% flow is
[judgment]).

Client: Sahaab Skin Clinic (fictional fixture client), Jumeirah.
Job: new booking page and a small booking app icon. Playbook:
[image craft](image-craft.md).

## Brief in one line

Show the clinic's three doctors honestly on the booking page, and give
the booking shortcut an icon that works on iPhone, Android and a
browser tab.

## Retouch decisions

Source: portraits taken in a clinic room under mixed lamps and daylight,
a warm cast on the left of the face. Dr Reem signs off every claim; the
photographs also count as claims about the doctors.
- Order: crop and straighten, white balance to a grey card frame,
  exposure, then spot repair, then a light dodge and burn, then grade.
- Chosen: spot repair of stray hairs and a shine on the forehead; a
  mild dodge and burn through curves layers at 3% flow; one grade for
  all three portraits.
- Not frequency separation with smoothing: the clinic sells skin care;
  a plastic doctor's face breaks trust before the page is read
  ([retouching](retouching.md), Choosing).
- Not removing scars or lines from patients' photographs: no
  before-and-after imagery and no outcome claim are allowed on this
  client (fixture constraints); a patient image is not used at all.
- Check: compare the three at thumbnail size side by side; one grade
  gives one look. Compare with the original at 100%.
- Tools: GIMP 2.10 heal tool and curves, free; the Photoshop route is
  needs the owner ([GIMP and Krita](tools-krita-gimp.md)).

## Icon decisions

- App icon master: 1024 x 1024 px square, layered, no baked rounded
  corners or shadows, so the system can mask it
  ([icons](iconography.md)).
- Android adaptive: two 432 px layers (108 dp at 4x), foreground art
  inside the centre 264 px (66 dp at 4x) [S18704]; the script printed
  that figure.
- Favicon: an SVG of the mark alone plus a 32 px PNG; at 16 px the
  mark loses its fine leaf lines, so the Brand Identity Designer supplies a
  simplified version.
- Not the full logo lock-up: it becomes a smear at 16 px and its
  Arabic line cannot be read.
- Style: outline, 1.25 px stroke on 24 px, same cap and corner as the
  clinic's service icons; the booking icon is a calendar with a small
  check.

## Spec check (ran 2026-12-13)

- `ios-icon 1024 1024 220000`: passes.
- `adaptive 432 432 90000`: passes; warning to keep art in the
  264 px centre.
- Page weight stays inside the fixture's page budget: portrait files
  exported at 1200 px wide, WebP, about 80 KB each.

## Open items

- Dr Reem approves the three portraits and the page text.
- Signed releases for the doctors (`../../frameworks/photo-release.md`).
- The regulator's approval line follows the fixture's rule for
  healthcare advertising.

## Choosing

- This example fits: honest portraits of professionals and an app icon
  set. It does not fit before-and-after treatment images, which need
  `compliance`.
- Retouch: correct cast and exposure. Not skin or features, since the
  photographs count as claims about the doctors.
- App icon: one master and per-platform exports. Not a single size.
- Doctor sign-off on every portrait claim.

## Traps

- Art past the 66 dp centre is clipped by some phone masks [S18704].
- Baking rounded corners into the iOS master [S5117].

- A warm cast fixed on one side only.
- An icon that fails on a dark home screen.
