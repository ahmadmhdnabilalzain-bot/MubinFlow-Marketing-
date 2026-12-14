# Playbook: apply a seo-change-set

Verified: 2026-12-06

**Trigger**: a `seo-change-set` from the seo-specialist, signed off by
the performance-lead.
**Inputs**: `seo-change-set` (list of changes with page, change,
reason, priority), `seo-audit` (the evidence behind it), current
crawl, access to staging.
**Output**: changes prepared on staging and, once the client releases
them, live; a diff list with before and after evidence and a
`qa-report` section; the seo-specialist confirms.

## Steps

1. **Triage the list.** Sort items into Tier 1 (inside a
   maintenance mandate), Tier 2 (prepare on staging) and Tier 3 (client) using
   [auto-fix limits](../frameworks/auto-fix-limits.md). Anything that
   changes titles, canonicals, robots, schema or links is Tier 2 at
   least. Done when each item has a tier and an owner.
2. **Check conflicts.** Compare each change with the page's spec and
   conversion goal; a title rewrite or removed form can hurt the
   landing page. Conflicts go to the operations-manager, with the
   seo-specialist and cro-specialist's views; do not decide silently.
3. **Baseline.** Crawl the site, export status codes, titles,
   canonicals, robots directives, hreflang and sitemap entries. Done
   when the export is saved with its date.
4. **Implement on staging** in small batches by type: titles and
   descriptions; canonicals; robots and `noindex`; redirects; schema;
   internal links; hreflang; sitemap. Done when each batch diff matches
   the change set row for row.
5. **Verify each type** with the rules in
   [schema and redirects](../frameworks/structured-data-redirects.md):
   - Redirects: permanent for moved pages (301 or 308); one hop; no
     loops; the map tested in full. [S136]
   - Canonicals: absolute URLs; signals, not commands; not used with
     robots to dedupe. [S137]
   - Robots: robots.txt blocks crawling, `noindex` blocks indexing;
     do not disallow a page you need to be de-indexed. [S138]
   - Sitemap: under 50,000 URLs and 50 MB each. [S139]
   - hreflang: reciprocal, self-referencing, `x-default`. [S140]
   - Schema: JSON-LD matching visible content; valid in the Rich
     Results Test. [S134][S36]
   - JavaScript pages: key content in rendered HTML; real links. [S141]
   - Mobile parity: same content and markup on mobile. [S142]
6. **Prepare for release** by
   [staging and rollback](../frameworks/staging-and-rollback.md),
   out of hours, with the restore point.
7. **Post-release crawl.** Repeat the baseline crawl on live; diff
   against staging; check Search Console's crawl stats and coverage a
   week later. [S146] Done when the live crawl equals the intended
   state.
8. **Report** to the seo-specialist: what changed, URLs affected,
   evidence, anything not done and why.

## Decision points

- **Title or H1 change on a landing page that ads point to**: match
  the ad's message; ask the ppc-specialist before changing.
- **Noindex on thin or duplicate pages**: remove from the sitemap too.
- **Large migrations**: separate project; ask the operations-manager.
- **FAQ markup requested**: FAQ rich results ended on 7 May 2026; tell
  the seo-specialist and offer on-page FAQ content without promising
  rich results. [S133]
- **Review stars requested for the business's own reviews**: not
  eligible for LocalBusiness or Organization; decline. [S135]

## Failure modes

- Staging `robots.txt` or `noindex` copied live and the site vanishes
  from search: check robots and meta robots in the post-release
  crawl.
- Canonical pointing to a redirected URL.
- A plugin and manual markup both writing schema.
- Sitemap lists redirected or `noindex` URLs.

## Effort

A change set of 20 items: half a day to two days, plus the one-week
check. [judgment]

## Choosing

- **Batch by type, or all at once**: by type (titles, canonicals,
  redirects, schema) so a change in rankings traces to one cause.
- **Inside the mandate, or prepare**: only the Tier 1 items go live
  alone; any change in how a page ranks is prepared on staging for the
  client's release.
- **Redirect, canonical or noindex**: 301 for a page that moved;
  canonical for duplicates that must stay reachable; `noindex` for
  pages that should not rank, never for pages that robots.txt blocks
  (the tag cannot be read).
- **Verify**: crawl before and after and diff status codes, titles and
  canonicals.
- **Does not fit**: content strategy and keyword choice; that is the
  seo-specialist's.
- **Trap**: a canonical pointing to a redirected URL.
