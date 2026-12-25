# Framework: SXO, the page a searcher lands on

Verified: 2026-12-16.

Use when: a page ranks but its visitors leave, call or book too rarely;
when a new page or template is planned; when the audit's SXO rows are
filled ([audit](../playbooks/seo-audit-run.md)). Strand definition
(LEDGER 4kw): SXO is search experience: the page a searcher lands on
answers the intent, loads fast, reads well on a phone and leads to the
next step. SXO is where SEO and conversion meet; the SEO specialist
finds and specifies, the `cro-specialist` owns tests and conversion
reading, the `web-developer` builds. No ranking and no conversion lift
is promised.

## What Google says, and what it does not

- Google has no single page-experience signal; its core ranking systems
  use many signals that align with it. Core Web Vitals are used by the
  ranking systems; the other aspects (mobile display, security, no
  intrusive interstitials, clear main content) do not directly lift
  rank but make a page satisfying to use. [S17028]
- Good scores do not guarantee a top position; for many queries plenty
  of helpful pages exist, and a better page experience can then
  decide. [S17028]
- Google's generative AI guide lists a good page experience (all
  devices, low latency, main content easy to tell apart) among the basics
  [S46130]. SXO is therefore worth doing for people first and for the
  search strand second. [judgment]
- Mobile-first indexing: the mobile page is what is indexed, so content,
  metadata and structured data must match the desktop page. [S9505]

## The five checks

Run them on the live page, on a phone, for each page that earns or
should earn organic visits. Each check has a pass line; "not read"
is allowed and written down.

1. **Intent match.** Open the results page for the page's query from a
   UAE location ([intent](search-intent-serp.md)). Does the page type
   match what ranks (price list, service page, guide, comparison)? Does
   the title and H1 promise what the page delivers? Pass: same type and
   the first screen repeats the promise.
2. **Above-the-fold answer.** On a phone (about 390 by 844 pixels
   viewport), the first screen holds the answer or the offer, a trust
   cue, and one next step. Pass: no scrolling needed to know what the
   page is, who it is for and how to act; on booking and buying pages
   also what it costs ("from AED n", dated, only a figure the client
   supplied). A hero image, slider or video alone is a fail.
   [judgment]
3. **Speed.** Field data first: LCP 2.5 s or less, INP 200 ms or less,
   CLS 0.1 or less at the 75th percentile
   ([Core Web Vitals](core-web-vitals.md)).
   Lab runs show causes, not the verdict, and are "measured once, in a
   lab". The slow template is fixed first, not the whole site.
4. **Phone reading.** Text readable without zoom, tap targets spaced,
   no horizontal scroll, the same content as desktop [S9505], no
   interstitial covering the content on arrival [S17028], and Arabic
   pages laid out right to left with line breaks that do not break
   numbers or AED amounts (the web-developer's right-to-left layout rules).
5. **Next steps.** Every page has one primary step (book, quote, call,
   WhatsApp, directions) and one secondary step (the next page a
   reader of that intent needs), as crawlable links with descriptive
   anchors ([architecture](architecture-linking.md)). An informational
   page without a next step is a leak. Pass: a reader on that page can
   reach the money page in one click.

## Method (in order)

1. **Pick pages by value.** Join Search Console pages to conversions:
   high impressions with low conversion rate from organic come first.
   Do not touch a page that already converts well and holds position
   ([do not touch](../playbooks/on-page-change-set.md)).
2. **Run the five checks** and record pass, fail or not read per page
   with a screenshot path and the date.
3. **Diagnose by cause:** intent mismatch (wrong page type), answer
   buried, slow template, hostile phone layout, no next step. One
   primary cause per page.
4. **Specify** the change as `seo-change-set` rows with the strand SXO,
   a before and after check, and the report line
   ([change set](../playbooks/on-page-change-set.md)). Layout and copy
   decisions on conversion go to the `cro-specialist`; code to the
   `web-developer`; Arabic copy to the copywriter and Arabic editor.
5. **Test or roll out with monitoring.** Where traffic allows, a split
   test run by the `cro-specialist`; for low-traffic UAE sites a
   before-and-after read with a stated window and an honest range
   ([small samples](../../measurement/small-sample-decisions.md),
   [SEO tests](seo-test-designs.md)). Change one class of thing at a time
   and date it.
6. **Re-read** the checks after launch and at 30 and 60 days.

## Joint work (who does what)

| Step | SEO specialist | `cro-specialist` | `web-developer` |
|------|----------------|------------------|-----------------|
| Page choice and intent | Owns | Reviews | Informed |
| First-screen content | Specifies answer | Owns layout and test | Builds |
| Speed and phone layout | Measures, ranks | Reviews friction | Owns fixes |
| Next-step links | Specifies anchors | Owns calls to action | Builds |
| Read-out | Search reading | Conversion reading | Release check |

Conflicts (a layout that tests well but hides the answer text; a
script that speeds one page and breaks rendering) go to the
performance-lead with both readings
([cross-functional](../playbooks/cross-functional-alignment.md)).

## Measuring (report line)

- Per page: organic conversion rate or enquiries per 100 organic visits,
  from analytics with the call and WhatsApp events counted
  ([attribution](../playbooks/revenue-attribution-forecast.md)); field
  vitals pass rate; scroll or tap on the primary step where tracked.
- Where tracking is missing the cell reads "Not known:" with how it will
  be found; never zero.
- Read together with clicks: clicks up and conversions flat is an SXO
  signal; clicks flat and conversions up is also a result. Report both.

## Decisions a senior makes

- Speed project or content project first? The one with the larger
  measured gap on money pages; Core Web Vitals alone will not lift
  rank ([Core Web Vitals](core-web-vitals.md)).
- Pop-ups, chat widgets, cookie banners? They are fine if they do not
  cover the main content on arrival [S17028]; test them against the
  first-screen check.
- 3D, scroll and motion heroes? Keep them if the answer text is still in
  the page and the first screen holds the answer
  ([3D and scroll sites](seo-for-3d-and-scroll-sites.md)).
- One page for English and Arabic? No: pair pages, each native
  ([multilingual](../playbooks/multilingual-seo.md)).

## Choosing

- Brief: ranks on page one, few calls. Checks 2 and 5 first.
- Brief: slow shop. Check 3 on the product and category templates.
- Brief: new site order. Put the five checks in the site brief before
  the design is final ([site order](../playbooks/site-order-seo-brief.md)).
- Brief: informational guide with many visits and no leads. Check 5,
  then 2.

## Failure modes

- Judging the page on desktop only. Detect: no phone screenshot.
- Lab score as the result. Detect: no field data and no date.
- A next step that sends the reader off the money path. Detect:
  primary step goes to a general page.
- A fix that hides text for design. Detect: answer text missing from
  the rendered page.
- Claiming a conversion lift from clicks. Detect: no conversion data.

## Worked mini-example: Rimal Roastery

A fictional Dubai coffee seller's "gift box" page sits at position 4 for
a December query and converts at 0.8 per cent of organic visits
(illustrative). Check 1 passes (same page type). Check 2 fails: the
first phone screen is a large photo and a slogan; price and delivery
dates are on the third screen. Check 3 passes. Check 5 partly fails:
the only step is a footer link. Cause: answer buried. Change set row
(strand SXO): price from AED, delivery dates and an order button on the
first phone screen. The `cro-specialist` approves the layout, the
`web-developer` builds it. Report line: orders per 100 organic visits,
before and after over four weeks, with the stated range; no lift is
promised.
