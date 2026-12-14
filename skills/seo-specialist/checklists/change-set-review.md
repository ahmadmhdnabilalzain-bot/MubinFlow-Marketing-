# Checklist: change-set review

Run on the web-developer's implementation on staging, then again on
production after launch. Each item passes or fails on evidence; record
the URL and the check method.

## Staging, before launch
- [ ] Staging is blocked from indexing, and the block is not copied to
  production: confirm robots rules, meta robots and headers differ.
- [ ] Every row in the change set is present: sample 20 per cent of
  URLs, at least 10, and compare rendered HTML (not the source) with the
  new values.
- [ ] Titles, descriptions and H1 values match the set exactly, in both
  languages, with Arabic text not broken or reversed.
- [ ] One H1 per page; canonical points to the intended, indexable,
  200-status URL; canonical is self-referencing unless the set says not.
- [ ] Redirects: every source reaches its target in one hop with the
  stated status; no chains, no loops; test all of them in bulk.
- [ ] Internal links added resolve with 200 and are crawlable `a href`
  links, not script clicks.
- [ ] Structured data validates, matches visible content, and contains no
  property the page does not show.
- [ ] hreflang pairs are reciprocal, use valid codes, and each page
  references itself.
- [ ] XML sitemap lists only canonical, indexable, 200 URLs.
- [ ] Core pages render the main content and links without user action
  in the rendered DOM.
- [ ] Speed: the template change did not add render-blocking scripts,
  unsized images or layout shifts; compare lab figures before and after.

## Production, within an hour of launch
- [ ] Robots.txt, meta robots and headers allow indexing of the intended
  pages; no staging block leaked.
- [ ] Inspect five URLs in Search Console's URL inspection; the live
  page is indexable and the canonical is as set.
- [ ] Sitemap is submitted or resubmitted; status shows success.
- [ ] Analytics and consent tags still fire on changed templates.
- [ ] 404 and 5xx rates in server logs or the crawl stats are not up.

- [ ] A removed page has its clocks started on day 0, `noindex` in the
  original HTML while it stays live, and a dated switch to 410 or a
  redirect ([removal check](../frameworks/pruning-consolidation.md)).

## One week after launch
- [ ] Indexed counts and impressions for changed URLs are not falling
  against the control group.
- [ ] The change log has an entry with the date and change set id.
- [ ] Rollback is still possible within a day; the decision rule from the
  change set is scheduled for review.
