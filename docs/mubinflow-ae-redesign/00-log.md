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
