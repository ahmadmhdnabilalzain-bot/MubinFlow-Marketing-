# Brand-guideline conformance

Read before the "system" step of a design or film review. The bar
file ([the bar](the-bar-at-the-reviewers-desk.md)) asks whether the
leaders of the field would post the piece. This file asks a narrower
question first: does the piece do what the client's own brand
guidelines say? A piece can be on brand and below the leaders, or at
the level and off brand. You record both, separately.

## What a senior does, in order
1. **Get the guideline, not a memory of it.** The brand guidelines in
   the host's record, at their version. No guideline on file: write
   `brand not checked: no guidelines` and hold the item; never infer a
   rule from the client's last post.
2. **Check five things, each against a stated rule.** Logo, colour,
   type, tone, and the use of the system (layout, imagery, icons).
3. **Give evidence per row**: the export id, the place on the page, the
   value seen, the rule's page number. "On brand" with no rule is a
   rubber stamp.
4. **Rank the finding**: an off-brand logo, colour of the brand mark or
   wrong lettering of the name is `return`; a spacing note is a note.
5. **Route a conflict**: where the guideline contradicts a law or a
   platform rule (a logo too small to read, a legal line below the
   floor), you do not choose. Name both, hold, send to the creative
   director.

## The five checks
### Logo
- Version (full, mark only, Arabic lockup), clear space, minimum size,
  allowed backgrounds, no stretch, no recolour, no effect.
- Measure the logo's height in px on the export against the guideline's
  minimum; read clear space as a multiple of the stated unit.
- A generated logo is a fault: a model redraws marks wrongly. The logo
  is placed from the client's file (see
  [faults](fault-catalogue.md)).
- Arabic and English lockups: the right one for the language of the
  piece; the Arabic lockup is not a mirrored English one unless the
  guideline says so.

### Colour
- Brand palette by value (hex or the guideline's own spec). Sample the
  flat colour on the export and compare; a small shift from a
  re-encode is expected, a different hue is not. State the tolerance
  you used, tagged `[judgment]` (for example, visibly the same at
  phone size).
- Primary and secondary use, forbidden pairings, and the contrast rule
  (accessibility wins over a brand pairing:
  [accessibility rows](accessibility-rows.md)).
- Print versus screen: a Pantone spec does not apply to a feed export;
  note it, do not fail it.

### Type
- Typefaces and weights named in the guideline, by the file's licence
  line (a substituted font is a licence and brand fault).
- Arabic type: the Arabic face the guideline names; weight and size
  matched to the Latin ([words](words-on-screen-and-captions.md)).
- Sizes, case, tracking and line length where stated.

### Tone
- The guideline's voice rules (formal or warm, first or third person,
  words the brand never uses, how it addresses a woman-only audience).
- Compare the piece's words with those rules and with two approved
  examples. Cite the line and the rule.
- Arabic tone is the Arabic editor's judgement; you flag, they confirm.

### System and imagery
- Layout grid, image style (light, subject, crop), icon set, motion
  rules, end card and lockup order.
- A generated image against the style rule: the accept rows already
  carry it; do not re-judge, check the export matches the accepted
  attempt.

## Tools and how this agent gets the same result
- A brand portal or Figma library: the client's or designer's. The
  agent works from the guideline text and the exported file the host
  holds; it cannot open Figma. Ask the designer for the spec page.
- A colour picker: the host's measures or the frames viewer give a
  sampled value; without one, `not checked: colour sample`.
- A font check: the designer's package list; compare names to the
  guideline and the source log.

## Common failures and how to catch them
- Passing on memory of the brand: always cite the rule and page.
- Treating the last campaign as the guideline: it may be off brand.
- A "close enough" colour that the client's own team would see: sample
  it.
- Logo fixes at review: you never move or resize the logo; you say
  where and what ([independence](independence.md)).

## Worked example
Daleel Home Care, a 4:5 post. The guideline (page 6) sets the logo's
minimum width at 120 px on a feed export and the Arabic lockup for
Arabic copy. The export is 1080 px wide with the logo at 96 px, the
English lockup beside Arabic copy. Colour: the teal samples visibly
the same. Type: a fallback sans for Arabic headline where the
guideline names another face; the source log lacks the licence line.
Findings: logo too small (page 6, 96 px against 120 px); wrong lockup;
Arabic face wrong. Verdict `return`, owner graphic designer; the
Arabic editor confirms the face. Tone passes against two approved
lines.

## Choosing

- Guideline on file at a version: check the five things against its
  pages; none on file: `brand not checked: no guidelines`, hold.
- Colour: sample the flat colour; tolerance stated and tagged
  `[judgment]`; a different hue returns, a re-encode shift does not.
  Contrast outranks a brand pairing: text needs 4.5 to 1, large text
  3 to 1, logotypes none [S15610].
- Print spec on a feed export: note it, do not fail it.
- Guideline versus a law or platform rule: name both, hold, send to
  the creative director; never choose.
- Logo too small or wrong lockup: `return`; a spacing note is a note.
