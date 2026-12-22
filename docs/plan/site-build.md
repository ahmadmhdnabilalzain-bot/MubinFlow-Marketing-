# website-build: the whole site (W-SITE-BUILD design)

## The one rule
The builder places words; it never writes them. A seat returns a design
(JSON and CSS), never HTML. Code renders every page from the design and
the signed words, so Arabic is the same design with the Arabic copy.

## Reused as it is
Blocks and assembler (`web-assemble.mjs`), technical layer
(`site-layer*.mjs`), hardening (`site-harden.mjs`), form handler
(`site-form-bind.mjs`), and the gates: bans, owner terms, answer blocks,
site QA, SEO and GEO, lab.

## Stages
0. Inputs (code, no cost): pages and languages from the signed
   `website-brief`, words from `website-copy`, concept and files from the
   order. A missing page or unequal sections stops here.
1. System (1 seat call): density, motion, section rhythm and site CSS.
   Code owns colour tokens, grid, header, footer, language switch.
2. Page plan (1 call per page a seat designs): a layout per section.
3. Render (code): `en/` and `ar/`; the root sends to `/en/`. Screens are
   never mirrored.
4. Assemble each page, technical layer over all, harden once.
5. Gates on every page in both languages; repair.

## Repair and restart
- Every seat answer is cached in `site-work/` beside the order, so a
  rerun, crash or held review pays nothing twice.
- Only the unit with a fault is asked again, once.
- Copy faults stop the build before any seat is paid: the builder
  changes no word.

## Home page (staged sites)
Pure CSS in `tools/lib/site-build/`; no script but the Start count.
- First screen (`stage.css`): headline, both actions, one stack of real
  screens per product on a lit floor.
- Held scenes (`scenes.css`), one per product: the words in a band above,
  the screen under them at 72% of the stage. The opening's front screen
  leaves its place and grows into the first scene; the words ride the
  same travel above it, so they never cross. Each next screen comes in
  front, opaque; the one behind darkens and loses its reflection.
- Then the company block (answer paragraph, a line per product), the
  copy's other sections and a closing with both actions.
- Reduced motion, older browsers, narrow windows: a plain sequence.
- A product name breaks only after its dash (`names.mjs`).
- `--edge` (base.css) is the one left and right edge of every page.
- The footer links only `order.socialLinks`.

## Inner pages (composed in code, no design seat)
`pages/`, picked by `kind.mjs`.
- Product: its own opening, then one scene per section of the copy. With
  several screens the words span the width and the screens share it.
  Its questions follow, open on demand and marked up as FAQPage.
- Contact: every word from `contactForm`; without it the build refuses.
- About: the Vision is worded as an aim.
- Privacy, Terms: the filed text, with a contents list. A cut in
  `legalChanges` is applied only once the client has approved the copy.
- Server part and account setup: `site-form-server.md`.

## What website-copy must hold
In both languages: the same `## ` sections; a 40 to 60 word paragraph
under the first heading and each `## `; Arabic with its own `# ` line.

The concept's own words, each named when missing (`text-keys.mjs`):
`home.about`, `home.products[].line`, `home.closing.heading`, each product
page's `faq` (3 or 4), `languageSwitch`, `contactForm.product`.

## The paid step (one command)
`node --import tsx tools/site-build-run.mjs <order.json>` lists what
holds the run and spends nothing; `--go` builds through the flow's port.
- Inputs: order at `website-build`; website-brief, website-copy and
  arabic-brand-sheet approved by the client; picked concept; screens and
  wordmark filed; `SITE_APP_URL`, `SITE_FORM_INBOX`; Claude access.
  `origin` and `socialLinks` are noted if missing, not held.
- Holds: a missing input, the order's pay, read-back and question holds,
  and the review hold (4ua), under which no site can be filed.
- Calls on composed pages: system, home page, one design pass, plus one
  repair each.
- Cost: not measured. Earlier single-page drafts here logged USD 0.10 to
  0.95 a call, so about USD 0.5 to 4.
- Time: not measured; browser gates on 14 pages take most of it.
- One page fails: nothing is published. Run the same command again:
  passed answers replay free, only the refused unit is asked. A fault in
  a composed page is a copy or code fix.

## Open
- The `site-forms` Arabic lines have not passed the Arabic gate.

## Checks by eye (`lab/w-site-build/`)
`handover.mjs` (continuity), `windows.mjs` (frames), `edges.mjs`,
`clearance.mjs` (24 px between words and screens at every scroll step).
