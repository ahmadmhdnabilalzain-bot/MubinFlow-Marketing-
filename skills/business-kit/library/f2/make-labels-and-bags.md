# Playbook: make labels, stickers and shopping bags

Verified: 2026-12-14 (GTIN check rule read today).

## Trigger

A client wants product labels, stickers, seals, tags, shopping bags
or gift bags. A food or cosmetic label has legal text the client owns;
a bag may touch the single-use rules.

## Inputs

Product, container shape and material, surface (glass, PET, board,
tin, fabric), temperature and wet conditions, quantity, application
method (hand or machine), the client's legal text, the barcode data.

## Steps

1. Say what the label has to survive: fridge, freezer, oil, sunlight,
   rubbing, hands, a car. Done when the conditions are on the note.
2. Material: paper (cheap, absorbs oil and water), PP or PE film
   (waterproof, flexible on squeeze bottles), PET or vinyl (outdoor).
   Adhesive: permanent, removable, freezer grade. Done when material
   and adhesive are named per product; ask the converter for a sample on
   the real container. Heat in the UAE: a label on a bottle left in a
   car needs a hot-fill or high-temperature adhesive [judgment].
3. Die and size: the converter's die list first (standard circles,
   rectangles, rounded corners), a custom die costs extra. Wrap
   labels on a round bottle: width = circumference minus a 2 to 3 mm
   gap [judgment]. Done when the label shape is a standard die or the
   cost line exists. Bleed 1.5 to 2 mm on a roll label [judgment]; the
   converter's template governs.
4. Roll direction and unwind: the label's top faces the way the
   applying machine needs; ask for the unwind number on the converter's
   chart. Hand-applied labels: any.
5. Process: digital for under 1,000 or many versions, flexo for long
   runs [judgment], see [print processes](print-processes.md).
   Done when the process is chosen against the quantity points.
6. Barcode: the data is the client's GTIN; check the digits with the
   graphic-designer pack's `gtin-check` script before the barcode is
   drawn; print dark on light, with a quiet zone, at the converter's
   size and magnification [judgment]. Done when the check digit passes.
7. Food label: UAE labels are in Arabic only or Arabic and English
   [S5223] and an Arabic sticker can carry the translation [S5223];
   one UAE code of practice says validity dates are not written on the
   Arabic sticker but on the original label [S5222]. The agency states
   no rule: the client reads the current code from the authority and
   confirms the ingredient order, allergens, dates, net content and
   origin. Done when each legal field is marked "to confirm: client".
   Halal and municipality wording follow
   [halal claims](../../frameworks/halal-and-municipality-claims.md).
8. Bags: size is width x gusset x height; the printed face is the
   front, the side gusset gets a small mark or a line of text; handles
   twisted, flat, ribbon or die-cut. Stock: kraft 100 to 150 gsm, or
   coated paper with film lamination; film lamination blocks recycling
   (see [sustainable print](sustainable-print.md)).
9. Bag rules: single-use bags under 50 microns are banned from 1 January
   2024, any material, paper included, with paper and recycled materials
   named as exempt in a press report [S5209]; Abu Dhabi has its own
   policy [S5210]. The client confirms the current emirate rule before
   the spec; we state none. Done when "to confirm: emirate rule" is on
   the spec.
10. Artwork: wrap the logo round the fold and across the gusset so a
    fold line does not cut it; keep a 10 to 15 mm zone clear at the
    top for the handle and the fold [judgment]; use the converter's
    flat template. Done when the 3D mock shows the fold.
11. Proof: a white dummy bag or a printed label on the real container.

## Decision points

- Cosmetics, supplements, medical products: `compliance` and the
  client's regulator for the legal text; we lay it out only.
- A "natural", "organic" or "halal" word without a certificate: refused.
- A barcode that does not check: fix the data, not the picture.
- A client wants a plastic bag: send to the client's own check of the
  emirate's current rule; propose paper.

## Quality gate

Material and adhesive per container; standard die or cost line; check
digit passes; legal fields marked "to confirm"; no unproven claim; bag
rule line on the spec; fold across the logo checked; sample on the real
surface.

## Choosing

- 2,000 honey jar labels, glass, fridge: PP film or paper with a
  varnish, digital, permanent adhesive. Not uncoated paper: oil stain.
- 500,000 water labels: flexo, wrap-around. Not digital: click cost.
- 300 boutique bags, kraft, one-colour logo: screen or flexo with a
  twisted handle. Not film-laminated bags.
- 50 gift bags, matt black with foil: coated board, matt laminate,
  foil. Not kraft: foil lifts on rough fibre.

## Worked example (invented): Marsa Spices, Fujairah

Brief: 12 spice jar labels (Arabic and English) and 500 kraft bags.
Labels: PP film, digital, 12 versions at 500 each; Arabic ingredients
in 7 pt minimum; allergens bold; dates marked "to confirm: client".
Barcode check passed for all 12. Bags: kraft 120 gsm, twisted handle,
one-colour print, a gusset line of Arabic. Why not paper labels: oil
from the spice blends. Why not flexo: 500 per label.

## Effort

Four hours, plus the converter's die and sample time.

## Sourced figures and traps

- GTIN-13 check digit: weights alternate 3 and 1 with the last data
  digit at weight 3; the check digit is what makes the sum a multiple
  of ten [S17207]. A wrong digit means the whole code fails.
- Adhesive, wrap gap, roll bleed and process breakpoints above are
  [judgment]; the converter's sheet governs each.
