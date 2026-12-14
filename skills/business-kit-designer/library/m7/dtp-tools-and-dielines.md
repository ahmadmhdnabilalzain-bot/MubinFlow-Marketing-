# DTP tools without Adobe, and vendor dielines

Verified: 2026-12-14 (Scribus 1.6.1 installed and run here; Affinity
press coverage read; Adobe and Affinity not run).

Use when: a kit needs print-ready pages and the client has no
InDesign, or a vendor supplies a die line. Not for: the free suite in
detail (the graphic-designer pack holds a Scribus file); editable
sources (see [deliver editable sources](
../../playbooks/deliver-editable-sources.md)); imposition (see
[imposition](../f2/imposition.md)).

Map: Scribus from "Scribus"; the paid options from "Paid and free
alternatives"; dielines from "Dielines"; choice from "Choosing".

## Scribus

- Run here: Scribus 1.6.1 (a Linux package) under a virtual display
  with a short Python script made a 85 by 55 mm card with 3 mm bleed,
  and exported a PDF 1.4. `pdfinfo -box` showed a page of 257.95 by
  172.91 pt (91 by 61 mm, trim plus bleed) with the TrimBox 8.5 pt
  in from each edge, which is the 3 mm bleed; `pdffonts` showed the
  font embedded.
- Strengths: free; real CMYK and spot colours; bleed and marks;
  paragraph styles; scriptable.
- Weaker: Arabic shaping and bidirectional text depend on its engine
  and system libraries; the card test here had Latin text only, so
  Arabic was not tested [unverified]. Run the Arabic test paragraph
  from the Arabic-in-office file before promising Arabic layout.
- Opening InDesign files was not tested; exchange a PDF for review and
  keep the Scribus file as the source [unverified].
- Trap: a font substituted silently on open when a font is missing;
  check the warning list.

## Paid and free alternatives

- Affinity by Canva: from October 2025 one free app for Mac and
  Windows with Vector, Pixel and Layout modes, and a free Canva
  account is required; AI tools are paid [S10656]. It was not run
  here, and its Arabic and press-PDF behaviour is untested [unverified].
- InDesign: the standard for printers and agencies exchanging
  native files; paid, needs the owner.
- LibreOffice or Word: not a press tool; CMYK and bleed are weak. Use
  for the client's own editable letters only.

## Dielines

- A die line comes from the printer or converter; use theirs, never
  redraw. Put it on its own layer, set to a spot colour named as the
  vendor says, overprinting; remove it from the art PDF if the printer
  wants art and line apart [judgment].
- Check the die size against the stock; label and bag vendors supply
  templates with the glue flap and safe zone marked.
- Trap: scaling a template; keep 100 per cent and export at its
  own size.
- Needs the vendor: the template itself. Ask for it by item and size.

## Choosing

- Scribus: a small client, a menu or a flyer with Latin text, no
  Adobe plan. Misfit: a long Arabic book; use a tool tested with a
  full Arabic sample.
- Affinity: a designer comfortable with one app. Misfit: a vendor who
  demands native Adobe files.
- InDesign: an agency chain. Misfit: a single card for a client with
  no licence.
- Vendor's template as the base: a pack, a bag or a die-cut folder.
  Misfit: flat sheet work, where a plain trim is enough.

## Quality gate

PDF boxes checked; fonts embedded; dieline on its own layer at 100 per
cent; Arabic test passed or the tool not used for Arabic; no paid tool
assumed.
