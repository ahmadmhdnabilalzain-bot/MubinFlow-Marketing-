# Adobe, Affinity and generation tools: what to ask of each

Verified: 2026-12-14 (Affinity press coverage and the FLUX licence
read; Adobe help pages returned an access error to the fetch tool, so
Adobe lines come from a search summary and working practice;
Midjourney's terms page was not readable).

Use when: the client or the owner holds a licence for a tool and you
must set it up to the pack's standard, or must say which tool does a
job. Not for: the free suite (see [Inkscape](../f1/tools-inkscape.md),
[Krita and GIMP](../f1/tools-krita-gimp.md), [Scribus](
../f1/tools-scribus.md), [Figma](../f1/tools-figma-depth.md),
[Canva](../f1/tools-canva-depth.md)). Paid tools are marked needs the
owner; nothing here was run, because nothing is bought.

Map: each tool has a section; the choice is at the end.

## Photoshop (needs the owner)

- Colour settings first: working RGB sRGB for screen work, CMYK set to
  the printer's profile; ask the printer which one [judgment]. Warn on
  profile mismatch when opening files.
- Work non-destructively: Smart Objects, adjustment layers, masks,
  layer comps for variants. Flatten only the delivery copy.
- Export: PNG for flat graphics, JPEG for photos, WebP or AVIF when the
  site supports it; keep the layered master (see [formats](
  ../../frameworks/formats.md)).
- Trap: converting RGB to CMYK last with no soft proof; vivid blues and
  greens move. Soft proof in the printer's profile first.

## Illustrator (needs the owner)

- Artboards per size, one file per campaign; Export for Screens for
  the sizes and scales in a batch [judgment].
- Keep live type in the master; send outlined type only in a copy for
  a vendor who lacks the font, and keep the font licence note.
- Overprint preview and a separation check before spot colours go to
  press (see [print](../../frameworks/print.md)).
- Trap: strokes scaled with the object; set "scale strokes" on or off
  on purpose, and expand strokes before a vinyl cutter.

## InDesign (needs the owner)

- Arabic: Adobe's help lists support for Arabic, Hebrew and mixed
  Latin text and a World-Ready Paragraph Composer chosen in the
  Paragraph panel [S10605]. Whether the Middle Eastern install is
  needed varies by version and by answer; the pack's rule is to open
  a test paragraph with kashida, digits and mixed Latin, and look
  [unverified].
- Master pages, paragraph and character styles, and object styles carry
  the template; export IDML for an older version or a partner.
- Preflight panel profile set to the printer's rules before export;
  package fonts and links; export PDF/X per the printer.
- Trap: a style overridden by hand a hundred times. Clear overrides
  before hand-off.

## Affinity by Canva (free)

- Since 30 October 2025 Affinity ships as one free app for Mac and
  Windows (an iPad version followed) with Vector, Pixel and Layout
  modes, in place of Designer, Photo and Publisher; a free Canva
  account is required, and AI tools need a paid Canva plan
  [S10606].
- Use as the paid-tool alternative for a client with no Adobe licence.
  Arabic shaping, kashida and preflight were not tested here;
  run the test paragraph first [unverified].
- Misfit: a printer who demands InDesign or Illustrator native files.

## Generation tools

- Midjourney: paid subscription, needs the owner; no first-party API
  was confirmed for this pack (see [tools](../../tools.md)); its terms
  were not read today, so read the current terms for commercial use
  before client work [unverified].
- FLUX.1 [dev]: weights under a non-commercial licence; revenue use,
  use that touches end users, and training other commercial models are
  outside it, and a commercial licence is requested from the vendor
  [S10607]. Outputs are not claimed by the vendor, and may be used
  commercially except as the licence prohibits [S10607]. Read the
  tier that applies before use (see [licensing](
  ../../frameworks/licensing.md)).

## Choosing

- Adobe trio: an agency or printer that exchanges native files.
  Misfit: a one-person client with a small budget.
- Affinity: a client who needs one app and has no Adobe plan.
  Misfit: a file chain that needs IDML or AI files.
- Free suite: small budgets, strict openness rules. Misfit: complex
  Arabic book layout unless tested.
- Midjourney or a hosted generator: moods and concepts. Misfit:
  anything needing a licensed model with clear commercial terms.
- Open weights run locally: control and repeatability. Misfit: the
  non-commercial tier on a paid job.

## Quality gate

Licence holder named; the Arabic test paragraph shown; colour
settings recorded; vendor terms filed; no paid tool assumed.
