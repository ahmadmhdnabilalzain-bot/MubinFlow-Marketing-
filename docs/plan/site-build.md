# website-build: the whole site (W-SITE-BUILD design)

## The one rule
The builder places words; it never writes them. The seat returns a
design (JSON and CSS), never HTML. Code renders every page from the
design and the signed words. So the copy cannot be rewritten, and the
Arabic site is the same design filled with the Arabic copy.

## Reused as it is
- Blocks and assembler: `data-mf-block`, `web-assemble.mjs` (90 blocks,
  no-script fallback, hashed runtime, CSP).
- Technical layer: canonical, meta, JSON-LD, sitemap, robots, llms,
  404 (`site-layer*.mjs`); hardening: fonts, icons, pictures, headers
  (`site-harden.mjs`); form handler (`site-form-bind.mjs`).
- Gates: bans, owner terms, answer blocks, site QA, SEO and GEO, lab.
- Arabic UI lines: the gated client line store and repository Arabic.

## Gaps closed
- One page only; no page list; no language pair; no hreflang pair.
- QA opens only `index.html` at the root: it now takes any page.
- One runtime file name per folder: now one per page.

## Stages
0. Inputs (code, no cost). Page list and languages from the signed
   `website-brief`; words from `website-copy`; concept, design board,
   visuals, screens, wordmark from the order. A missing page, or
   English and Arabic with different section counts, stops here.
1. System (1 seat call, once per site): accent use, density, signature
   scene block, motion choices, section rhythm and site CSS, from the
   concept and design board. Code owns tokens (contrast-checked),
   grid, both scripts, header, footer, navigation, language switch.
2. Page plan (1 call per page, in parallel): for each copy section a
   layout from the library, a screen, a block, and page CSS.
3. Render (code): `index.html`, `<page>.html`, `ar.html`,
   `ar-<page>.html`. Logical properties mirror Arabic. Screens are
   never mirrored. Contact page: the brief's form, bound to the handler.
4. Assemble per page, technical layer over all pages (titles,
   descriptions, hreflang pairs, structured data), harden once.
5. Gates on every page in both languages; repair.

## Repair and restart
- Every seat answer is cached in `build/.work/` under the hash of what
  was asked. A rerun, a crash or a held review pays nothing twice.
- Faults are grouped by page (or system). Only those units are asked
  again, once, with all their faults. Good pages are not re-asked.
- Copy faults (answer block, banned words, claims) are not sent to the
  builder: it cannot change words. They stop the build and name
  `website-copy`.
- 4ua hold: all drafts are made and cached, then the step reports
  held. Nothing final is written; the hold is not touched.

## Motion and 3D
- Chosen by the system from an allow list, per concept.
- 3D: one WebGL scene block on the home hero only; product screens in
  a CSS 3D device frame that turns with scroll (no script, no bytes).
- Motion: CSS scroll-driven reveals, pinned and path blocks, a view
  transition on the language switch.
- Reduced motion: all of it off, final state shown. No script: every
  word and screen is in the HTML.
- Phone: text and screens paint first (HTML and CSS); the runtime is
  deferred; scenes start after paint and pause off screen.
- `website-motion` (a film) is not needed for a concept whose motion
  is blocks and CSS. A concept that names a film keeps the named gap;
  its maker joins by `deps['website-motion']`.

## Against generic results
- The concept's palette, hero treatment and motion line drive stage 1.
- Code checks: no layout twice in a row; no two pages with the same
  section sequence; card grids once per page at most; every concept
  screen shown; home carries the signature scene.
- A person's eye: the creative director's review (exists).

## Time and cost per site (5 pages, 2 languages)
- Calls: 6 units x five-step loop. Arabic costs no extra call.
- Estimate USD 2 to 6, 10 to 20 minutes (seats in parallel about
  5 minutes; Chromium gates about 1 minute a page). Target 30 minutes.
  These are estimates until the lead's paid run measures them.

## Files
`tools/lib/site-build/`: inputs, copy-parse, pages, ui-words, theme,
layouts, render, seats, work-cache, checks, assemble-site, seo-pages,
maker. `website-build-maker.mjs` hands the step to it.
