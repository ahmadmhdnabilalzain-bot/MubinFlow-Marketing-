# Order file, job C-0001-J001 (website for MubinFlow), version 8

Client zero: MubinFlow (mubinflow.ae), by QuotesDone Technologies,
Dubai. The client is ourselves. Every agent reads this file first and
cites it in its work (LEDGER 4kh). The step record names the version.

## Rules for every agent (CLAUDE.md, LEDGER)

- UAE only (4fq): no other country's law, calendar, regulator, market
  or dialect. Arabic is Modern Standard Arabic (4ke).
- Site copy says "smart", never "AI" (4kl). No compliance,
  certification or regulator claims. No invented figures, clients,
  reviews or prices. British spelling.
- A fact not in the repo is not invented: write "not known", with who
  is asked. The lead takes open questions to the owner.
- Lines of 80 characters or fewer in anything you write to the repo.
- Product screens carry example data (a made-up bakery). Never present
  them as a real client's results.

## Sections

1. client-brief: SIGNED (account-manager), version 2:
   `lab/client-zero/work/client-brief/signed.json` and its open
   questions in `open-questions.md` in the same folder.
2. business-read and assessments: assessment-website v2 SIGNED
   (operations-manager): `lab/client-zero/work/assessment-website/
   signed.json`. Captures of the live site: not filed (scratch).
3. research-dossier v2 SIGNED (account-manager):
   `lab/client-zero/work/research-dossier/signed.json` and
   `sources.md` (every external fact has URL and date).
4. competitor-watch: inside the research dossier.
5. site-captures: the product's own screens, desktop and phone, in
   `lab/client-zero/tree/clients/C-0001/jobs/C-0001-J001-website/
   media/product-screens/` and the reading of them in
   `lab/client-zero/work/product-screen-inventory.md` (`inventory.json` holds each screen's text;
   the PNG files are the pictures). Captured from `apps/web` with
   `lab/client-zero/capture-product.mjs` on 16 Dec 2026, signed in as
   the demo people. The dev badge is hidden. Placeholder pictures in
   the posts are the demo's colour blocks, not designs.
   The live public site is `site-v2/` (built) and its copy review is
   `docs/reviews/site-v3-copy-review.md`. Read the built pages too.
6. signed-steps: client-brief v2, assessment-website v2,
   research-dossier v2, marketing-strategy v6 (signed by account-
   manager, approved internally by managing-director; the OWNER's
   client approval is awaited): `lab/client-zero/work/
   marketing-strategy/signed.json` and `plain-statements.md`;
   brand-guidelines v3 (arabic-editor agreed, account-manager
   signed): `lab/client-zero/work/brand-guidelines/signed.json`;
   creative-direction v2 (account-manager signed): `lab/client-zero/
   work/creative-direction/signed.json`, `screens-that-carry-the-
   page.md`, `understanding-check.md`;
   website-brief v3 (marketing-strategist agreed, operations-manager
   signed): `lab/client-zero/work/website-brief/signed.json`;
   website-concept v2: five concepts approved by the creative
   director, awaiting the owner's go (not signed).

## What we sell (the repo is the source)

`org/services.json`, `org/product.json`, the price list and plans in
the repo, `HANDOVER.md`, `LEDGER.md` (entries on the product, sectors,
Marketing and Insurance Brokers: 4kj, 4kl, 4kw and those they cite),
`docs/reviews/site-v3-copy-review.md` (the words already approved),
`docs/plan/phases.md`, `org/org.json`, `org/lifecycle/`.

## The market (UAE only)

Use `node tools/web.mjs read|map|crawl <url>` and
`node tools/render-text.mjs <url>` for pages that need a browser.
Competitors and alternatives a UAE owner would weigh: agencies,
freelancers, do-it-yourself tools, sector software.

## How to write a document

Open `skills/document-shapes/<artifact>.json` and follow it. Write the
document as JSON `{ "envelope": {...}, "body": {...} }` to
`lab/client-zero/work/<artifact>/v<N>.json`. Check it with
`node --import tsx lab/client-zero/validate.ts <file>` until it says
VALID. The envelope client is `mubinflow-9491a4`; dates are 2026-12-16
or later; status `in-review` until signed.
