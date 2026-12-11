# Audit 49, group web: web, app, cro-specialist, seo-specialist

Date 2026-12-11. Base `claude/r48-base`. Matrices re-marked:
`docs/standards/skill-matrix-{web,app,cro-specialist,seo-specialist}.md`.
No model call, key or live account was used. Nothing here says a person
checked anything, and nothing claims compliance or mastery the proof
does not show. A state of `built` means the proof ran today and its
pass line was read from the output; the owner has not yet seen any of
them work (4en), so no agent counts as built.

## Counts

| Matrix | Before: built / partly / not | After: built / partly / not | Rows |
|---|---|---|---|
| web | 0 / 16 / 8 | 2 / 24 / 8 | 24 to 34 |
| app | 9 / 9 / 3 | 9 / 12 / 7 | 21 to 28 |
| cro-specialist | 1 / 8 / 1 | 1 / 12 / 4 | 10 to 17 |
| seo-specialist | 1 / 8 / 3 | 2 / 13 / 4 | 12 to 19 |
| Total | 11 / 41 / 15 | 14 / 61 / 23 | 67 to 98 |

Thirty-one rows were added (web 10, app 7, cro 7, seo 7); most of them
are real gaps, so "not built" grew from 15 to 23. Seven old rows moved
up because code now exists: W02, W24, A16, S05, S07 and C06 to partly
built, and W09 to built. One moved down: C09, a pack with no tool or
record behind it, which the matrix rule never allowed as partly built.

## What was run (2026-12-11, after `pnpm install --frozen-lockfile`)

All pass unless said. site-audit 23, site-judge 13, site-look 91,
scroll-kit 42, scene-kit 102 (6 skipped), site-runtime 194 (browser
tests among them), site-deploy 62, proof-clinic 40, proof-cafe 104,
proof-law 63, proof-gpu 25, proof-scroll 9, connect-google 92 (3
skipped), contract 3,243, engine test maths, answer recorder, Arabic
text, forecast and economics 74, signup 21, host-pg 78 (43 skipped),
apps/web 132 across 24 files with its browser journeys.

One failure, not in my files: `packages/host-prod/tests/picture.test.ts`
reads a stand-in file (`standin/scene.webm`) that `npm run assets`
makes; it is absent in a fresh checkout. host-prod: 75 pass, 1 fails.

Also run: the five proof sites (cafe, law, clinic, gpu, scroll) were
built and judged with site-judge, and the app's production build was
started on a made-up client and its `/sign-in` and `/sign-up` pages
judged at desktop and 390 px, English and Arabic, throttled phone
included. Frame rates are software GL and were five judges at once on
some runs: they are a comparison, never a pass line. A still page reads
0 fps, so that number means nothing there.

Rule used for state: a row whose proof ran and met its pass line is
`built`; a pack with no tool, record or test behind it is `not built`
(the old W18, S05, S07 and S10 already followed it). Frame rates and
any score that needs a reviewer model are never counted as passed.

## The ten gaps that most stop a real client

Ranked by how far each stops a paying client from getting a result.
Size: S under a day, M a few days, L over a week of one worker.

1. **No site ever goes live from our work, and no run goes from brief
   to site** (W19, W24). Staging, go-live and rollback are proven on
   fakes; three proof sites were built by workers, not by one agent
   run. Needs a live host account and a brief-to-site run through
   `packages/site-deploy` and the proof packages. L.
2. **A client cannot change, book or buy on a site we make** (W20,
   W21, W22, W23). No editing layer, no booking store or reminder, no
   catalogue or cart; the clinic form sends nothing. Files:
   `packages/site-deploy/src/form.ts`, `packages/pay-telr`,
   `packages/pay-stripe`, new editing and booking packages. L.
3. **Nothing is tested in Safari, Firefox or on a phone** (W32, A28).
   Only Chromium is installed. iPhone Safari is common in the UAE; a
   fault there is invisible to every check we have. `packages/site-judge`
   needs a second engine. M.
4. **The app's Arabic cannot be captured, and its look is below the
   standard** (A14, A18). The judge's `?lang=ar` does not switch the
   app (direction stayed left to right on both pages), so no Arabic
   screen has been seen. `apps/web/src/components/lang-switch.tsx`,
   `packages/site-judge/src/run.ts`. M for the switch, L for the
   design, which waits for the web developer (4em).
5. **No live data reaches any agent** (S02, S03, S06, S16, S17, C08,
   C11, A23). Search Console, GA4, PageSpeed, keyword, rank and
   backlink sources are stubs or unconnected; no key or account.
   `packages/connect-google` and new sources. M each, and the keys are
   the owner's (4bd).
6. **Accessibility is never scanned** (W04, A17). Contrast of pairs is
   tested; no axe run, no keyboard walk, no accessibility-tree read.
   `packages/site-judge` (axe-core is MPL-2.0, run only). S.
7. **The app tells no one anything, offers no help route and has no
   data export or deletion** (A22, A24, A27). The operator learns of a
   failed payment only by opening a page. `apps/web/src`, a notice
   package. M. No compliance claim is made.
8. **A CRO test cannot be served or trusted** (C15, C04). No split, no
   sample ratio check, no peeking guard in code, so a result could rest
   on a skewed split. `packages/engine/src/marketing/admath-test.ts`
   and a small split tool. S to M.
9. **SEO cannot see the faults that cost most in a move** (S10, S01,
   S07). No redirect mapper or tester for a 200-address move, no orphan
   page or soft 404 finding, and hreflang lacks a self-reference check.
   `packages/site-look/src/audit-crawl.ts`, `audit-hreflang.ts`. M.
10. **Speed and motion cannot be passed on a phone** (W05 to W08). The
    judge measures the right things but under software GL; the frame
    rate lines cannot be read, the byte budget is not an input, and
    PageSpeed has not run live. A GPU-backed or real-device run and a
    budget file for `packages/site-judge`. M.

## web (the web developer)

**Can do today, end to end.** From a brief it can produce a static,
bilingual, right-to-left-correct site with one primary action above
the fold, tokens, fluid type and a 12-column grid from two numbers,
a CSS-only pinned scroll story, a pointer-lit 3D hero with a 91 KB
model and a poster first, shaders with a phone tier and a still
fallback, and a WebGPU to WebGL2 to poster ladder that is chosen by
feature test and logged. It can then record the site with site-judge
(screenshots at 1440 and 390 px in both languages, LCP, CLS, INP,
bytes, a throttled phone, reduced motion and no-WebGL forms), read a
client's existing public site with site-audit, and stage, go live and
roll back on a fake host. Proven by the three proof sites and their
tests, which pass.

**Missing, ranked by how far it stops a real client.**

1. Live go-live and one agent run from brief to site (W19, W24).
   `packages/site-deploy`. L.
2. Client editing, booking, shop, and a form that delivers (W20 to
   W23). New packages. L each.
3. Safari, Firefox and phone checks (W32). `packages/site-judge`. M.
4. Accessibility scan (W04). `packages/site-judge`. S.
5. Design files and prototype for a designer (W18). A W3C tokens JSON
   export from `packages/brand-kit/src/data.ts` and an HTML
   prototype. M.
6. Computed-style checks: type steps, 4 and 8 spacing, tap targets, no
   physical left or right (W02, W03, W16, W17). Today these are tests
   on one proof site each, not a check that reads any site.
   `packages/site-judge`. M.
7. Image diff and a 768 px run (W11). S.
8. Shared token generator for type, space, radius, motion, and OKLCH
   with a colour-blind simulation (W10, W15). `packages/site-runtime/
   src/tokens.ts`, `colour-ramp.ts`. M.
9. Platform connectors for WordPress, Salla and Zid (W29); the brief
   names connect-wordpress but it is not on this branch. M each.
10. Security headers and cookie check (W27), responsive images and
    posters (W30), analytics and consent builder (W25), sitemap and
    wireframe check (W33). S to M each.

**Knowledge and the Arabic and Gulf parts.** The pack has playbooks for
Salla, Zid, Shopify, WooCommerce, WordPress, tracking, consent and
Gulf commerce. The Arabic machine checks (`packages/arabic-check`,
`packages/reader-panel`) exist and are tested but were not run on a
site here; the readers need the key (4eg), so the Arabic of a site
stays unread.

## app (the product the client meets)

**Can do today, end to end.** A made-up client signs up (with and
without a study fee), is sent a sign-in link, confirms a brief, sees a
plan with VAT as its own line, pays against the scripted gateway, sees
a forged call-back refused, reviews a piece (approve or send back with
a comment), reads figures and an invoice, and unsubscribes. The
operator sees every client, document versions, health, costs and
standing. Cross-client requests are refused. Proven by `apps/web`'s 132
tests (browser journeys included), which pass. The production build
starts, and its two public pages load in 60 to 108 ms with no layout
shift and no sideways scroll at 390 px.

**Missing, ranked.**

1. Arabic screens cannot be captured or read (A14, A13). The switch
   does not respond to the judge. `apps/web/src/components/
   lang-switch.tsx`. M.
2. Notices outside the page, a help route, data export and deletion
   (A22, A27, A24). `apps/web/src`. M each. No compliance claim.
3. Live payment and a live account link (A06, A03): scripted host
   only; no key. M.
4. The look (A18) and accessibility (A17): one accent and plain cards;
   no axe run. The design waits for the web developer (4em). L.
5. Signed-in pages are unmeasured for speed and phone (A15, A16): the
   judge has no sign-in step. `packages/site-judge`. S.
6. Load and restore (A25, A26): no run with fifty clients, no restore
   test, no uptime alarm. `packages/host-pg`, `host-prod`. M.
7. A daily results page fed by live sources (A23): tested on made-up
   data. M.
8. Safari and Firefox (A28). M.

**Gulf parts.** The invoice carries VAT as its own line (a field
list, not a claim of compliance). Message keys match in
both languages; no reader has read the Arabic lines.

## cro-specialist

**Can do today, end to end.** Size a test from visits and a rate and
say whether it can run (the maths is built and passes); refuse a split
the traffic cannot support; write an audit, an experiment plan and a
landing page spec as checked records; read a client's public page with
site-audit and site-judge at phone width; rebuild a form against a
tested example (the clinic form takes UAE mobiles as 05x, +9715x and
009715x, with Arabic errors).

**Missing, ranked.**

1. Serving a test and checking the split: no split tool, no sample
   ratio check, no peeking guard (C15, C04). S to M.
2. Live numbers: GA4 funnels, PageSpeed and recordings are stubs or
   absent (C11, C08, C09). Keys. M.
3. A seeded CRO fixture page and a second reader to score the audit
   and hypotheses (C01, C03, C05). A reader model needs the key. S.
4. A checker for another site's form and for offers and urgency claims
   (C06, C16). New, on top of `packages/site-look`. M.
5. UAE payment choices, WhatsApp and call routes, lead quality (C12 to
   C14): knowledge only or a connector with no page component. S to M.
6. Arabic landing page read by the machine panel (C07): the pieces
   exist and need the key. S.

## seo-specialist

**Can do today, end to end.** Crawl a public site politely (robots and
pacing obeyed) and report redirect chains, canonical faults, noindex,
sitemap and robots faults, broken links, heading and title length,
JSON-LD against Google's required properties, hreflang codes and return
links, and which search and AI crawlers may fetch what, each finding
with the address, element, number and an owner pack. Record whether a
brand is named in AI answers over runs, with failed calls recorded as
failed. Check records for audits, keyword maps, change sets and ranking
reports. Proven by site-audit (23), site-look (91), the answer
recorder and the contract tests, all passing on local fixtures.

**Missing, ranked.**

1. Live Search Console and keyword and rank sources (S02, S03, S17,
   S12): stubs only; no account. M.
2. A redirect mapper and tester for a site move (S10). M.
3. Orphan pages and soft 404s; self-reference and distinct Arabic
   titles in hreflang (S01, S07). M.
4. A change-set diff checker and heading-order rule (S04). S.
5. A link data source and a log reader (S16, S19). L and M.
6. A structured-data builder and a match-to-page check (S05). M.
7. Raw against rendered comparison (S14). S.
8. Tie-out of report figures to source rows (S08). S.

**Arabic and Gulf parts.** The pack holds Arabic and English search
craft, GCC multi-country SEO and local search; the checks of hreflang
and Arabic `lang` and `dir` are code. Arabic keyword variants and the
Arabic of titles are not read by any machine here (the readers need the
key).

## Not done, and why

No live model, key, account or network site was used, as briefed. The
`app-marketing` pack (mobile app promotion) has no matrix; the agent
named `app` is the product, so it was not audited here. `npm run gen`
and `node tools/check-lines.mjs` were run after the edits (see the
report).
