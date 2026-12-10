# Verification note: app-marketing pack

Branch `claude/kb-app-marketing`. Shared pack, built 2026-12-10 to
`docs/standards/knowledge-pack.md` and `docs/briefs/new-packs.md`.

## What was built

- `skills/app-marketing/`: `SKILL.md` (router), 15 topic files,
  `sources.md` with 40 sources.
- `evals/app-marketing/questions.md`: 37 factual questions with answers
  and the file that holds each.

## Coverage map (brief topic to file)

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
13. Store review and privacy labels: `store-review-privacy.md`
14. UAE app-first sectors: `uae-app-sectors.md`
15. Launch plan and audit: `launch-and-audit-playbook.md`

## Checks

`node tools/validate-pack.mjs skills/app-marketing` and
`node tools/check-lines.mjs` pass on this branch.

## What remains

- Vendor help centres of attribution partners and Meta's business help
  pages could not be read; their claims are tagged or left out.
- Apple Ads availability in the UAE and Google Play promotional events
  were not confirmed on a page.
- Retention benchmarks, rate ranges and cost figures were not sourced;
  targets are set from a client's own data.
- Everything marked "to measure" in the first real job.
