# Playbook: set the brand's type and colour, with free tools

Verified: 2026-12-14

## Trigger

The mark is accepted and the client needs a type voice and a palette
that work together and can be built with tools anyone can install. The
output is the "type and colour" sheet and the files behind it.

## Inputs

The accepted mark, the brief, the touchpoints, the budget band, the
languages, the tools available.

## Steps

1. Decide the type job: lettering of the name, adapted licensed face, or custom
   display font; a name merely typed in a face fails ([custom
   typeface](custom-typeface.md)). Done when the choice states why and what it
   takes.
2. Pick or build the type in the tools named ([tools](tools-open-vector.md)).
   For a font: build, run `validate()`, correct, generate, read back.
3. Pair Arabic and Latin for weight and height
   ([pairing](../../frameworks/arabic-latin-pairing.md)). Done when a
   test line in the brand's real words is set in both.
4. Palette: a brand colour, a deep neutral, a light neutral and one accent
   (one mark or card face uses two of them). Run `mark-checks.mjs contrast`
   on each pair. Done when each
   text pair passes 4.5:1 and each graphic pair 3:1, or is marked
   "shape only".
5. Luminance step and one-colour version for any pair that carries
   meaning ([colour meaning](colour-meaning.md)).
6. Colour references for the materials
   ([colour and print](../../frameworks/colour-and-print.md)).
7. Licence lines: every face, with the licence's own name and date
   ([rights and fonts](../../frameworks/rights-and-fonts.md)).

## Quality gate

- The type job is chosen with its reason.
- Every font file passes `validate()` with 0x0, or the open flags are
  named.
- Every text pair has a ratio at or above 4.5:1 or is not used for text.
- Two-colour and greyscale marks shown.
- Arabic joins checked in a browser (or the sheet says "not checked").
- Licences named; no face traced or copied.

## Worked example (invented)

Marsa Physio, a physiotherapy clinic in Fujairah (invented). Type job:
the name is five Latin letters and four Arabic ones, so custom
lettering, not a font; the face for copy is a licensed open one
(under the SIL Open Font License [S8314]) chosen to match the lettering's
stroke. Palette, run here: deep teal `#0f5257` on warm white `#f4ecdc`
7.56:1; teal on pure white 8.88:1; copper `#c9803a` on the warm white
2.70:1 and teal on copper 2.80:1, so copper is shape only and carries
no text; the pale teal `#7ba7a8` on warm white 2.25:1 is dropped from
the text set. The mark holds in teal alone. Outcome: a palette of three
with copper as an accent shape, and a note that copper carries no
meaning by hue alone. Not run: Arabic joins in a browser.

## Choosing

- Lettering plus licensed face: fits most small and mid brands.
- Custom font: fits a brand with a long life and many touchpoints.
- Sector palette with a luminance step: fits a trade that expects its
  conventions; fails a challenger.
- Two-colour palette: fits signs and stamps; fails a brand with a
  product range that needs colour coding.
Why not the nearest alternative (4gx): choosing a palette from a
meanings chart gives a story and no test.
Guidance for marketers, not legal advice.

## Traps and what the sources add, read 14 Dec 2026

- Free font does not mean free for a logo: read the licence's own
  text; the SIL Open Font License allows use and modification with
  conditions on the name of a derivative [S8314].
- A palette passes contrast on screen and fails on cloth or glass; test
  the real surface (see signage and livery).
- Logos are exempt from the contrast ratio, but a logo that acts as a
  link needs a variant that meets it [S8201].
- A custom display font built in a free tool must be run through the
  tool's own validation before any export (FontForge `validate()`)
  [S8310].
- Arabic and Latin set at one point size: the Arabic looks small; pair
  by stem and body (see the matching framework).
