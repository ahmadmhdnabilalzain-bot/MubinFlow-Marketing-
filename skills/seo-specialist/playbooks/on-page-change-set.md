# Playbook: on-page optimisation and the change set

Trigger: a `keyword-map` or `seo-audit` yields changes to specify.
Inputs: `seo-audit`, `keyword-map`, `copy-deliverable`,
`landing-page-build` where a page is new, a page export the client sends,
the style guide.
Output: `seo-change-set` ([template](../templates/seo-change-set.md)).
Feeds the web-developer and the copywriter.

Verified: 2026-12-14.

## Steps

1. Select the pages: those with a target cluster and visible upside
   (impressions with low CTR or positions 4 to 20) first. Done when
   the list is ranked and capped at what the developer can ship in a
   sprint, usually 20 to 50 URLs or a few templates [judgment].
2. For each page, read the live results page for its head term and the
   page itself. Done when you can name what is missing against the page
   type that ranks.
2b. Tag each change with its strand (SEO, GEO, AEO, AIO or SXO) and
   fill the Strands section: the changes of each, the check before, the
   check after and the report line. Answer blocks follow
   [AEO](../frameworks/answer-engine-optimisation.md); first-screen and
   phone changes follow [SXO](../frameworks/search-experience-sxo.md).
3. Write the title, description and H1
   ([titles](../frameworks/titles-media.md)),
   one set per language. Done when each has a before and after.
4. Specify body changes: add the missing sections, answer the question
   first, remove duplicate or off-topic text, add proof (credentials,
   prices, photos). Large rewrites go to the copywriter with a
   [brief](content-gap-brief.md); you specify only.
5. Specify internal links: three to ten contextual links to the page
   from relevant pages, with anchors; and links from the page to next
   steps ([linking](../frameworks/architecture-linking.md)).
6. Specify structured data per template
   ([structured data](../frameworks/structured-data.md)).
7. Specify technical items: canonical, indexation, redirect,
   hreflang, speed fixes for the template.
8. Build the "do not touch" list: pages already ranking top 3 for
   their head term with good CTR change only after a note to the
   performance-lead.
9. Write the measurement rule: metric, window, decision. Done when the
   test or monitor is stated.
10. Pass [pre-handoff](../checklists/pre-handoff.md). After the
    web-developer applies the set, confirm the SEO section of the
    `qa-report`. Record the review verdict (agree, change or
    object) on the Reviews line of the `qa-report` and of the
    `landing-page-build`; after
    implementation run [change-set review](../checklists/change-set-review.md).

## Decision points

- Rule-based (template) change versus page-by-page: choose a template
  rule when 20 or more pages share the pattern, with a five-page sample
  reviewed first.
- A page that ranks 1 to 3 but has poor CTR: change the title and
  description only; leave the body alone.
- A page that ranks 11 to 20 with decent intent fit: add depth and
  internal links before new links.
- A page with no impressions after indexing: the problem is intent or
  indexing, not wording; send it to the [audit](seo-audit-run.md).
- Never keyword-stuff, hide text or add boilerplate city lists. [S17040]

## Quality gate

Every row has current and new values, a reason tied to a cluster or
finding, an owner, and a place in the measurement plan. No row asks for
more than the page's intent supports.

## Failure modes

- Over-optimised titles repeated sitewide. Detect: identical patterns
  with a keyword plus city in every title.
- Developer implements the title but not the redirect, so the old URL
  also ranks. Detect: pre and post crawl diff.
- Edits made in the CMS by the client during the test.

## Effort

0.5 to 1 hour per page for specified rewrites; templates 2 to 4 hours
including samples [judgment].


## Spec rules from Google's own pages

- Title: distinct, concise, same script as the page, brand at one end
  [S12209]. H1 aligned with it.
- Internal links in the set must be `<a href>` with descriptive
  anchors; list the anchor text per link [S12210].
- Sitemap `lastmod` changes only with real edits [S12211].


## Settings read from Google, 2026-12-14

- Title links: avoid vague titles ("Home"), long or verbose titles,
  keyword stuffing, and repeated or boilerplate titles that differ in
  one detail; truncation depends on device width, not a fixed length;
  add the site name at one end; write the title in the page's
  language and script (not transliterated) [S14069].
- Snippets come mainly from page content; Google sometimes uses the
  meta description when it describes the page better, so write a
  specific one but expect rewrites [S14070].
- Search-result titles and snippets can be rewritten per query; a
  reported "title change" in the results is not proof the tag failed
  [S14069][S14070].

## Advanced methods

1. Row format: URL, element, current text, new text, reason (intent or
   fault), verify command, owner, risk. A row without a reason is
   deleted.
2. Title patterns by template: brand position, separator, power words
   per intent; tested on 20 pages in a split test before rolling out
   ([designs](../frameworks/seo-test-designs.md)).
3. Description logic: one sentence answering the query, one proof, one
   action; written in the page language.
4. Internal link rows list anchor text, source URL and target URL, and
   the count of inlinks before and after.
5. Rollback copy: keep the old text in the change log so a bad change
   is reverted in one step.
6. Measurement window: 4 to 6 weeks with a control, never read at day 3.

## More Choosing

- Brief: Arabic and English pages. Write each title natively; do not
  transliterate; check both scripts display in the results.
- Brief: titles rewritten by Google. Fix boilerplate, H1 alignment and
  anchor text first; do not chase the rewrite.
- Brief: CMS that auto-appends text. Change the template rule, not each
  page.

## Choosing the scope of a change set

- Brief: one money page, one sprint. Full page change: title,
  description, H1, body gaps, links, data. Measure at 4 to 6 weeks
  against a control page.
- Brief: template-level fault (all titles the same). Fix the template
  once; a per-page set is wasted effort.
- Brief: 200 pages, small team. Rank by impressions at positions 4 to
  20; do the top 20 properly and rule-fix the rest.
- Brief: copy rewrite needed. Specify, hand to the copywriter with a
  brief; do not write body copy yourself at scale.
- Why not "change everything at once": no attribution, and a bad
  change cannot be isolated.
