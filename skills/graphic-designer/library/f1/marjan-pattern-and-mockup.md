# Worked example: pattern, mockup and illustration for a date boutique

Verified: 2026-12-14 (the tile run is from [S5126]; Inkscape current
stable 1.4.4 [S18701]; line widths 0.25 and 0.4 pt are [judgment],
the foil supplier's minimum wins).

Client: Marjan Dates Boutique (fictional, invented for this example),
Sharjah. Job: a gift box with a pattern and an illustrated card, shown
to the owner as a mockup before print. Playbook: [image
craft](image-craft.md).

## Brief in one line

A premium Ramadan and gifting box of Khalas dates. The brand wants
heritage without a stock lantern and wants to see the box before the
printer cuts it.

## Choices and why not the others

Pattern ([pattern](geometric-pattern.md)):
- Chosen: a constructed eight-point star on a square repeat unit,
  fine line, one gold foil border along the lid edge, quiet inner
  surface.
- Not a full-bleed lantern repeat: it is the first thing every
  gifting competitor shows, and it competes with the product.
- Not a pattern of Quran verses: religious text is kept off repeating
  surfaces that are cut and folded.
- Construction: the 8-fold star is two squares, one turned 45
  degrees, on a square grid; a short Node script wrote the star as
  16 alternating points and tiled it 3 by 3 in SVG, and Inkscape
  rendered it to PNG, as a proof of the repeat unit [S5126].
- Line width: not under 0.25 pt at print size; foil needs a wider
  0.3 mm [judgment].

Illustration ([illustration](illustration.md)):
- Chosen: line art with one gold accent for the card, a palm and a
  coffee pot, one stroke weight.
- Not isometric 3D: it reads as technology, not as a gift.
- Made by an allowed picture model (code draws no picture, 5bd); a
  client's own artist may supply layered vector and a licence instead.

Mockup ([mockups](mockups.md)):
- Chosen: a flat dieline view first (box opened flat, labelled for foil
  and emboss), then a photographic mockup on a straight-on photo of a
  box with the same dimensions.
- Not a 3D render yet: the owner has not agreed the direction.
- Finish: foil shown as a gold gradient note labelled indicative.
- The mockup file name carries `-mockup` and is kept out of the
  printer's folder.

## Checks

- Colour: artwork in the printer's CMYK profile for the lid; foil
  as a named spot colour layer.
- Seams: the 3 by 3 tile shows no join at 25%.
- Rights: pattern drawn in house; the source and licence recorded.
- Culture: the owner reads the final card text, in Arabic and English.

## Open items

- A physical sample before the full run, for foil, emboss and the box
  stock (`../../frameworks/packaging-and-finishing.md`).

## Choosing

- This example fits: a heritage gifting pack with a constructed
  pattern and a mockup to show the owner. It does not fit a job where
  the printer's dieline is not yet known; get that first.
- A pattern from the client's own heritage: construct it. Not a stock
  lantern or a copied motif.
- A mockup for print approval: label it as not a proof.
- A different category: reuse the method, not the star.

## Traps

- Foil lines thinner than the supplier's minimum fill in; ask for it.
- A Node-made tile proves the repeat only, not the print result.

- Pattern repeat that shows seams at print size.
- A mockup with a finish the printer cannot make.
