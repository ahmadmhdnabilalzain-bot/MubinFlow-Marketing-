# Example: Marsa Honey, pack proof and lettering (fictional)

Verified: 2026-12-14 (P3 rules in [wide gamut](wide-gamut.md); Delta E
against CIE [S18700]; ECI and Fogra in [print vendor and
proofs](print-vendor-and-proofs.md)). Marsa Honey is an invented Ras
Al Khaimah honey
brand. No real client.

## Brief

A new jar label, an Arabic logo word and a vivid green on the web
store. The label must match the web colour.

## What was done

1. Lettering: skeleton drawn for the Arabic word; pen angle fixed;
   spacing by area; tested at 12 mm tall on the jar, one colour and
   reversed; the Arabic gate (4me) passed the dot positions; vector master
   outlined.
2. Wide gamut: the brand green set as sRGB first; a P3 value of the
   same hue with more chroma for phones; the sRGB line placed before
   the P3 line; contrast of text on the green measured at 4.6:1 (WCAG 2.2 needs
   4.5:1 for body text [S8649]; the 4.6 is the example's figure).
3. Print: the vendor brief written (stock, size, finish, profile,
   proof, sign-off); the green given to the printer as CMYK, not P3.
4. Proof: a hard proof on the real label stock, which the client
   checked in daylight against a swatch; the Delta E tolerance agreed in
   writing (Delta E 2000 is the CIE formula [S18700]; the number is the
   vendor's to agree, not a rule); the client signed it with name and date.
5. Honest price: the web store shows the jar price with delivery before
   the last step; no pre-ticked gift wrap.

## Why the near options were not used

- Not a font for the word: the shapes carry the idea and the words are
  few.
- Not a P3 value on the label: press profiles differ.
- Not a soft proof alone: brand colour is critical.

## Gap

No press, proofer or P3 screen was available; the steps follow the
method and the numbers are the example's.

## Choosing

- This example fits: a pack label and a web colour that must match. It
  does not fit a job with no printer chosen; choose the printer first.
- Colour mismatch between pack and web: set sRGB first, then the
  printer's proof. Not the other order.
- Lettering for a pack: tested at the real height. Not only at logo
  size.
- A wide-gamut value: only after the sRGB fallback exists.

## Traps

- Treating one Delta E number as a standard: the tolerance is agreed
  per job. [judgment]
- Putting the P3 line before the sRGB line; older browsers then show
  no brand colour [S8634].
- A 12 mm test height is the example's; test at the real height. [judgment]

- An Arabic correction applied after outlining; fix before.
- Reading the web colour on one monitor.
