# Parity audit: logo and identity, social campaigns, seo and geo

Audited 21 December 2026 by a worker (LEDGER 4vy). Sources: the rival
rows in `org/rival-gaps/{logo,social-campaigns,seo-geo}.json`, the study
data they cite (`org/brand-rivals.json`, `org/social-rivals.json`,
`org/seo-rivals.json`), the capability matrices (`org/brand-matrix.json`,
`org/seo-matrix.json`, `org/social-matrix.json`) and the code. Each
verdict was checked against the code and tests today; several matrix rows
and gap sentences are stale (for example the matrix says no code renders
a mock-up scene, and the logo rows say EPS and social covers are missing;
both exist). Nothing paid ran, no real order (4wg), no rival page was
fetched again: the study data was read as filed.

Verdict key: BUILT = file, order path and test found. BUILT-UNREACHED =
code exists, no order places it. MISSING = no code. BARRED = a rule forbids
it (id quoted). DEFERRED = 4wa, 4wb, 4wd, 4wf, 4wh.

## Counts

| Service | BUILT | UNREACHED | MISSING | BARRED | DEFERRED |
| --- | --- | --- | --- | --- | --- |
| logo and identity | 19 | 1 | 9 | 2 | 1 |
| social campaigns | 12 | 0 | 4 | 2 | 0 |
| seo and geo | 10 | 4 | 8 | 1 | 0 |

Units proposed: 10 (logo 5, campaigns 1, seo and geo 4), file sets
disjoint; three more seo checks are left as specs. None was built by
this worker: the audit used the time (see "Hand-off"). Owner decisions
are marked OWNER, not hidden in a unit.

## Table 1: logo and identity

Rivals: looka, brandmark, brandcrowd, blinq, hihello, skyne, marrow.red,
vowels.ae, aimstyle. Evidence of each id is in its block under the table.

| Id | Technique | Verdict | Unit |
| --- | --- | --- | --- |
| L01 | Vector files SVG, EPS, PDF | BUILT | none |
| L02 | PNG, JPG, WebP, transparent | BUILT | none |
| L03 | Colour, one-colour, reversed, black | BUILT | none |
| L04 | Several logo routes from a name | BUILT | none |
| L05 | Hand-crafted concepts, up to ten | BUILT | none |
| L06 | Self-serve live logo editor | DEFERRED | none (4wb) |
| L07 | Unlimited changes after purchase | BARRED | none (4qr) |
| L08 | Brand guide, English and Arabic | BUILT | none |
| L09 | Colour and type spec files | BUILT | none |
| L10 | Print business cards, front, back | BUILT | none |
| L11 | Letterhead, invoice, forms | BUILT | none |
| L12 | Company profile, presentation | BUILT | none |
| L13 | Social profile pictures | BUILT | none |
| L14 | Social covers sized per network | BUILT | none |
| L15 | Branded social post templates | BARRED | none (4tj) |
| L16 | Email signature | BUILT | none |
| L17 | Branded video-call background | BUILT | none |
| L18 | Mock-up scenes: card, bag, shirt | UNREACHED | parity-logo-mockups |
| L19 | Packaging and label design | OUT (4wy) | parity-logo-packaging |
| L20 | Positioning and name shortlist | OUT (4wy) | parity-logo-naming |
| L21 | Signage and vehicle artwork | MISSING | parity-logo-signage |
| L22 | Digital card page, QR, vCard, NFC | BUILT | none |
| L23 | Apple and Google Wallet pass | MISSING | parity-wallet-pass, OWNER |
| L24 | Scan a paper card into a contact | MISSING | none, OWNER |
| L25 | Card views, taps and leads | MISSING | none, OWNER |
| L26 | AI contact enrichment | MISSING | none, OWNER |
| L27 | Send card leads to the client CRM | BUILT | none |
| L28 | One brand to every person's card | BUILT | none |
| L29 | Arabic and English identity, joined | BUILT | none |
| L30 | CMYK, bleed, trim, spot colour | BUILT | none |
| L31 | Rebrand pack (old to new mapping) | OUT (4wy) | parity-logo-naming |
| L32 | Interior and spatial design | MISSING | none, scope |

Totals: 32 techniques (19 BUILT, 1 UNREACHED, 9 MISSING, 2 BARRED,
1 DEFERRED). Campaigns 18, seo and geo 23.

### Logo evidence

- L01 to L03: `packages/brand-kit/src/file-matrix.ts`, `eps.ts`,
  `raster.ts`, `jpg.ts`, `webp.ts`, `lockups.ts`. Test
  `packages/brand-kit/tests/files.test.ts` (EPS header, bounding box and
  20 EPS files in the manifest). Order: `kitFiles` in
  `packages/worker-service/src/logo-standin.ts` writes the kit.
- L04, L05: `skills/logo-designer`, `packages/vector-kit`; five routes
  from 21 kit-ready marks, one more set of five, one adjusted (`logo.looka.
  com.work` row, proof of the U6 runs).
- L06: LEDGER 4wb: "Self-serve logo generators (pick styles, see many
  logos, edit in a browser editor, unlimited changes) are not a service we
  sell." The rival rows `experience` are exceptions.
- L07: LEDGER 4qr: "two revision rounds and no more". Rivals' unlimited
  edits are a price offer; we stay at two rounds.
- L13, L14, L17: `packages/brand-kit/src/social.ts`, `covers.ts`
  (virtual background too), tests `covers.test.ts`, `cover-photo.test.ts`.
  Stale text: the logo rows still say covers and EPS are not in the zip.
- L15: LEDGER 4tj ("no ready made sites ... we tailor designs"); the
  validator names 4tj as the only template exception
  (`tools/lib/rival-gaps.mjs` `EXCEPTIONS_4TJ`). Posts are the social
  service's work (map T01 to T09, T10 to T20 built).
- L22, L27, L28: `packages/business-kit` (`card-page.ts`, `vcard.ts`,
  `qr.ts`, `signature.ts`), `packages/connect-crm/src/lead.ts`. Tests:
  `card-page`, `vcard`, `qr` in business-kit.
- L18: `packages/mockup-studio/src` holds card, bag, garment, box,
  laptop, phone and prop models and an image export
  (`marketingExportImage`), with tests. Nothing in the logo order, the kit
  or `tools/lib` calls it for a logo (grep of `logo-*.ts`, brand-kit and
  business-kit finds no `mockup`). Matrix text "no code renders a scene" is
  stale; the true gap is reach.
- L19: no code for labels, boxes or dielines (`packaging` row of the brand
  matrix: code 0). LEDGER 4so lists only domains, hosting, non-UAE markets
  and UGC as exceptions, so packaging is not excepted.
- L20, L31: `skills/marketing-strategist`, `skills/logo-designer` hold
  method; the order has no step that makes a written positioning page or a
  name shortlist, and no old-to-new rebrand map. Rival rows say "we do none
  of these in the logo order".
- L21: signage artwork is the print half of marrow.red "spatial design";
  `packages/brand-kit/src/print-vector.ts` can write the flats, nothing
  lays a sign or a vehicle.
- L23: `org/brand-matrix.json` `wallet-pass` gap: a pass must be signed with
  the client's Pass Type ID certificate and a Google Wallet issuer account;
  we hold neither and may not open accounts or spend. OWNER.
- L24, L25, L26: matrix gaps. Scan needs vision on a real person's card
  and a data basis; analytics needs a hosted counter and the pages carry no
  tracker by design; enrichment pays data providers and looks up named
  people. All three belong to the owner (spend, contact, data).
- L32: interiors and architecture are not marketing artwork; no rule bars
  it, so it is a scope decision for the owner, not a unit.

### Logo build units

Each unit adds one call line in `packages/brand-kit/src/kit-extra.ts`
(or the order file named); the lead adds the lines, so the file sets below
stay disjoint. About 2 to 3 hours each.

- **parity-logo-mockups** (L18). Creates `packages/brand-kit/src/
  mockups.ts` (a scene list per kit: card, bag, shirt, box, sign) and
  `packages/brand-kit/tests/mockups.test.ts`; reads
  `packages/mockup-studio` (no edit). Path: order, `kitFiles`, a folder
  `mockups/` in the zip, four PNG scenes. Test: the scene count is within
  the job's image cap, the logo appears in each scene, Arabic keeps right
  to left. Free proof: render the four scenes in local Chromium for a made-up
  brand and file them in `docs/verification/parity-logo-mockups.txt`.
- **parity-logo-packaging** (L19). Creates `packages/brand-kit/src/
  packaging.ts` (a product label and a carton sleeve as vector flats with
  bleed, cut and fold lines, from the kit's lockups and Arabic text) and
  `tests/packaging.test.ts`. Path: kit, folder `packaging/`, PDF and SVG.
  Test: the dieline dimensions match the stated carton, bleed 3 mm,
  preflight passes (`print-preflight.ts`). Free proof: two flats and the
  preflight report, filed.
- **parity-logo-naming** (L20, L31). Creates `packages/worker-service/src/
  logo-naming.ts` (one agent step: positioning page and a 10-name
  shortlist in English and Arabic, no domain checks or sales, 4rz) and
  `tests/logo-naming.test.ts`; changes `packages/worker-service/src/
  logo-order.ts` (one step line) and `logo-standin.ts` (zip folder
  `strategy/`). Rebrand: when the brief names an old mark, one page maps
  old to new. Test: the step is skipped without a brief line, the words
  pass the owner terms gate, both languages. Free proof: one order run on
  fakes through the step loop; file the two pages.
- **parity-logo-signage** (L21). Creates `packages/brand-kit/src/signage.ts`
  (fascia sign, a-frame, door vinyl and van side as scaled vector flats
  with real-size notes) and `tests/signage.test.ts`. Path: kit folder
  `signage/`. Test: each flat keeps the logo's clear space and the stated
  scale. Free proof: four flats and their preflight report.
- **parity-wallet-pass** (L23). Creates `packages/business-kit/src/
  wallet-pass.ts` (Apple `pass.json` and manifest, Google class and object
  JSON, signing through a port that stays empty here) and `tests/
  wallet-pass.test.ts`. Path: the digital card step writes unsigned
  bundles and says they need the client's certificate. Test: structural
  validity against the pass field rules, Arabic fields right to left.
  Free proof: bundles built with a self-made test key, structure checked,
  nothing sent to Apple or Google. OWNER first: does the client bring their
  own certificate or issuer account (spend, accounts).

## Table 2: social campaigns

Rivals: the 14 in `org/social-rivals.json`. The campaign service is the
ads management order (`packages/worker-service/src/ads-*.ts`).

| Id | Technique | Verdict | Unit |
| --- | --- | --- | --- |
| C01 | Paid social on the client's own accounts | BUILT | none (4uo) |
| C02 | Ad creative, static | BUILT | none |
| C03 | Ad creative, video | BUILT | none |
| C04 | Budget plan, approve before spend | BUILT | none |
| C05 | Predictive plan and bidding | MISSING | parity-ads-forecast |
| C06 | ROI and attribution report | BUILT | none |
| C07 | Community management, replies | BUILT | none |
| C08 | Social listening | BUILT | none |
| C09 | Crisis handling | BUILT | none |
| C10 | White-label approval dashboard | BUILT | none |
| C11 | Preflight before launch | BUILT | none |
| C12 | Social commerce, shop feed | BUILT | none |
| C13 | Live shopping event | MISSING | none, scope |
| C14 | Creators and influencer programmes | BARRED | none (4so, 5di) |
| C15 | Talent representation | BARRED | none (4so) |
| C16 | Earned media and PR | MISSING | none, OWNER |
| C17 | Follower growth add-on | MISSING | none, OWNER |
| C18 | Multi-platform scheduling | BUILT | none (4uo) |

### Campaign evidence

- C01: `ads-order.ts` ("links the client's own ad accounts ... builds every
  campaign PAUSED ... asks the client to approve the money"), `gu-ads-*`
  proofs; the rows `cap-paid-campaigns` stay building: live platform
  acceptance is untried (4uo).
- C02, C03: made by the content and film units; reach inside the ads order
  by `ads-preview.ts`.
- C04: `makePlan` in `ads-core.ts` plans the client's own budget.
- C05: no forecast, estimate or bid logic in any `ads-*.ts` (grep of
  `estimat|forecast|bid|predict` finds only a comment in `ads-roi.ts`).
  The pack `skills/uae-media-buying` has rates and worked examples.
- C06 to C12: rows closed with proof 20 December: `rv-ads-roi`,
  `gu-ads-replies`, `rv-ads-listen`, `rv-ads-crisis`, `rv-ads-dashboard`
  (not yet linked from the platform), `rv-ads-preflight`, `rv-ads-commerce`.
- C13: the shop feed is built; hosting a live shopping stream is not, and
  no rule says whether it is ours. Scope question for the lead.
- C14: LEDGER 4so: the only exceptions are "UGC, influencer and photo or
  video shoots until enough talent is registered (5di)". Rows
  `cap-creators-influencers` are exceptions.
- C15: matrix row `talent-representation`: "Represents people; outside what
  we sell"; falls under the same 4so influencer exception.
- C16: matrix row `earned-media-pr`: no public relations agent in the 31;
  contacts real press, so it is the owner's call.
- C17: row `99dollarsocial.cap-growth-addon`, open, owner:lawful-growth.
- C18: `schedule-order.ts`, `piece-post`; rows `cap-multi-platform-
  scheduling` building (4uo).

### Campaign build unit

- **parity-ads-forecast** (C05). Creates `packages/worker-service/src/
  ads-forecast.ts` (from the approved budget, the platform and the sector,
  a reach and cost range read from the pack's rates, every number labelled
  an estimate with its source; a pause rule if the first days run above
  range) and `tests/ads-forecast.test.ts`; changes `ads-core.ts` (the plan
  record gains `forecast`). Test: no number without a source line; a
  budget below the platform's minimum is refused; ranges never read as
  promises (the owner's no-claim rule). Free proof: the plan of a made-up
  cafe budget through the order on a recorded door, forecast table filed.

## Table 3: seo and geo

Rivals: seosherpa, ayrank, digitalgravity, seotechexperts, mutant.

| Id | Technique | Verdict | Unit |
| --- | --- | --- | --- |
| S01 | Technical audit, four sections | BUILT | none |
| S02 | Core Web Vitals reading | BUILT | none |
| S03 | Schema and entity fixes | BUILT | none |
| S04 | llms.txt for the client's site | UNREACHED | parity-geo-files |
| S05 | llms-full.txt | UNREACHED | parity-geo-files |
| S06 | AI-crawler access findings | BUILT | none |
| S07 | Local search, Maps, review link, QR | BUILT | none |
| S08 | Arabic SEO written natively | BUILT | none |
| S09 | Hreflang pairs | BUILT | none |
| S10 | Keyword themes, 10 or more keywords | MISSING | parity-seo-themes |
| S11 | Content plan and briefs | MISSING | parity-seo-themes |
| S12 | Placements, digital PR, links | MISSING | parity-seo-placements |
| S13 | AI-visibility audit sheet (40 x 5) | UNREACHED | parity-geo-files |
| S14 | Live asks of the answer engines | MISSING | none, OWNER |
| S15 | Citation readiness score | UNREACHED | parity-geo-files |
| S16 | Fixes applied, not only reported | BUILT | none |
| S17 | Monthly report | BUILT | none |
| S18 | Weekly update and daily dashboard | MISSING | parity-seo-weekly |
| S19 | Conversion (CRO) checks | MISSING | none, left |
| S20 | Search beyond Google (video, forums) | MISSING | none, left |
| S21 | Store and product SEO checks | MISSING | none, left |
| S22 | Case studies and proof | BUILT | none |
| S23 | Multi-country SEO | BARRED | none (4fq) |

### Search evidence

- S01 to S03, S06, S09: `packages/site-audit/src` (`sections.ts`,
  `hreflang-pairs.ts`, `perf.ts`), `packages/ai-visibility/src/readiness.ts`
  (`crawlerFindings`, `pageFindings`) called from `search-adapters.ts`;
  order `search-order.ts` steps audit-technical, onpage, local, geo;
  `search-set.ts` writes the ranked change set, English and Arabic.
- S07: the audit-local step (arabic-editor seat), `reviewLink` and `qr` in
  `search-client.ts`, `packages/connect-gbp`.
- S08: audit-local seat plus the Arabic gate (LEDGER 4me words group).
- S16: `search-fixes.ts` over `packages/connect-wordpress`; the order calls
  `fixApplies` and `fixRun` (`search-order.ts` lines 16, 119, 163); proof
  `docs/verification/rv-seo-fixes.txt` and `w-f5-search-run.txt`.
  Rollback and a decline path are shown there.
- S17: `search-report.ts` (monthly; five answer checks a month by default).
- S04, S05, S13, S15: `packages/ai-visibility/src/llms-txt.ts`
  (`buildLlmsTxt`), `llms-full.ts`, `audit-sheet.ts`, `readiness-score.ts`
  are built and exported. The search order's hand-over pack writes only
  `change-set.*.md`, `guide.*.md`, `change-set.json`, `README.md`
  (`search-set.ts` `packFiles`). No order places the files. (The website
  order's site layer does ship llms files for a site we build; that is the
  website service.)
- S10, S11: only packs (`skills/seo-specialist/playbooks/keyword-research.
  md`, `content-gap-brief.md`); no code, no order step, no file.
- S12: packs `link-building.md`, `third-party-citations.md`; placements
  reach real publishers, so any send is the owner's.
- S14: row `g-engines-live` (seo matrix): "Arabic never goes to Gemini
  (LEDGER 4mn); ChatGPT and Perplexity have no seat or key." OWNER.
- S18: only monthly exists. Rival: weekly updates and a daily dashboard
  (seosherpa).
- S19, S20, S21: packs only (`skills/cro-specialist`, `other-engines.md`,
  `store-seo.md`); no checks in `site-audit`. Left as specs below.
- S23: LEDGER 4fq, UAE only; seo matrix `g-multi-country` declined.
- Also declined in the matrix (scope, no rule id): app build, ERP and IT
  resourcing. Other service groups: web build, UX and landing, paid ads,
  social and branding. Not counted above.
- Open rows that are not techniques: `g-case-studies`, `g-reviews-awards`
  (need a live client), `g-own-site` (the brief bars changing our own site),
  `g-visual-*` (lead's pairing, 4ns).

### Search build units

- **parity-geo-files** (S04, S05, S13, S15). Changes
  `packages/worker-service/src/search-set.ts` (`packFiles` adds
  `geo/llms.txt`, `geo/llms-full.txt`, `geo/ai-audit-sheet.csv`,
  `geo/readiness-score.json`) and `search-adapters.ts`; creates
  `tests/search-pack-geo.test.ts`. Path: the geo step of the order feeds
  the pack. Test: files appear only when the audit read the pages; each
  page link in llms.txt was read; the sheet has 40 rows and 5 engine
  columns left blank, never made up; Arabic site gets an Arabic llms line.
  Free proof: a made-up bakery site through the order on fakes; file the
  four files.
- **parity-seo-themes** (S10, S11). Creates `packages/worker-service/src/
  search-themes.ts` (keyword themes of ten or more terms from the client's
  own pages, areas, sector pack and audit; content briefs per theme; no
  volume numbers, labelled "no volume data") and `tests/search-themes.
  test.ts`; adds one step `themes` after `audit-geo` in the order list.
  Test: at least ten terms a theme, English and Arabic terms side by side,
  none invented as a statistic. Free proof: themes and briefs for the same
  made-up bakery.
- **parity-seo-weekly** (S18). Creates `packages/worker-service/src/
  search-weekly.ts` (a one-page weekly update from recorded Search Console
  facts, null kept null) and `tests/search-weekly.test.ts`; reuses
  `search-report.ts` types (read only). Path: monthly orders get four
  weekly notes queued at the order's schedule. Test: a week with no data
  says so; no number without a source. Free proof: four weeks of fixture
  facts through the step.
- **parity-seo-placements** (S12). Creates `packages/worker-service/src/
  search-placements.ts` (a target list of roundups and directories read
  from public pages, a drafted pitch per target in English and Arabic,
  nothing sent) and `tests/search-placements.test.ts`. Path: a file in the
  pack. Test: every target has a read date and a URL; no pitch goes out
  without the client's yes (an unsent state). Free proof: the list and
  pitches for the same bakery, public pages read, no email sent.
- Left, spec only: S19 (CRO checks in `site-audit`: call to action above
  the fold, form length, trust marks; touches the audit's page checks),
  S20 (other-engine checks from `other-engines.md`), S21 (product schema
  and price checks for stores). Each is about 3 hours and touches
  `packages/site-audit/src/checks-page.ts`, so they run one after another,
  not in parallel.

## Owner decisions found (not for a worker)

1. L23 wallet passes: client certificate or issuer account, spend.
2. L24 to L26 scan, card analytics, enrichment: data basis, contact, spend.
3. C13 live shopping and C16 PR: in scope or not.
4. C17 follower growth: a lawful method.
5. S14 live asks: ChatGPT and Perplexity access, Arabic engine rule 4mn.
6. L32 interiors: out of the marketing module.

## Hand-off

The row additions for the units above are in the three rival-gap files
(aspect `capability`, status `open`, unit `parity-<name>`), with the
generated index. No unit was built: the audit of the four services, the
re-run of nine test files and the row work used the available time. The
lead should start with `parity-geo-files` (smallest, code already built)
and `parity-logo-mockups` (code already built, one reach step).
