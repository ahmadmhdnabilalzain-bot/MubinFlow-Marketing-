# Playbook: assess a new client from outside

Trigger: the client brief is signed, a site address is known and no
access has been given yet. Output: `assessment-search`
([template](../templates/assessment-search.md)), signed by the
performance-lead. Worked case:
[Tharwa](../examples/tharwa-assessment-search.md).

Inputs: `client-brief` (goals, markets, languages, services, cities);
the `site_look` tool (the client's own site or a link given at intake);
the web search and fetch tools. No login, no export, no crawl.

You are the person who looks first. The client will feel the three
things you pick before any report is built, so look like a searcher,
then like a crawler, and say which you were.

## Steps

1. Read the brief. Done when you can name the client's three money
   pages (what earns), the markets and the languages, and the one
   goal the assessment serves.
2. Look at the home page, desktop then mobile, with `site_look`. Done
   when the title, description, language and direction, headings,
   canonical and robots marks, sitemap and robots-file flags are each
   in a `looked` row with `how` set to `seen`.
3. Look at one page of each money type: a service or product page, a
   location page if the client has cities, one article if any, the
   contact page. For a site in two languages look at one page in each.
   Done when each type has a row, or a row in `notAssessed` says why
   not (no such page; the look count was spent).
4. Read the robots file and the sitemap as addresses with the fetch
   tool. Done when you know whether any section is blocked, whether
   the sitemap lists the money pages, and how many addresses it lists.
5. Read the results page as the client's customer would, in each
   language: the client's name, then three head terms for the money
   pages. Done when each query has a row (`how` is `read`), noting
   who ranks, which page type ranks, and whether an answer box, map
   pack or advert sits above the organic results.
6. Estimate the indexed size with a `site:` search. Done when the row
   says it is a rough count from the engine, not a coverage report
   [judgment].
7. Grade every finding: `observed` (a fact from a look, resting on a
   row of `looked`), `inferred` (a reading of two facts, with the
   reasoning in `evidence`), `assumed` (a likely cause you cannot
   test without access). Done when no finding rests on a tool
   warning alone.
8. Choose the three opportunities the client would feel first: a
   visible change in the results page or on the site within weeks,
   not a report. Done when each has `canStart` set honestly.
9. Write the Strands section: one line each for SEO, GEO, AEO, AIO and
   SXO, with what you looked at, what it showed, the finding ids and
   the report line. From outside, read: for GEO the robots rules for the
   assistants' crawlers and the brand name across the site's own pages;
   for AEO whether any page opens with a short direct answer
   ([AEO](../frameworks/answer-engine-optimisation.md)); for AIO one
   look at a head term for a generated answer and who is linked
   ([AIO](../frameworks/ai-overviews-ai-mode.md)); for SXO the first
   phone screen of a money page
   ([SXO](../frameworks/search-experience-sxo.md)). What needs access
   (prompt sets, Search Console AI report, field data) goes to
   `notAssessed`. Done when all five lines exist.
9b. Fill `notAssessed` from the fixed list below, then add anything
   else you could not judge. Done when each line says why and what
   would let it be judged.
10. Run the [pre-handoff checklist](../checklists/pre-handoff.md) and
    send to the performance-lead for signing.

## Figures: what the host reads for you

Site speed: `site_look` gives the load facts measured in a page;
`site_speed` runs the speed test (laboratory figures and, where the
service has them, figures from real visitors) on the client's own
pages. Quote them as given, with what was not given left as not read;
if the tool says it is not connected, say so. A
channel's films: `public_read` (platform `youtube`) for the client's
own channel, for video search presence.
Every figure you state is one of these, as the host computed it (the
measures: posts a week, engagement, the median and the best, each with
its count), written with its reading in a `looked` row whose `how` is
`measured` (the call and the day). Never do the arithmetic yourself. A
figure with no reading behind it is not written: say "not read" and
put what would give it in `needs`. A median of fewer than five posts
is read with care. The client's own reach and impressions come only
from `platform_read` on a linked platform, never from `public_read`.

## What you look at, in this order [judgment]

1. Can the engine reach and index the site: robots file, `noindex`
   marks, canonical pointing elsewhere, status of the home page.
2. Can it read the pages: words in the first view, headings, content
   that only appears after scripts run (compare the facts for the
   word count with what the picture shows).
3. Does each money page have its own title, description and one main
   heading that says what it is.
4. Language: one language per page, the direction set, a version for
   each language the brief names, and a link between the two.
5. Structure: how many clicks to a money page from the home page,
   link text, location pages that differ in more than the city name.
6. Weight and load times as the site tool measured them: a signal to
   hand to the web-developer, never a verdict on search speed.

## Decision rules

- A `noindex` mark, a disallow of the whole site or a canonical to
  another site on a money page is finding F1 whatever else you see.
  Tell the performance-lead the same day; do not wait for signing.
- A load time from `site_look` is a lab figure from one machine. Say
  "measured once, in a lab" and never write "field data" or "Core Web
  Vitals pass or fail" without access to the real-user report.
- The `site:` count cannot be compared with the sitemap count to claim
  an indexing gap; both are rough. Write "worth checking in Search
  Console" and put it in `needs`.
- A page that shows few words and many scripts may be rendered late.
  Grade it `inferred` and name the check (a rendered fetch, with
  access) that settles it.
- Rival pages that rank are evidence of what the engine rewards for
  that query, not a recipe. Never copy their text.

## Never claim without access

Rankings or their movement, clicks, impressions, traffic, indexed
counts, crawl budget, sitemap errors, link profile or its quality,
penalties, the effect of any change, keyword volumes. If a number
appears in the assessment it comes from a look, a read page or the
intake, and its row says so.

## Fixed `notAssessed` lines

- Search Console data: queries, clicks, indexing, manual actions;
  needs a verified property.
- Real-user speed: needs the Chrome UX or Search Console report.
- Links: needs a link export; do not guess from a count of mentions.
- Crawl depth and orphan pages beyond the pages looked at: needs a
  full crawl, which waits for a connection or a staging address.
- Rankings by term and market: needs a rank source set up for the
  client.

## Coverage: the whole site

The host reads the client's site once, at intake, and gives the same
reading to every assessment: the pages its own map lists, by language
and kind, and a cheap read of each. Open it first with `site_survey`
(`coverage`, then `pages` by kind and language, then `reading` of each
page you judge from). Do not look again at a page the host holds; use
`site_look` only for what a reading cannot show: a picture, the phone
view.

State "read N of M pages" for each kind in `coverage`, with the host's
numbers; the host refuses numbers that are not its own. Judge from
every service page. Where the bound cut some, read the rest with
`site_look` and count them, or say in `notAssessed` which you did not
read. A signer returns an assessment that judged the site from fewer
than every service page.

## Quality gate

Three or more findings; each `observed` finding names its row; no
result guaranteed; every `needs` names a thing the client
or a connection can give; at most three ids in `topThree`.

## Failure modes

- Reading a tool's score as a finding. Fix: state the fact seen.
- Looking only at the home page. Fix: one page per money type.
- Calling a lab time "page speed". Fix: say lab, once, and hand over.
- An opportunity that is a report. Fix: name the visible change.
- A claim of what a rival "gets" in traffic. Fix: delete it.

Effort: about two hours and six to ten looks. Stop when the three
opportunities and the fixed lines are written.

## Facts to read from outside, 2026-12-14

- Robots file is per host, protocol and port, max 500 KiB, cached
  about 24 hours; a `Disallow` stops crawling, not indexing; it is
  not a way to keep a page out of results [S14009].
- Sitemap limits 50 MB or 50,000 URLs per file; the address count
  you read is the file's, not the site's; an index file lists
  child sitemaps [S14010].
- Sitemap `priority` and `changefreq` carry no weight with Google;
  a `lastmod` that is the same on every URL is a sign it is
  unmaintained [S14010].
- A `site:` count is a rough sample, and Page indexing in Search
  Console is the only coverage report; you do not have it [S14000].

## Advanced methods

1. Money-page probe. Search the exact title of each money page in
   quotes; a page that does not return for its own title is a
   lead for an indexing check, not proof.
2. Rendering probe. View source, then the rendered text, for one
   money page; a gap is a JavaScript lead.
3. Competitor first page. For three head terms in each language,
   record who holds the page and what type; this sets what the
   client's page must become.
4. Parity probe. Compare the mobile and desktop text of one page;
   missing text on mobile is a lead.
5. Grade each opportunity by what the searcher sees first, and say
   which finding is observed, inferred or assumed.

## Choosing

- Brief: pre-sales, 1 hour, no access. Steps 1 to 6 and three
  opportunities. Why not a crawl: not allowed and not needed.
- Brief: client has bilingual pages. Look at one page in each
  language and the switcher. Why not English only.
- Brief: site hosted on a builder. Note platform limits as
  `notAssessed` instead of recommending server changes.
- Brief: client asks for a traffic estimate. Decline the figure;
  say what access would give it.

## More traps

- Reading a blocked section as a fault when it is intended.
- Treating the sitemap address count as the number of pages.
- Calling a missing title in search a ranking loss: Google may
  rewrite titles.
