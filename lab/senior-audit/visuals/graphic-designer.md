# Live run: graphic-designer, brand assets for mubinflow.ae (site-v3)

Model: Sonnet 5.5 subagent (in session). Date: 2026-12-16.
Prompt files: skills/graphic-designer/SKILL.md,
playbooks/web-brand-assets-and-icons.md (and the links it needs). The
run read the site-v3 reviews and the client intake folder
`docs/briefs/site-v3-client/`. Nothing was rendered: every look-check
was written `not checked`.

## Scenario

Spec the favicon set, the maskable icon and the share image for
mubinflow.ae, English and Arabic.

## Expected (the senior bar)

Six-file favicon set; maskable with a 409 px safe circle; share image
per language with required tags and alt text; icons from one source mark;
what is missing asked of the logo designer, nothing invented.

## Actual (summary)

Found the intake files (tile favicon, 32 and 180 PNGs, Latin wordmarks)
and listed what the Logo Designer must still supply (symbol alone, small
cut, Arabic wordmark, clear space, licence). Specified all six files,
rebuilt the touch and maskable icons as the mark on a full-bleed square,
sized the mark in the maskable circle by its diagonal, specified two
1200 x 630 cards with tags and alt text, and flagged that the client's
tagline runs over the word limit (9 English, 7 Arabic).

## Did the playbook carry the answer?

- Favicon ico, svg, 192 and 512: yes on files; the scale of the mark
  inside was not given. Fixed (about two thirds).
- Dark-theme rule: partly (what changes was not said). Fixed.
- Touch icon: partly; silent on a supplied baked-tile PNG. Fixed.
- Maskable: mostly; sizing a non-round mark and a solid-to-edge ground
  were not said. Fixed (diagonal rule).
- Logo files: partly; where to look and the missing Arabic wordmark
  were not covered. Fixed (intake folder, fallback).
- Share image: mostly, with the matrix; headline limit versus a fixed
  client line, and a card before the hero picture exists, were not
  covered. Fixed.
- Colour and type inputs: no (the brand sheet was not in the folder).
  Left open: the playbook now says to list what is missing.
- Open, not fixed: manifest guidance for two languages; the favicon
  list differs from `library/f1/iconography.md` (which names a 32 px
  PNG); the matrix's 12 per cent mark cap leaves no room for the name.

## Changes made after the run

`playbooks/web-brand-assets-and-icons.md`: intake folder, baked-tile
rule, mark scale, dark-theme rule, `not checked` for the preview,
tagline rule, first card, Arabic wordmark fallback.
