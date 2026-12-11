# Verification note: web-developer pack

Branch `claude/kb-web-developer`. Built to
`docs/standards/knowledge-pack.md` and `docs/briefs/web-developer.md`.

## What was built

- `skills/web-developer/`: router, 15 playbooks, 14 frameworks, 2
  templates, 3 examples, 2 checklists, `uae.md`, `tools.md`, source
  list.
- `evals/web-developer/`: 10 scenarios and a rubric.
- Facts were checked on live pages on 2026-12-06 by six research
  helpers and recorded with the page address.

## Coverage map

| Brief topic | File |
|-------------|------|
| Choosing the build | frameworks/build-choice.md |
| Semantic HTML, responsive CSS | frameworks/html-css-foundations.md |
| Performance budget | frameworks/performance-budget.md |
| Images, video, fonts, Arabic fonts | frameworks/media-and-fonts.md |
| Accessibility AA | frameworks/accessibility-aa.md |
| Security basics | frameworks/security-basics.md |
| Consent, data layer | frameworks/consent-and-data-layer.md |
| Campaign parameters, event vs page | playbooks/tracking-implementation.md |
| Server-side, de-duplication | frameworks/server-side-and-dedup.md |
| Spam controls | frameworks/form-spam-controls.md |
| A/B hooks | frameworks/ab-test-hooks.md |
| Staging, deployment, rollback | frameworks/staging-and-rollback.md |
| Structured data, redirects | frameworks/structured-data-redirects.md |
| Payments, pay later, COD, shipping | frameworks/gulf-commerce.md |
| Vetting apps and plugins | playbooks/vet-app-or-plugin.md |
| Hand-over notes | playbooks/handover-notes.md |
| Job 1 landing page | playbooks/landing-page-build.md |
| Job 2 tracking | playbooks/tracking-implementation.md |
| Job 3 CRM and WhatsApp | playbooks/forms-crm-whatsapp.md |
| Job 4 QA | playbooks/pre-launch-qa.md |
| Automated UX checks (added by correction) | playbooks/automated-ux-checks.md |
| Job 5 WordPress | playbooks/wordpress-build-maintain.md |
| Job 6 Shopify | playbooks/shopify-store-setup.md |
| Job 7 WooCommerce | playbooks/woocommerce-setup.md |
| Job 8 seo-change-set | playbooks/technical-seo-changes.md |
| Job 9 Core Web Vitals | playbooks/core-web-vitals.md |
| Job 10 bilingual RTL | playbooks/bilingual-rtl-pages.md |
| Job 11 monitor, maintain | playbooks/monitor-and-maintain.md |
| Job 12 domains, DNS, hosting | playbooks/domains-dns-hosting.md |
| Live-site change limits | frameworks/auto-fix-limits.md |
| UAE angle | uae.md |
| Tools and programmatic access | tools.md |

Read each row as "topic: file".

## Checks

- `node tools/validate-pack.mjs skills/web-developer`: PASS.
- `node tools/check-lines.mjs`: PASS.
- Code samples: JavaScript blocks pass `node --check` on Node 22; the
  CSS sample and the JSON-LD block were run and parsed in the agent
  environment's Chromium and a JSON parser.

## Corrections applied

The 2026-12-06 corrections added the `Acting alone` section in
`SKILL.md` and the automated UX checks playbook.

## Alignment pass (2026-12-06)

Event names follow the measurement pack's event taxonomy. Release
wording follows `docs/standards/hand-offs.md`: sign-off by agents,
release by the client (release level, LEDGER 4a) or inside a standing
release (maintenance mandate).
Templates carry the standard header and the Open items and Hand-off
sections. Reconciliation tolerance and spam-rate targets link to their
homes. The booking-page example uses the fixture figures.

## Final round (2026-12-06)

Templates are one fenced block each with the standard title line,
reviewers from the catalogue and a Hand-off row per consumer. The
two artifact examples follow their templates section for section. The
font budget has one figure, in the performance budget.

## Schema pass (2026-12-06)

Examples now give every field their templates name. Templates gained
fields for main assets, conversion event, split search basics, restore
point time, de-duplication result and the main cause of a speed gap.

## Source layout

`sources.md` holds all cited pages as `[S..]` tags.

## What remains

- Items marked `[unverified]` could not be confirmed on an opened
  page, for example VAT-inclusive price display rules, seller details on
  shops, address practice, Aramex, SMSA and Emirates Post integration,
  LinkedIn tag documents, XML-RPC guidance and some payment providers.
- The certificate lifetime schedule rests on one secondary source.
- UAE personal data law regulations and cookie provisions were not read.
- No independent review or fresh-agent evaluation has been run.

## Mastery build (2026-12-10)

Two units, built from pages read on 2026-12-10 (sources S154 to S182).

Unit 1: store platforms and builders.
- `playbooks/salla-and-zid.md`: Salla and Zid authorisation, limits,
  webhooks, storefront events, integration steps, one worked example.
- `playbooks/site-builders.md`: Webflow, Framer, Wix, Squarespace,
  Adobe Commerce and BigCommerce; code placement and API limits.
- `frameworks/build-choice.md`: a choice list for these platforms.

Unit 2: headless sites and the Google tag gateway.
- `frameworks/headless-and-spa.md`: rendering choices and their effect
  on crawling, tags, consent and INP; hydration and pixels; edge
  caching; Arabic fonts and right-to-left in component libraries.
- `frameworks/server-side-and-dedup.md`: new section on the Google
  tag gateway.

Evals: scenarios 14 to 19 and their rubric entries, three per unit.

Still to measure:
- Webflow and Framer code-placement and plan rules were not readable
  on the check date; marked `[unverified]` or left out.
- Adobe Commerce hosting and BigCommerce plan quotas were not read in
  full.
- The recovery effect of the Google tag gateway for a UAE site: test
  14 days before and after in the first real job.
- INP before and after for a framework app: first real job.
- Salla token refresh and webhook retry behaviour on a live store.
- No independent review or fresh-agent evaluation has been run.

## Round 56 pass (2026-12-11)

Finished the rebuilt pack after the design-core rebuild.

- Pruned: the five-pass visual review and the mentorship list in
  `frameworks/brand-and-art-direction.md`, both covered by
  `checklists/design-review.md` (the idea first, never ship, bends, and
  feedback as where, what, why, fix). The icon brief and the page story
  stay. No whole file was removed: each older file holds procedure no
  judgement file carries (platforms, tags, hosting, forms, QA, CSS
  recipes, teardowns).
- Sources: every `[S..]` entry is cited by at least one remaining file;
  none were removed.
- Router in `SKILL.md`: the redesign diagnostic moved from the
  frameworks list to the playbooks list; every file is still linked.
- Matrix `docs/standards/skill-matrix-web.md`: version 3, a Taught in
  field on each of the 34 rows naming the pack files that teach it; the
  reference to a removed audit file dropped. No state changed, because
  teaching is never proof and no tool run changed.

## Checks (2026-12-11, checked by automated readers)

- `node tools/validate-pack.mjs skills/web-developer`: PASS.
- `node tools/check-lines.mjs`: PASS.
- `node --test tools/*.test.mjs`: see the branch report for counts.
- Checks are automated only: the validator, the line check and the
  tool tests. Arabic pages are checked by automated readers (OCR
  read-back, shaping check, three-reader panel).
