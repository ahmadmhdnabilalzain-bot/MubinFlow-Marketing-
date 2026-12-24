# Playbook: PageSpeed, structured data tests and Bing

Verified: 2026-12-14

## Trigger

A speed check, a structured data check, or a Bing and Copilot
visibility task. Read [SEO tool build](seo-tool-build.md) first.
Metrics are in [Core Web Vitals](../frameworks/core-web-vitals.md).

## Inputs

The URLs, the template each belongs to, the traffic of each, and
whether the client has Bing Webmaster Tools access.

## 1. PageSpeed Insights and Lighthouse

- Decision rule: field data decides pass or fail; lab data explains
  why. PSI field data comes from Chrome users over a trailing 28 days
  and updates daily [S4212].
- Pass rule: INP, LCP and CLS at the 75th percentile all Good [S4212].
- Fallback: with too little data a page falls back to origin level;
  say which level you read [S4212].
- Lab score: bands are 90 and above good, 50 to 89 needs work, under
  50 poor [S4212]. Weights: LCP 25, CLS 25, TBT 30, FCP 10, Speed
  Index 10 percent [S4213]. TBT carries most weight, so one
  third-party script can move the score a lot.
- Default: test a template, not every URL: home, service, article,
  contact, in mobile; repeat three times and keep the median.
- Depart when: a page has no field data; use the lab trace only to
  find causes and never report the lab score as the client's CWV.
- Trap: chasing a score of 100 while field LCP is already Good.

## 2. Structured data tests

- Decision rule: the Rich Results Test checks eligibility for Google
  rich results [S4222]; the Schema Markup Validator checks syntax
  against the vocabulary (validator.schema.org, opened 2026-12-14).
  Use both.
- Search Console enhancement reports show what Google found at scale;
  an unparsable structured data report lists syntax faults [S4223].
- Default: test the template live, then confirm in the report after a
  recrawl. JSON-LD is the recommended format [S4222]; marked-up
  content should match what the visitor sees; hidden-content markup
  breaks Google's policy [S14025].
- Trap: marking up reviews the business wrote about itself; Google's
  review snippet page limits LocalBusiness and Organization review
  markup to sites that capture reviews about other businesses
  [S17046].

## 3. Bing Webmaster Tools

- Decision rule: add the site, import from Search Console, submit the
  sitemap, then turn on IndexNow [S4215][S4216].
- IndexNow is recommended over the URL submission API; the manual
  and API routes allow 10,000 URLs per domain a day, reset at
  midnight UTC [S4215].
- Bing's guidelines say SEO basics also support Copilot and
  grounding eligibility; they use the same crawl and index base
  [S4221].
- Default: sitemap plus IndexNow key file; check the IndexNow tab. The
  client or web-developer sets this up from your list.
- Depart when: the client's buyers are not on Bing; keep the setup,
  skip the weekly work.
- Trap: pushing every URL daily; submit changes only.


## Read again 2026-12-14

- PageSpeed Insights gives lab data from Lighthouse and field data from
  the Chrome UX Report over the previous 28 days; Core Web Vitals are
  LCP, CLS and INP, rated Good, Needs Improvement or Poor [S14065].
- Change to plan for: the PSI API page says Google plans to discontinue
  the real-world (CrUX) data in that API and recommends the CrUX API
  instead; build scripts on the CrUX API for field data and use PSI only
  for lab data [S14066][S14067].
- The CrUX API returns aggregated real-user data for a page or an origin
  and needs a Google Cloud API key [S14067].
- Structured data tests: the Rich Results Test and URL Inspection catch
  most technical errors; correct markup does not guarantee display
  [S14025].

## Advanced methods

1. Field-first table. For each template record field LCP, INP and CLS
   at the 75th percentile from the CrUX API, with the date; add lab
   traces only for causes.
2. Origin versus page fallback. When a URL has no field data, state that
   the origin figure is used, and which template shares its problem.
3. Median of three lab runs on a throttled mobile profile; never report
   a single run.
4. Third-party audit: list scripts by transfer size and blocking time;
   the owner of each decides keep, defer or remove.
5. Real-device check on a mid-range phone on a UAE mobile network for
   the home and one money page, by the client's team.
6. Release gate: a performance budget per template (LCP target, script
   size) checked on staging.

## Choosing

- Brief: a site with enough traffic for field data. Judge by the CrUX
  figures and fix the worst template first.
- Brief: a new or low-traffic site. Use lab traces and a real device;
  say field data is not available.
- Brief: a tool script for many URLs. CrUX API, not the PSI API field
  fields [S14066].
- Brief: Bing needs. Verify, submit the sitemap, enable IndexNow and
  stop unless desktop traffic justifies more.

## Quality gate

`check-seo-tooling.mjs`, run by the web-developer, flags a speed plan that
reports lab score as field, tests fewer than three templates, or has no mobile
run.

## Hand-off

Per template: field level (page or origin), lab causes, markup test
result, Bing setup state, with dates.

## IndexNow for Bing, as specified

Host a UTF-8 key file (8 to 128 characters) at the host root; submit
one URL by GET or up to 10,000 by POST; `200` means received. A key
file in a subfolder covers only that folder's URLs [S12213]. Google
does not use it; keep the sitemap as the base.
