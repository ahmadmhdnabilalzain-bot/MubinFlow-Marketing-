# Playbook: run automated UX checks

Verified: 2026-12-16

**Trigger**: a build is on staging, our own site changed or its weekly
routine, or a client reports "something is wrong on mobile" (an
answer in the chat: no watch on their site after delivery, 4rz).
**Inputs**: `landing-page-build` or the live URL list, `landing-page-spec`
(the main action), `measurement-plan` (events to expect), and the
latest `qa-report` to compare against.
**Output**: a dated check report in the format below. It is a section
of the `qa-report` (section 15 of its template); a routine run's
section goes into the next `qa-report` and the change log.

The checks run alone and read only. They submit forms only to a test
inbox or a flagged test route, never to a client's live CRM or phone.

## The five checks

1. **Accessibility scan.** Run an automated scanner (axe-core) on every
   key page and each language, once normally and once with emulated
   `forced-colors: active` and `prefers-reduced-motion: reduce`.
   [S45600] Record counts for the six common failures: low contrast,
   missing alt, missing form labels, empty links, empty buttons,
   missing language. Automated tools find only part of the problems,
   so add a keyboard pass. See
   [accessibility](../frameworks/accessibility-aa.md). Done when each
   page has counts and a list of selectors.
2. **Responsive screenshots.** Load each page at 320, 390, 768, 1024,
   1440 and 1920 pixels, and a phone held sideways, in each
   language the order chose (5bf); save
   full-page screenshots; compare
   against the previous run and flag a pixel change over about 2%.
   [judgment] Also check: no horizontal scroll (document width equals
   viewport width), sticky bars not covering the form, and the main
   button above the fold at 375 by 667. Done when screenshots are
   stored with the build version.
3. **Form and flow tests.** Script the main path: open the landing URL
   with test UTMs, fill the form with valid, invalid and Arabic input,
   submit to the test route, see the thank-you state, and check the
   hidden fields reach the test inbox. Repeat the WhatsApp and call
   links (check the link target only). Done when each path passes or
   fails with the step that broke.
4. **Lab Core Web Vitals.** Run a throttled mobile load three times
   and take the median for LCP, layout shift and blocking time. Compare
   with the budget and the previous run. Lab numbers forecast; the
   field report decides. [S5] Done when the median and the change
   are recorded.
5. **Broken-link crawl.** Crawl internal links and check external ones
   at a gentle rate. Open each flagged item by hand before calling it
   broken: firewalls, login walls and rate limits cause false
   alarms. Done when each flag is marked real, false or blocked.

## Running it with a script

A headless browser (the pack's agents have Chromium with Playwright)
gives the screenshots and the form path; a command-line scanner gives
the accessibility counts. Pass `--trace off` unless debugging. Keep
requests few: five pages at seven widths is thirty-five loads; do not crawl
a live site faster than one request a second. [judgment]

```js
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 375, height: 667 } });
  await p.goto(process.argv[2]);
  const wide = await p.evaluate(() =>
    document.documentElement.scrollWidth > innerWidth);
  console.log(wide ? "horizontal scroll" : "ok");
  await b.close();
})();
```

Checked: run on the agent environment's Chromium with Playwright,
2026-12-06; the URL is passed as an argument.

## Report format

```
UX check <date> <site> <build>
Pages: n  Widths: 7  Languages: as the order chose
A11y: counts per category, new since last run
Layout: pages with scroll, overlap, or >2% change
Flows: path, result, failing step
Vitals (lab, median of 3): LCP, CLS, blocking time, change
Links: flagged, real, false, blocked
Action: Tier 1 done on our site (log id) | prepared (Tier 2) | client
```

## Decisions

- A new accessibility failure on the main path or a failed form path is a
  blocker for a release; stop and tell the operations-manager.
- A broken internal link to a moved page with a certain target: Tier 1,
  on our own site fix and log under
  [auto-fix limits](../frameworks/auto-fix-limits.md);
  everything else is a proposal.
- A vital that regresses by over 20% against the last run: find the
  last change in the log first ([core web vitals](core-web-vitals.md)).

## Failure modes

- Testing a cached or logged-in view: use a clean profile.
- Screenshots that differ because of a rotating banner or carousel:
  freeze animations and mask dynamic areas.
- Spam to the client: a scripted test hit the live form. Always use the
  test route and name the test lead clearly.
- Passing automated scans while a keyboard user is trapped.

## Effort

Five pages (two languages chosen here): about 30 to 60 minutes, mostly waiting
on loads. A full site crawl is a separate half hour. [judgment]

## Choosing

- **Run all five checks, or a subset**: all five before a release (we keep no
  watch on a delivered site, 4qt, 4rz); accessibility and form path alone for
  a copy change. Does not fit: a site whose main path needs a login
  the agent cannot hold; use the client's manual test script.
- **Scanner pass, or manual pass**: the scanner finds only part of the
  faults, so it never proves conformance; add a keyboard pass on the
  top three journeys.
- **Lab once, or three runs**: three throttled mobile runs and the
  median, never one; field data decides whether a problem exists.
- **Crawl scope**: internal links all, external links by sample, so
  third-party rate limits do not mark live pages broken.
- **Trap**: a green report on a staging host with caching and consent
  off; run on the live hostname after release.
