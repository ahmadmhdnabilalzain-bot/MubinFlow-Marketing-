# Playbook: working with designers, developers and writers from day one

Trigger: a new site, redesign, new template, new feature, content
programme or sprint; any change that touches pages Google reads. Inputs:
`client-brief`, `marketing-strategy`, `keyword-map`,
`landing-page-build`, `copy-deliverable`, `qa-report`, the developer's
backlog.
Output: an SEO requirements section in the brief, annotated wireframes,
tickets in a `seo-change-set`, an editorial checklist, review verdicts.
Verified: 2026-12-14.

## What a senior does

Be in the room before the design is final. Fixing an SEO problem in the
brief costs minutes; after launch it costs a sprint, and a migration
can cost organic revenue. [judgment] Hand over requirements as
testable tickets, not advice, and review the build against them.

## With the website designer (web-developer in this agency)

1. Come in at the sitemap and wireframe stage. Bring the `keyword-map`:
   one target URL per cluster, the page type per intent, the
   navigation labels customers use in both languages. Done when the
   sitemap shows every mapped URL and no page without a purpose.
2. Annotate each wireframe with the SEO needs: H1 and heading outline;
   place for the answer-first paragraph; crawlable links in menus and
   modules; breadcrumbs; filters that render as links; where the
   author and review date sit; hreflang switcher; FAQ and proof blocks;
   image slots with alt text; space for Arabic text expansion and
   right-to-left layout. [architecture](../frameworks/architecture-linking.md)
3. Set speed budgets before design: field targets from [Core Web
   Vitals](../frameworks/core-web-vitals.md) (LCP 2.5 s, INP 200 ms, CLS 0.1);
   hero image weight, number of fonts, third-party scripts, carousels. A heavy
   hero image costs the largest paint (Sahaab: a 1.9 MB hero photo). Done when
   the budget is in the design brief.
4. Navigation: no more than the main journeys in the header; links
   not behind scripts; mega-menus reach indexable pages; footer links
   for the legal and trust pages.
5. Review the prototype: raw HTML check, tab order, link states, no
   content only in images, cookie banner not covering content.
   Accessibility and SEO overlap (headings, labels, alt text,
   readable contrast) so raise both in one pass.

## With developers

1. Write each requirement as a ticket: user story, the exact change
   (template, field, rule), acceptance test the developer can run
   (the raw HTML has X; the response code is Y; `curl` shows Z), the
   priority and the reason (what breaks or what it earns), owner. [S6]
   Use the [change-set template](../templates/seo-change-set.md).
2. Add written items to each sprint's ticket list for work that touches
   templates,
   routing, redirects, rendering, caching, robots, sitemaps or
   structured data. Offer a one-page "SEO definition of done" the team
   adds to its checklist (indexable, canonical correct, status code
   correct, structured data valid, no new parameter URLs, hreflang
   pairs complete, performance budget met, redirects mapped).
3. Staging: block it from indexing; on launch day check the block is
   gone ([migration](migration-protection.md)).
4. Review the build with the [change-set
   review](../checklists/change-set-review.md): crawl staging, diff against the
   baseline crawl, test rendering
   ([JavaScript](javascript-rendering-diagnostics.md)).
5. After release: monitor indexing and errors for 4 weeks; log the
   release in the change log.
6. Respect capacity: rank tickets by expected outcome over effort and
   propose the smallest change that works; bundle with work the team
   already plans.
7. Agree escalation: a blocker on indexing (noindex, robots, wrong
   canonical) is fixed the same day; everything else waits for the
   sprint.

## With writers and editors

1. Give the [content brief](content-gap-brief.md) before drafting:
   intent, sections, sources, internal links, byline, review.
2. Share an editorial checklist: the first paragraph answers the
   question; one H1; headings in order; descriptive anchors; dated
   facts with sources; the client-only element present; alt text; the
   Arabic version written in Arabic, not translated, and passed through the
   gulf-reader's attested-usage check
   (`../../gulf-reader/frameworks/attested-usage.md`).
3. Review the draft against the brief; give the verdict on the Reviews
   line; comments name the brief section.
4. Keep a style note of what the SEO needs and what it never needs
   (word counts, keyword repetition).
5. Editorial workflow: a calendar with publish, review (60 days) and
   refresh dates ([refresh](content-refresh-decay.md)); a named
   expert checker for medical or tax content.

## With the client

A short monthly "SEO asks" list (assets, approvals, access) with
dates; name an owner on the client side; write down the cost of delay
in outcomes, not in rank.

## Decision points

- Design wants a feature that hurts indexing (infinite scroll without
  links, content in tabs loaded on click, text in images): offer the
  version that keeps the effect and the crawlability; escalate to the
  performance-lead if refused.
- A deadline forces launch with known SEO gaps: list them, rate the
  risk, agree a dated fix; never hide a gap.
- Too many tickets: send the top five.

## Tools and how this agent gets the result

- Figma or Miro: the agent cannot open them. Designers share exports or
  text descriptions; the agent annotates in a document or in the
  `seo-change-set`. [tools](../tools.md)
- Jira, Linear, Asana or the client's backlog: the client's team
  creates the tickets; the agent writes them in a form to paste.
- Staging checks: `site_look` works only on the client's own public
  addresses; a staging site behind a sign-in is "not seen"; the
  web-developer runs the staging crawl.


## Settings read 2026-12-14

- Canonical by script must equal the HTML canonical; the best place is
  HTML [S14027].
- Robots meta and `X-Robots-Tag` rules apply to AI Overviews and AI Mode
  as well as web search [S14026].
- Structured data must match visible content; JSON-LD is recommended;
  do not block marked-up pages [S14025].
- Redirects: permanent moves use 301 or 308; Googlebot follows up to 10
  hops [S14005][S14006].
- Locale: separate URLs per language with hreflang; no redirect by
  header or IP [S14028].

## Advanced methods

1. Requirements table by template: title pattern, H1, canonical, robots,
   hreflang, schema, breadcrumbs, internal-link modules, image rules,
   speed budget.
2. Wireframe annotation: mark crawlable links, heading levels, text that
   must be real text not image, and the fixed element positions.
3. Definition of done for each ticket includes a verify command and
   expected output.
4. Staging crawl as a gate: robots and noindex on staging, crawl with
   credentials, compare to the requirements table.
5. Design token for RTL: logical CSS, mirrored icons, Arabic font
   fallback tested.
6. Standing item: an SEO section in each sprint's written review.

## Choosing

- Brief: new build. Requirements before wireframes; staging crawl before
  launch.
- Brief: redesign of a live site. Run the migration playbook beside
  this one.
- Brief: small change request. A single ticket with before, after and
  the check; skip the full table.
- Brief: client developer is external. Send the tickets with the
  verify commands and agree a staging URL.

## Failure modes

- SEO joins after sign-off. Detect: sitemap lacks the mapped URLs.
- Advice with no ticket. Detect: nothing reaches the backlog.
- Tickets with no acceptance test. Detect: "done" is argued.
- Everything urgent. Detect: no priority reason.
- Rewrites by the writer that drop the target term or the internal
  links. Detect: draft diff against the brief.

## Worked example: Sahaab Skin Clinic redesign

At wireframe stage the agent finds: the booking page's hero is a 1.9 MB
photo; services sit in a tab loaded on click; the Arabic switcher is a
script. Tickets: compress and size the hero (budget 200 KB, a lazy-
loaded non-hero image set); render each service as a crawlable page
with its own URL; make the switcher links with hreflang. Acceptance:
raw HTML contains the service links; the lab LCP on the mobile run is
at or under the budget agreed with Faisal; hreflang pairs return 200.
Dr Reem signs medical text before copy reaches the page.

## Effort

Early involvement: 2 to 4 hours per week during design and build
[judgment].
