# Playbook: technical recipes brief

Trigger: a site has list pages, Arabic URLs, heavy images or fonts,
a CDN, or a redesign; or a crawl shows URL and markup faults.
Inputs: a crawl export, Search Console access, template list, hosting
and CDN facts. Outputs: a technical brief with URL rules, image and font
recipes, parity findings, header rules and a test list.

Verified: 2026-12-14.

## Steps

1. Crawl with the [reference settings](screaming-frog-reference.md):
   desktop and smartphone, raw and, if needed, rendered. Done when both
   exports are saved.
2. URLs: have the web-developer run `scripts/check-url-design.mjs` on
   the export; apply
   [pagination](pagination-and-urls.md) and
   [Arabic URL](arabic-url-design.md) rules. Done when each finding has
   a fix.
3. Parity: compare the two crawls per [mobile parity](mobile-first-parity.md).
   Done when every gap is a ticket.
4. Images, fonts, scripts: apply the
   [recipes](image-font-script-recipes.md) to the three heaviest
   templates. Done when each has a before and after measure.
5. Headers and edge: read the [edge rules](edge-seo.md); list rules with
   owners. Done when headers on 5 sample URLs are recorded.
6. Sharing and markup: [Open Graph](open-graph-and-sharing.md) and the
   [DevTools workflow](devtools-rich-results-workflow.md) on each
   template.
7. Brief: one table, fault, evidence (URL and header or crawl row), fix,
   owner, test, why not the other fix.
8. Re-crawl after release and compare.

## Quality gate

- Each fault has evidence a developer can reproduce.
- No fix changes content for bots only.
- Redirects for any URL change are listed, one hop each.
- Test URLs are listed; the re-crawl result is attached.

## Failure modes

- A fix list with no evidence, so developers argue.
- Changing slug style with no redirect map.
- Judging by the free 500-URL crawl on a large site.


## Settings read from Google, 2026-12-14

- Redirects: 301 or 308 for moves; Googlebot follows up to 10 hops;
  keep chains to 3 or fewer in a move [S14006][S14048].
- Robots rules by meta or header apply to AI features as well; a
  script-set canonical must equal the HTML one [S14026][S14027].
- Lazy-loaded content must load without scroll or click [S14046].
- Crawl Stats counts each redirect hop and is for larger sites
  [S14017].

## Advanced methods

1. Evidence row: URL, header or crawl field, expected value, observed
   value, command to reproduce; developers can run it unchanged.
2. Template sampling: 5 URLs per template, raw and rendered, stored as
   files with the date.
3. Regression suite: the same URL list and checks run after each release
   and on a weekly schedule.
4. Header snapshot: record `Vary`, cache, `X-Robots-Tag` and `Link` on
   five URLs per template before and after any edge change.
5. Priority by revenue: fix faults on money templates first.
6. Release note: each fix names the files changed so a rollback is one
   step.

## More traps

- A fix that works on desktop only.
- Testing only the home page.
- Combining URL changes with unrelated changes in one release.

## Choosing

- This brief: fits a site with technical faults across templates; does
  not fit a single-page fix (use the change set).
- Full audit (`../../playbooks/seo-audit-run.md`): fits a first look at
  a new client; this brief fits the follow-on fix work.
- Migration protection (`../../playbooks/migration-protection.md`): fits
  a move; use it first if URLs change.
