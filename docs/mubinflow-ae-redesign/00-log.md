# 00 Log: one line per step

Times are UTC on 14 December 2026, approximate.

- 18:04. step: Fetched branch, read CLAUDE.md, LEDGER 4ib; pack file that told
  me: CLAUDE.md "Worker"; judgement call: `npm ci` fails (no npm lockfile; repo
  uses pnpm); used `pnpm install --frozen-lockfile`
- 18:10. step: Read SKILL.md and the playbooks named in the brief; pack file
  that told me: skills/web-developer/SKILL.md; judgement call: eight-widths says
  pictures stay out of git; the brief says commit them under docs/: followed the
  brief, kept them small
- 18:25. step: Captured the live site, mapped it, read the platform brand files;
  pack file that told me: redesign-diagnostic, assess-client-site; judgement
  call: Logo and palette read from the platform repo and the live computed
  styles
- 18:35. step: Lead: concept change (4ie), logo and palette fixed (4if), source
  found; pack file that told me: none (lead's messages); judgement call:
  Switched from "build from scratch" to "import as-is, then upgrade in place"
- 18:50. step: Imported site/ as-is (first commit); pack file that told me:
  brief; judgement call: Left out the 17 MB of review PNGs from the import; kept
  the markdown
- 19:05. step: Measured the live site on a phone profile, eight widths x two
  languages; pack file that told me: core-web-vitals, eight-widths; judgement
  call: My own script: the pack's `site-judge` was not used (not wanted at this
  stage)
- 19:20. step: Wrote 01-diagnostic; pack file that told me: redesign-diagnostic,
  website-standard; judgement call: Scored the live site myself and said so: the
  standard wants another reviewer
- 19:35. step: Fixed site tests that assumed the platform repo layout
  (typecheck, folder name); pack file that told me: none; judgement call: Kept
  the tests, removed the coupling; `check:dead` still needs the platform repo's
  `packages/` for the sample generator
- 19:45. step: Wrote 02-intake for the new concept (4ie); pack file that told
  me: intake step of brief-to-build; judgement call: Marked every unknown with
  an assumption; refused "smartest agency in the UAE" as a claim and recorded it
  for the owner
- 20:00. step: Wrote 03-research; pack file that told me: studied-sites.md,
  brand-design-references.md; judgement call: Took Stripe (sector) and Linear
  (tone) principles only; read them live from the collection
- 20:10. step: Wrote 04-routes, chose B (Foundation stack); pack file that told
  me: brief-to-build "directions, then filter"; judgement call: Kept route A as
  the fallback if the cold review fails the diagram

- 21:10. imported site, then built the first hero (six blocks): 4ih/4ii/4ij: six
  products, descriptions in `src/data/sector-copy.ts`; hero-first, eight-widths:
  bilingual-rtl-pages; kept route b: No HR product; footer untouched
- 21:30. imported site, then built the first hero (six blocks): Fixed e2e:
  reverted two count edits I had made by mistake; removed opacity from the rise
  animation (contrast scan caught mid-fade text); hero-first, eight-widths:
  web-developer playbooks silent; kept route b: A test edit I made earlier was
  wrong, not the tests
- 21:45. imported site, then built the first hero (six blocks): 4ik copy
  applied; Arabic run through text-hygiene and dialect-markers (clean);
  hero-first, eight-widths: arabic-editor scripts; kept route b: Kept my h1,
  used copywriter lede and product lines
- 22:05. imported site, then built the first hero (six blocks): 4il: card
  hand-off, `product` field in contact function, worker and tests; hero-first,
  eight-widths: none covers it; kept route b: Edited the sender Worker's payload
  and e-mail text, the one place outside the visuals
- 22:25. imported site, then built the first hero (six blocks): Captured eight
  widths in EN and AR into `screens/hero/`, ran phone speed; hero-first,
  eight-widths: eight-widths; kept route b: Local numbers not like for like with
  the live ones
- 23:00. imported site, then built the first hero (six blocks): Cold review:
  FIX, 7 items; hero-first, eight-widths: none; kept route b: Reworked the hero
  around a promise and real product screens; live products lead, coming soon
  sits below; each live product has its own action; dropped the platform strip
- 23:20. imported site, then built the first hero (six blocks): Real screens:
  Insurance Broker from the platform demo screen, Marketing from this repo's app
  with a made-up demo client; hero-first, eight-widths: none covers sourcing
  screens; kept route b: No invented UI; cropped to avoid names and prices
- 23:40. imported site, then built the first hero (six blocks): Replaced the
  stack with a 3D scene and scroll camera (owner's 4in); hero-first,
  eight-widths: 3d-engine-choice, scene-fallbacks; kept route b: Plain three.js,
  no R3F; no smooth-scroll library; probe plus poster ladder
- 00:10. imported site, then built the first hero (six blocks): Stopped the
  scene work; mount point `#hero` left for the lab candidate; hero-first,
  eight-widths: none; kept route b: Scene committed as is, not deleted
- 00:20. imported site, then built the first hero (six blocks): Marketing
  accepted as an enquiry product; no VAT anywhere; SEO and GEO naming;
  hero-first, eight-widths: none; kept route b: Reworded the old tax copy to
  corporate tax only
- 00:30. imported site, then built the first hero (six blocks): Rewrote 02, 04
  and 05 for the final concept; hero-first, eight-widths: none
- 4ir, 4is. imported site, then built the first hero (six blocks): Eight
  products (Marketing, Insurance Brokers live; six coming soon). Coming-soon
  cards: name and mark only, no link. Live lines from the platform capabilities
  doc, no superlatives. Judgement call: no prices or VAT on the Marketing card
  (4io), although the 4is message listed them
- 4is next. imported site, then built the first hero (six blocks): Brand page
  below the cards rebuilt: two product stories (three real screens each, steps
  switch with a radio group, no script), why one family (company plate with the
  licence line), how to begin, short FAQ, contact. Old HR sections, their copy,
  styles and tests deleted. Nav matches. Names and lines in `src/lib/sectors.ts`
  only. Overflow 0 at 8 widths x 2 languages; full-page stills in
  `screens/page/`
