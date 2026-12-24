# Canva depth: brand kits, templates, resizing and limits

Verified: 2026-12-13

When you need X, read from the line of Y:
- Brand kit and templates: "Brand kit" and "Templates".
- Using the connected Canva tools: "Connector".
- Output limits: "Limits".
- When Canva is the wrong tool: "Choosing".

## When to use

Use when a client team must edit the artwork themselves, when a
template set is for non-designers, or for fast social, slide and
print-on-demand pieces. Tool basics are in `tools.md`; template
governance is `playbooks/template-system.md`; brand rules are in
`tokens.md`.

## Brand kit

- Paid plans and fonts: needs the owner. No stock photograph; pictures
  are not generated here (only the three models through fal).
- A Brand Kit holds logos, colours, fonts and other assets in one
  place [S5125]. Multiple Brand Kits can be made by people with the
  admin or brand designer role on paid plans [S5125].
- Method: put in the logo versions (full colour, one colour, white),
  the palette in the order of use, the brand fonts (uploading fonts
  needs a paid plan and a font licence that allows it
  [unverified], `font-governance.md`), and approved photographs.
- Rule: a client template uses only brand-kit colours and fonts; a
  non-brand colour in a template is a defect.
- Trap: Arabic fonts. Check that the brand's Arabic font is in the
  kit, or that a suitable library font is chosen on purpose
  (`arabic-type.md`).

## Templates

- Build one template per piece type (post, story, cover, flyer,
  slide) with text frames sized for the longest real line, and
  with locked elements (logo, footer) for brand safety where the
  plan supports it [unverified].
- Name templates by use and language; keep an English and an Arabic
  version; mirror layouts, not just text.
- Resize: Canva can resize one design to other formats; check every
  resize by eye, because text wraps and elements shift
  (`../platform-specs/SKILL.md` for sizes).
- Templates in a shared folder and one owner per template
  (`design-system-governance.md`).

## Connector

The session lists a Canva connector with these abilities: create a
design, edit a design, import from a URL, resize, export, list brand
kits, search designs, remove a background, separate
image layers, comment and create a brand template. Pictures are
not generated there. Use it for
drafts and resizes; it acts in the owner's account, so create nothing
live or public without a release (`../compliance/SKILL.md`). Not run
for this file, to avoid creating items in a real account.

## Limits

- Output: PNG, JPG, PDF (standard or print, with crop marks and
  bleed on supported plans), SVG, MP4, GIF [unverified]; check the plan.
- Colour: exports are RGB; a PDF for print may offer CMYK on certain
  plans [unverified]; confirm with the printer and a proof.
- Layout: no true baseline grid or paragraph styles; long documents
  fight it (`long-documents.md`).
- Type: advanced OpenType features and Arabic shaping edge cases;
  test every Arabic line.
- Vector control: limited node editing; use Inkscape for shapes
  (`tools-inkscape.md`).
- Stock and AI content has its own licence; follow `licensing.md`.

## Choosing

- A client's own staff will post weekly: Canva, with locked templates
  and a brand kit. Not a master file only the designer can open.
- A brand identity, packaging or a logo: not Canva; use a vector
  tool and keep the master in SVG.
- A fast ad variant set: Canva or a script over a template
  (`variations.md`); check each variant.
- A print job with strict colour: not Canva; use a layout tool and a
  press PDF (`tools-scribus.md`, `prepare-print-files.md`).
- A presentation edited by a team: Canva or a slide tool with master
  slides (`slide-design.md`).
