# Verification note: app-marketing pack

Branch `claude/r58-app-marketing`. Shared pack, built 2026-12-10 to
`docs/standards/knowledge-pack.md` and `docs/briefs/new-packs.md`,
given its finishing pass in round 58 (2026-12-11).

## What the pack holds

- `skills/app-marketing/`: `SKILL.md` (router), 16 topic files,
  `sources.md` with 42 sources (P 39, S 2, X 1).
- `evals/app-marketing/questions.md`: 40 factual questions with
  answers and the file that holds each. `scenarios-4k.md` and
  `rubric-4k.md` hold the no-4K-unless-asked scenario.

## Coverage map (topic to file)

1. Store listings: `store-listing.md`
2. Keywords: `aso-keywords.md`
3. Custom product pages, tests, custom listings:
   `product-page-variants.md`
4. In-app events: `in-app-events.md`
5. Apple Ads: `apple-ads.md`
6. Google app campaigns: `google-app-campaigns.md`
7. Meta app promotion: `meta-app-promotion.md`
8. Attribution partners: `attribution-partners.md`
9. SKAdNetwork and AdAttributionKit: `skan-adattributionkit.md`
10. Deep links: `deep-links.md`
11. Push and in-app messages: `push-and-in-app-messages.md`
12. Retention and uninstalls: `retention-uninstalls.md`
13. Paywalls and upgrade screens: `paywalls-and-upgrade-screens.md`
14. Store review and privacy labels: `store-review-privacy.md`
15. UAE app-first sectors: `uae-app-sectors.md`
16. Launch plan and audit: `launch-and-audit-playbook.md`

## Round 58 finishing pass

- Router: all 16 topic files and `sources.md` are linked from
  `SKILL.md`; no dead link; no file removed.
- Sources: all 42 are cited by at least one file; none removed.
- Questions: 40 questions; `aso-keywords.md`,
  `uae-app-sectors.md` and `launch-and-audit-playbook.md` have no
  question yet (open, not a defect of the pack).
- Checked by automated readers: `node tools/validate-pack.mjs
  skills/app-marketing` passes all 13 checks.
- This note previously listed 15 topics, 40 sources and 37 questions;
  it now matches the pack.

## What remains

- Vendor help centres of attribution partners and Meta's business help
  pages could not be read; their claims are tagged or left out.
- Apple Ads availability in the UAE and Google Play promotional events
  were not confirmed on a page.
- Retention benchmarks, rate ranges and cost figures were not sourced;
  targets are set from a client's own data.
- Everything marked "to measure" in the first real job.
- The skill matrix `docs/standards/skill-matrix-app.md` measures the
  MubinFlow web app, not this pack, so it was not rewritten (reported
  to the lead).
- Lines where the pack says a person reads, releases or reviews
  something, left as written: `SKILL.md:40` and
  `launch-and-audit-playbook.md:40` ("a person's release"),
  `store-listing.md:78` (an Arabic editor reads the title),
  `uae-app-sectors.md:43` (a compliance owner reviews claims).
