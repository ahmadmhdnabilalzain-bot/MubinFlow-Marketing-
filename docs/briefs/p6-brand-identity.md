# Phase 6: brand identity as files a printer can use

ROLE: WORKER

Branch `claude/p6-brand-kit`. Time limit 180 minutes.
`docs/briefs/p-common.md` binds you (how you work, checks, rules,
report). Report to the lead (the session named in your kickoff
message).

Read first: `docs/briefs/p-common.md` and what it names;
`skills/graphic-designer/playbooks/logo-identity.md`,
`template-system.md`, `bilingual.md` and `export-handoff.md`;
`skills/creative-director/` (brand guidelines: template, example,
checklist); `skills/arabic-language-editor/` (the Arabic brand
sheet); `packages/media-gen/` (how a picture is asked for and
kept); `LEDGER.md` 4be, 4bh.

## Goal

A new package `packages/brand-kit` turns a signed identity
decision into the files a brand needs, built by code and checked
by code: a logo system as true vectors, a colour system, a type
system for Latin and Arabic, and a kit a client can hand to a
printer or a developer.

## Decisions already made

1. **A logo is geometry, never a traced picture.** The designer's
   decision is data: marks as paths (SVG path data or shapes on a
   grid), a wordmark as text set in a named font and then
   converted to outlines by the package (use a maintained library
   for reading fonts and making outlines; vet it and name it), and
   the lockups (mark alone, horizontal, stacked, Arabic, bilingual)
   as layouts with clear space and smallest size. A generated
   picture may inform the designer; it is never the delivered
   logo, and the package has no step that traces a bitmap.
2. **Outputs, each checked after it is written**: SVG (no text
   elements, no embedded bitmap, no external reference, viewBox
   set), PDF as vector for print, PNG at stated sizes with and
   without background, favicon and app icon sets, one-colour,
   reversed and black versions; a colour file (hex, RGB, and CMYK
   values marked as a starting point for a printer's proof, never
   as exact); a type file (families, weights, sizes and leading for
   Latin and Arabic, and each font's licence as its own page states
   it, read today); tokens as JSON and CSS variables.
3. **Checks as code, each with a test that bites**: contrast of
   every text and background pair against WCAG AA with the ratio
   stated; the mark legible at the smallest stated size (stroke and
   counter widths in pixels at that size); clear space kept in
   every lockup; Arabic set right to left with its letters joined
   (shaped before outlining) and never mirrored Latin; no colour
   outside the palette in any file.
4. **Fonts**: only fonts whose licence, read on the font's own
   page today, allows commercial use, outlining and delivery in a
   logo; the licence and the page are recorded with the kit. No
   font file is committed unless its licence allows redistribution
   and the licence text is committed beside it.
5. **The kit** is one folder with a manifest (every file, its
   size, its hash, the check it passed) and a one-page guide built
   from the data (lockups, clear space, sizes, colours, type,
   misuse examples drawn by code).
6. **The pack follows**: the graphic designer's logo playbook says
   how to write the identity decision as data and what the package
   refuses; an eval scenario fails a logo delivered as a bitmap or
   with live text.
7. **Proof**: a made-up bilingual brand's kit built in a test,
   every check passing; contact sheets of the lockups rendered and
   looked at by you, at full size and at the smallest size, in
   English, Arabic and both; say plainly what you saw. A second
   made-up brand that breaks contrast and clear space is refused
   with the reasons.

## Out of scope

The tool that lets an agent call the package (a later unit);
generation of pictures; `HANDOVER.md`, `LEDGER.md`.
