# 00 Log: one line per step

Times are UTC on 14 December 2026, approximate.

| Time | Step | Pack file that told me | Judgement call |
|---|---|---|---|
| 18:04 | Fetched branch, read CLAUDE.md, LEDGER 4ib | CLAUDE.md "Worker" | `npm ci` fails (no npm lockfile; repo uses pnpm); used `pnpm install --frozen-lockfile` |
| 18:10 | Read SKILL.md and the playbooks named in the brief | skills/web-developer/SKILL.md | eight-widths says pictures stay out of git; the brief says commit them under docs/: followed the brief, kept them small |
| 18:25 | Captured the live site, mapped it, read the platform brand files | redesign-diagnostic, assess-client-site | Logo and palette read from the platform repo and the live computed styles |
| 18:35 | Lead: concept change (4ie), logo and palette fixed (4if), source found | none (lead's messages) | Switched from "build from scratch" to "import as-is, then upgrade in place" |
| 18:50 | Imported site/ as-is (first commit) | brief | Left out the 17 MB of review PNGs from the import; kept the markdown |
| 19:05 | Measured the live site on a phone profile, eight widths x two languages | core-web-vitals, eight-widths | My own script: the pack's `site-judge` was not used (not wanted at this stage) |
| 19:20 | Wrote 01-diagnostic | redesign-diagnostic, website-standard | Scored the live site myself and said so: the standard wants another reviewer |
| 19:35 | Fixed site tests that assumed the platform repo layout (typecheck, folder name) | none | Kept the tests, removed the coupling; `check:dead` still needs the platform repo's `packages/` for the sample generator |
| 19:45 | Wrote 02-intake for the new concept (4ie) | intake step of brief-to-build | Marked every unknown with an assumption; refused "smartest agency in the UAE" as a claim and recorded it for the owner |
| 20:00 | Wrote 03-research | studied-sites.md, brand-design-references.md | Took Stripe (sector) and Linear (tone) principles only; read them live from the collection |
| 20:10 | Wrote 04-routes, chose B (Foundation stack) | brief-to-build "directions, then filter" | Kept route A as the fallback if the cold review fails the diagram |

| 20:40 | Imported site, then built the first hero (six blocks) | hero-first, eight-widths | Kept route B |
| 21:10 | 4ih/4ii/4ij: six products, descriptions in `src/data/sector-copy.ts` | bilingual-rtl-pages | No HR product; footer untouched |
| 21:30 | Fixed e2e: reverted two count edits I had made by mistake; removed opacity from the rise animation (contrast scan caught mid-fade text) | web-developer playbooks silent | A test edit I made earlier was wrong, not the tests |
| 21:45 | 4ik copy applied; Arabic run through text-hygiene and dialect-markers (clean) | arabic-editor scripts | Kept my h1, used copywriter lede and product lines |
| 22:05 | 4il: card hand-off, `product` field in contact function, worker and tests | none covers it | Edited the sender Worker's payload and e-mail text, the one place outside the visuals |
| 22:25 | Captured eight widths in EN and AR into `screens/hero/`, ran phone speed | eight-widths | Local numbers not like for like with the live ones |
| 23:00 | Cold review: FIX, 7 items | none | Reworked the hero around a promise and real product screens; live products lead, coming soon sits below; each live product has its own action; dropped the platform strip |
| 23:20 | Real screens: Insurance Broker from the platform demo screen, Marketing from this repo's app with a made-up demo client | none covers sourcing screens | No invented UI; cropped to avoid names and prices |
| 23:40 | Replaced the stack with a 3D scene and scroll camera (owner's 4in) | 3d-engine-choice, scene-fallbacks | Plain three.js, no R3F; no smooth-scroll library; probe plus poster ladder |
| 00:10 | Stopped the scene work; mount point `#hero` left for the lab candidate | none | Scene committed as is, not deleted |
| 00:20 | Marketing accepted as an enquiry product; no VAT anywhere; SEO and GEO naming | none | Reworded the old tax copy to corporate tax only |
| 00:30 | Rewrote 02, 04 and 05 for the final concept | none | |
| 4ir, 4is | Eight products (Marketing, Insurance Brokers live; six coming soon). Coming-soon cards: name and mark only, no link. Live lines from the platform capabilities doc, no superlatives. Judgement call: no prices or VAT on the Marketing card (4io), although the 4is message listed them |
| 4is next | Brand page below the cards rebuilt: two product stories (three real screens each, steps switch with a radio group, no script), why one family (company plate with the licence line), how to begin, short FAQ, contact. Old HR sections, their copy, styles and tests deleted. Nav matches. Names and lines in `src/lib/sectors.ts` only. Overflow 0 at 8 widths x 2 languages; full-page stills in `screens/page/` |
