# Example: Marsa Charters, sky and marina extension

Verified: 2026-12-14

Marsa Charters is a fictional yacht and dhow hire company in Sharjah.
No real client, figure or place is meant.

## Brief

A 25 fps promo plate of a dhow leaving a marina at 17:40 on a hazy
afternoon, shot handheld on a phone. The sky is white and flat. The
client asks for a "blue sky" and a longer line of moored boats on the
right. Delivery: 9:16 and 16:9, social.

## Reading the brief

- A real marina. The extra boats must not suggest a bigger fleet or a
  fuller marina than the company has (`frameworks/product-truth-and-
  honest-edits.md`): the added boats are background only and the
  client's own two boats are not duplicated.
- The sky: a deep blue horizon on a dusty late afternoon is wrong for
  the place and the hour [S7226 for the dust; the look is judgment].
  Offer a pale blue with a warm low horizon and a few high clouds.
- A phone plate: rolling shutter at a hand pan.

## Route chosen

1. Rolling shutter fix, then stabilise at 5%, then a 3D solve; the pan
   gives parallax, solve RMS 0.4 px (limit 0.5 at HD,
   `scripts/comp-check.mjs solve 0.4 1920`).
2. Sky: a CC0 sky from a free library [S7220], logged; keyed on luma
   and colour; match in Lab until the delta E to the plate's sky
   region is under 10; a warm horizon band; haze lift on the far boats.
3. Extension: three cards for the added boats at 80, 120 and 200 m,
   textured from stills of boats in the same marina; defocus by the
   formula for 35 mm at f/2.8 (`camera-match.md`).
4. Grain and phone test.

## Alternatives rejected

- Not a full 3D marina: the camera pans about 12 degrees, cards hold
  and a build costs days.
- Not a deep-blue stock sky: it would match no light in the plate and
  tell the viewer the shot is false.
- Not a generated background: a warped boat name or flag could pass
  unseen, and it needs a label.
- Not a reshoot: the light of that hour is the brief; the owner may
  ask for a second shoot (a decision of the owner).

## Gate and hand-in

Worst frame: the cards hold at the last frame; the horizon matches the
plate's black; no loop in the added boats' sway (three layers offset by
different amounts). Labelled as digitally extended in the credits line
if the platform asks (`frameworks/content-credentials-handback.md`).
