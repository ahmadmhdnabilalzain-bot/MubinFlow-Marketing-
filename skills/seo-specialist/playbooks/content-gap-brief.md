# Playbook: content gap analysis and the SEO content brief

Trigger: `keyword-map` shows clusters with no good page, or the strategy
calls for content. Inputs: `keyword-map`, `marketing-strategy`,
`research-dossier`, existing content inventory. Output: gap list plus briefs for
the copywriter (the copywriter produces `copy-deliverable`).

## Steps

1. Inventory existing pages with their cluster and performance. Done
   when every page maps to a cluster or is flagged orphan.
2. Find gaps: clusters with no mapped page; clusters whose page type
   does not match the results ([intent](../frameworks/search-intent-serp.md));
   questions competitors answer that the client's page does not.
3. Rank gaps by value and effort; keep only those the client can write
   credibly. Done when each kept gap has a page type and an owner for
   expert check.
4. Write one brief per piece (below). Done when the copywriter can
   write without asking about intent, sections or sources.
5. Review the `copy-deliverable` against the brief and record the verdict
   (agree, change or object) on its Reviews line; compare the draft with
   the brief, not against taste: intent
   matched, sections present, claims sourced, internal links placed,
   expert check recorded.
6. After publication: confirm indexing, add internal links from three
   existing pages, add to the sitemap, set a 60-day review.

## The brief (fields)

- Goal and reader: who searches, what they need next.
- Primary cluster, language, intent, target URL, secondary phrases and
  Arabic variants, taken from the `keyword-map`.
- Page type and what the top results contain: sections, depth, media,
  tools (a list, not copied text).
- Must-have sections and the question each answers; the first
  paragraph must answer the main question.
- What only this client can add: prices, process photos, a doctor's or
  technician's notes, local specifics. Content without this should not
  be commissioned [judgment].
- Sources to cite and facts that must be dated.
- Author and reviewer names for the byline
  ([trust](../frameworks/clusters-eeat.md)).
- Internal links to include and where it must be linked from.
- Title, description and H1 proposals; structured data type.
- Do-not list: claims the client cannot make (see the
  [compliance pack](../../compliance/SKILL.md)), competitor names, copied
  structure.
- Length is an outcome, not a target: Google has no preferred word
  count. [S28]
- Arabic: a separate brief for the Arabic copy, from Arabic research;
  not a translation ([multilingual](multilingual-seo.md)).

## Decision points

- If the results are dominated by an official source or a marketplace,
  do not commission a guide for that term.
- Update before create: a decayed page with impressions usually beats a
  new page for the same cluster.
- AI-assisted drafting is allowed; mass pages without added value are scaled
  content abuse, and every draft needs fact-checking by automated readers. [S29]

## Quality gate

Brief passes if: one intent, one URL, the "only this client" element is
named, checker assigned, and no section exists only to hold a
keyword.


## Settings read 2026-12-14

- Google's helpful-content questions are the brief's quality bar:
  evidence of expertise, author background, first-hand use, a clear
  purpose, no automation across many topics, no word-count target
  [S14022].
- A separate page for every fan-out variant, made to rank, falls under
  scaled content abuse; fold variants into one page [S14056].
- Dates: show a visible date and mark up `datePublished` and
  `dateModified` honestly [S14039].

## Advanced methods

1. Gap proof. A gap exists only if the cluster shows impressions or
   client enquiries, the results page type differs from the hub, and
   the client can add first-hand material.
2. Brief fields: target query, intent, page type, one-sentence promise,
   H2 list from the results page, evidence assets required, internal
   links in and out, author, reviewer, date rules, schema, check list.
3. Evidence assets list: price table, photo set, process steps, expert
   quote, local fact; no asset, no brief.
4. SERP minimum: write the bar the best result sets and the one thing
   the new page will do better.
5. Cannibalisation check: search the site for the target query; if a
   page already ranks, update it rather than brief a new one.
6. Acceptance: copy matches the brief, links added, reviewer signed,
   Arabic checked, page in sitemap.

## More Choosing

- Brief: gap with real demand and first-hand material. Write it.
- Brief: gap with demand and no first-hand material. Fold into the
  hub or collect the material first.
- Brief: a rival's list of 50 topics. Test five against the proof rule.

## Failure modes

- Briefs that are keyword lists. Detect: no reader goal.
- Publishing with no internal links. Detect: new URL with zero inlinks
  at day 7.
- No expert check on medical or tax content. Detect: missing reviewer.

## Effort

Gap analysis 1 day per 50 pages; brief 30 to 60 minutes each
[judgment].


## Choosing what to brief

- Brief: a cluster with no page. Brief a new page of the type the
  results show.
- Brief: a page exists but sits at position 8 to 20. Update brief,
  not a new page; add the missing sections.
- Brief: question demand with no commercial value. Fold into an
  existing page; no standalone page.
- Brief: expert topic (health, finance, law). Brief with named expert
  review and a source list; the copywriter does not invent facts.
- Brief: AI answer already satisfies the query. Brief only if the
  page can add what an answer cannot (price, booking, data).
