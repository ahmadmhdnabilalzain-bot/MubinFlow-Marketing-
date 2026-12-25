# Playbook: JavaScript and rendering diagnostics

Trigger: a site built with a JavaScript framework (React, Vue,
Angular, Next.js, Nuxt, a headless CMS), pages missing from the index
though crawlable, content visible to people but not in the snippet, or
a replatform to such a stack. Inputs: `seo-audit` crawl, URL
Inspection output, developer's stack note. Output: a rendering finding
in the `seo-audit` and a ticket in the `seo-change-set` for the
web-developer.

Verified: 2026-12-14.

## What a senior decides first

Name the rendering mode of each template before any test. Three modes
exist [S127]:
- Server-side rendering (SSR): HTML built per request; fast first
  paint, slower first byte when the server is slow.
- Static rendering (SSG): HTML built ahead of time per URL; fastest
  and safest for pages that change rarely.
- Client-side rendering (CSR): a near-empty shell plus JavaScript;
  content exists only after scripts run.
Hydration attaches scripts to server HTML; it adds script weight and
can hurt INP ([Core Web Vitals](../frameworks/core-web-vitals.md)).

Rule: indexable money pages (service, category, product, article) use
SSR or SSG; CSR is acceptable for logged-in screens and widgets that
do not carry rankable text [judgment]. Google does render JavaScript,
but rendering is queued, so a client-rendered page is indexed later and
fails more often than the same page in the HTML. [S6][S47]

## Steps

1. List templates and their mode. Ask the developer, then verify:
   switch JavaScript off in a browser, or fetch the page with a tool
   that does not run scripts (your `web_fetch`); if the main text is missing,
   the template is CSR. Done when each template has a mode.
2. Compare raw HTML with rendered HTML for one URL per template: the
   crawler in text-only and JavaScript modes, or URL Inspection "View
   crawled page" for the rendered DOM. [S126] Done when you have a
   diff of title, canonical, robots meta, H1, body text, internal
   links, structured data and hreflang.
3. Read the diff by this rule: anything the page needs for indexing
   must be in the raw HTML (canonical, robots meta, hreflang, links
   as `<a href>`); body text and structured data should be there too.
   A `noindex` in raw HTML that scripts remove is read as noindex:
   Google may skip rendering. [S6] A canonical set by script must equal
   the one in the HTML, and appear once. [S6]
4. Test what Google rendered with URL Inspection (live test) on a
   sample of ten URLs: screenshot, loaded resources, console errors,
   blocked resources. Done when each failure is classed: blocked
   resource, script error, timeout, missing content, wrong status.
5. Check the traps Google lists [S126]:
   - Soft 404: a client-side "not found" view returning HTTP 200. Fix:
     redirect to a URL that returns 404, or add `noindex`.
   - URL fragments (`#/products`) loading different content: not
     supported; use the History API with real paths.
   - Content that needs state: Googlebot keeps no cookies, local
     storage or session storage between loads.
   - Permission prompts (location, camera) and connections that are not
     plain HTTP (WebSocket, WebRTC): content behind them is unseen.
   - Stale scripts: Googlebot caches aggressively; use content-
     fingerprinted file names.
   - Lazy-loaded text that waits for a scroll or click event: load it
     when it enters the viewport (IntersectionObserver), not on a user
     action; Google asks that lazy-loading load all relevant content
     whenever it is visible in the viewport, by IntersectionObserver or a
     library that loads on viewport entry [S17051].
   - Links built with `onclick` or buttons: not crawlable.
6. Measure the cost in the data: indexed share of the template in the
   page indexing report; "Discovered, currently not indexed" and
   "Crawled, currently not indexed" counts by template; Crawl Stats
   split by file type to see script fetches. [S17][S103]
7. Specify the fix as a ticket
   ([cross-functional work](cross-functional-alignment.md)): template,
   current mode, target mode, acceptance test (the raw HTML contains
   X; URL Inspection live test shows Y), and the owner. Done when
   the web-developer has accepted it.
8. After release, re-run steps 2 and 4 and watch indexed pages for 4
   weeks. Done when the template's indexed share rises or the cause is
   shown to lie elsewhere.

## Decision points

- Dynamic rendering (a separate pre-rendered copy for bots): Google
  calls it a workaround and not a recommended solution; accept it only
  as a time-boxed bridge with a dated plan to move to SSR or SSG. [S47]
  Serving bots different content than users is cloaking; the copy must
  be equivalent.
- Other crawlers: not every bot runs JavaScript. Check the AI and
  social crawlers' behaviour before relying on scripts for text they
  should read ([ai-search](../../ai-search/SKILL.md), crawlers file).
- Client-side routing with real URLs and server-rendered first view
  (Next.js, Nuxt, SvelteKit style) passes in most cases; a pure SPA with
  one HTML shell fails the first test. [judgment]
- Speed against SEO: SSR raises the first byte time if the server or
  data calls are slow; cache at the edge or move to SSG for stable
  pages. [S127]
- Do not demand a rewrite on suspicion. Rule: first show one measured
  loss (pages not indexed, text not in the rendered DOM), then
  propose the smallest change that fixes it [judgment].

## Tools and how this agent gets the result

- Crawler in JavaScript mode (Screaming Frog, Sitebulb): the
  agent has no crawler of its own; it asks the client or the
  web-developer to run one from the agent's written spec and send the
  export, or it reads Search Console. Details in [tools](../tools.md).
- URL Inspection and Rich Results Test: the client's team with Search
  Console access runs them; the API returns the indexed state of a URL, but
  does not run a live test. [S52]
- `site_look`: shows a page as a person sees it and measures title,
  headings, links and errors in the console; it cannot show Google's
  rendered DOM. [tools](../tools.md)
- `web_fetch` returns the raw response; use it for the raw side of the
  comparison.


## Settings read from Google, 2026-12-14

- Canonical by script must equal the HTML canonical [S14027]. Google's
  own example adds a `noindex` robots meta by script to error pages of
  a client-rendered app, and assumes the HTML has no other robots meta
  tag; so keep the raw HTML and the script consistent [S14027].
- Lazy loading must load content when it enters the viewport, without
  scrolling or clicks, because Google does not interact with the page;
  do not lazy-load content visible at once; infinite scroll needs
  paginated URLs [S14046].
- Dynamic rendering is a workaround; prefer server-side or static
  rendering or hydration; other crawlers may not run script [S14045].

## Advanced methods

1. Three-view diff. Compare raw HTML, rendered DOM (URL Inspection
   live test) and a no-script text dump; the gap names the content that
   depends on script.
2. Resource check. In the live test open "More info" and read blocked
   resources; a blocked script or API call explains missing content.
3. Link extraction both ways: count `<a href>` in raw and in rendered
   HTML; a large gap means navigation built by script.
4. Timing test (the web-developer runs it): throttle the CPU and network in
   the browser and see what text is present at load; slow script risks being
   skipped.
5. State test: load a URL cold (no cookies, no local storage) and check
   the content; a login or consent wall can hide it.
6. Framework map: list per template whether it is server-rendered,
   static, hydrated or client-only; fixes differ.

## Choosing

- Brief: SPA, client-only. Move to server or static rendering for money
  templates; a dynamic-rendering service is a temporary patch.
- Brief: mostly server-rendered with a tabbed review widget. Check that
  the widget text is in the DOM without a click.
- Brief: infinite scroll listing. Add paginated URLs underneath.
- Brief: small site on a builder. Test three pages; do not rebuild.

## Quality gate

Each template has a mode and a measured result; each finding names a
raw-HTML fact and a rendered fact; each fix has an acceptance test the
developer can run.

## Failure modes

- Trusting "Google renders JavaScript" and skipping the test. Detect:
  indexed share of the template below the rest of the site.
- Testing one page and generalising. Detect: sample missing a template.
- Blocking script or API paths in robots.txt. Detect: blocked
  resources in the live test. [S46]
- Fixing rendering while the cause is a noindex or canonical in the
  shell. Detect: step 3 diff.

## Worked example: Rimal Roastery (fictional)

The Shopify theme is server-rendered, but a new "build your box"
section loads product cards from an API after a click on "Load more".
Raw HTML holds 24 products; the rendered DOM after the click holds 96.
Search Console shows 31 of 96 box products indexed. The fix: render
all 96 as crawlable links in the HTML, paginated with real URLs
(`?page=2`), and keep the button as an enhancement. Acceptance: raw HTML
contains 96 `<a href>` product links; live test shows the same. Review
indexed share at 4 weeks. No traffic figure is promised.

## Effort

Template inventory and diff: 0.5 to 1 day; tickets and review 1 to 2
days per template; fixes sit with the developer [judgment].
