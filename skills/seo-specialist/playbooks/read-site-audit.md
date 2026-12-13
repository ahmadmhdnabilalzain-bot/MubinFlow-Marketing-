# Playbook: read the site audit and write the SEO fix list

Trigger: the client's public site has been audited with
[site-audit](../tools.md) and `audit.json` is in the task, or an
`assess-from-outside` needs facts. Output: a fix list inside
`seo-audit` ([template](../templates/seo-audit.md)).

Inputs: `audit.json` and `audit.md`; the client's goals and markets
from `client-brief`; Search Console access if the client gave it.

## What the audit tells you, and what it cannot

The audit is a visitor's read of up to 30 pages by default. It finds
facts a crawl can see; it cannot see traffic, rankings or intent.

- **Broken links**: an internal link that answers 4xx or 5xx. Why it
  matters: it wastes a visitor's click and a crawler's visit. Weigh by
  where the link sits: a broken link in the main menu is a template
  fault; one in a 2019 article is a tidy-up.
- **Soft 404s**: a page that answers 200 but says "not found" or has
  almost no content. Google may treat these as errors, so the page may
  not be indexed [S5]. Open each one: a thin but real page is a
  content job, an empty template is a status-code job.
- **Orphan pages**: pages the sitemap or analytics knows and no link
  reaches. An orphan is only a problem if it should rank; a retired
  campaign page is fine. Ask what the page is for before you link it.
- **Redirect chains and loops**: more than one hop, or a cycle. A
  chain slows the visitor and may be dropped by a crawler after about
  10 hops [S5][S12]. A loop is a live fault: fix it first.
- **Hreflang**: see [hreflang pairs](hreflang-pairs.md).

A site larger than the crawl limit is sampled. Say "sampled" and never
state a site-wide count from it.

## Steps

1. Filter `audit.json` to findings owned by `seo-specialist`. Write the
   count down. Findings owned by other packs go to their owner
   untouched, with the finding id and URL.
2. Open one example of every finding you keep: the URL, the element,
   the number. A finding you have not opened is a lead, not a row.
3. Group by cause, not by finding. A thousand titles from one template
   are one fix.
4. Name the page type (home, service, article, city page) and mark
   revenue pages. Impact lives on revenue pages.
5. Score each cause: impact times confidence over effort in days
   [judgment]; say which of the three is a guess.
6. Overrides: anything that stops a revenue page being indexed goes
   first (`noindex-home`, `robots-blocks-all`, `canonical-offsite`,
   a redirect loop on a money page). A fix that moves URLs waits for
   [site moves](site-move-redirects.md).
7. Write the fix list: cause, pages, fix, priority (now, next, later),
   effort, owner, how it is checked. Each row can go to a developer
   without a question.

## Reading it beside Search Console

Only when the client has given access.
1. Pull clicks and impressions by page for 16 months; save the export.
2. Join to the findings by URL; list the clicks each finding touches.
3. Re-rank by clicks touched. Say why if the order did not change.
4. Check the index report against sitemap errors and `noindex`; every
   URL Google calls excluded is explained or listed.
5. Without access write "Search Console not read" and rank by page type
   alone. Never guess clicks.

## Decision points

- A `high` fault on a test page ranks below a `medium` one on the
  service template.
- Titles, descriptions and structured data are checked by length and
  syntax; whether they fit the search is your judgment.
- Core Web Vitals here are one lab reading; field data decides
  ([vitals](../frameworks/core-web-vitals.md)).
- The audit never scores Arabic as read; the `arabic-check` package
  (OCR read-back and shaping) and the three-reader panel read the
  pages, and risky Arabic is avoided, not escalated
  ([Arabic craft](../frameworks/arabic-english-search-craft.md)).
- No promise of rank or traffic, and no claim of compliance.

## Failure modes

- Pasting 40 findings as 40 rows. Detect: rows repeat one cause.
- Ranking by the tool's level. Detect: no page type in the row.
- Stating a Search Console figure that was not read. Detect: no export.
- Linking an orphan nobody wants indexed. Detect: no reason in the row.

## Effort

An hour to two for a small site; half a day with Search Console
[judgment].
