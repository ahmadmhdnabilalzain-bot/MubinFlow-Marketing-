# Web QA: measured rows for a page or a site

Read with [review a website](../../playbooks/review-a-website.md) and the
[website standard](../../frameworks/website-standard.md). Those say what a good
site is;
this file says which number answers which row and how to get it with open
tools. Verified: 2026-12-13. Tags: [S#] source; [judgment] pack rule;
[run here] executed on this host (Lighthouse 13.8.0, axe-core 4.14.1,
Playwright 1.63 with Chromium, ImageMagick 6, Node 22).

## 1. Core Web Vitals, and what "pass" means

Thresholds [S6809] [S6810] [S6811] [S6812]:

- LCP (loading): good at 2.5 s or less.
- INP (responsiveness): good at 200 ms or less; poor above 500 ms.
- CLS (visual stability): good at 0.1 or less; poor above 0.25.

A page passes when all three meet their targets at the 75th percentile of
real page loads, split by mobile and desktop [S6809]. That is field data:
real visitors, collected by the browser. A lab run (Lighthouse, a script)
is a single load on one machine and cannot say "passes"; it says "would
likely" [judgment]. A site with no visitors yet has no field data: write
`held: no field data` and give the lab row.

Rule: every web verdict names which kind of number it holds, field or lab,
and the device and network profile of the lab run.

Starting point for a lab run: mobile profile, a clean browser profile,
three runs, the median [judgment]. Depart when the page is behind a login
or a cookie wall (script the state first) or when the client's real
audience is on desktop fibre (add that profile).

### What a lab run looks like [run here]

A 20-line test page served locally and loaded by Lighthouse 13.8.0
(`--only-categories=performance,accessibility,seo`):

- Performance 1.00; LCP 0.6 s, CLS 0.009, Total Blocking Time 0 ms, First
  Contentful Paint 0.6 s.
- Accessibility 0.43 and SEO 0.73. Failing audits: `document-title`,
  `html-has-lang`, `image-alt`, `landmark-one-main`, `meta-description`.

So a perfect performance score sat beside a failing accessibility score
on the same page. Never carry one category's score as the page's score.

Lighthouse weights its performance score by metric (version 10 table):
First Contentful Paint 10 per cent, Speed Index 10, Largest Contentful
Paint 25, Total Blocking Time 30, Cumulative Layout Shift 25 [S6813].
Lighthouse's own page says the weights change over time; read the current
table before you quote it. INP is a field metric and is not in the lab
score; Total Blocking Time is the lab stand-in [S6813] [judgment].

Trap [run here]: the same page gave CLS 0.05 in a Playwright run that
watched `layout-shift` entries for 1.2 s after load (an element moved 120
px at 300 ms), and 0.009 in Lighthouse. They measured different windows
and viewports. Compare like with like, and write the viewport.

Layout shift probe, as run (add before the page loads, read after):

    new PerformanceObserver(l => { for (const e of l.getEntries())
      if (!e.hadRecentInput) window.__cls += e.value })
      .observe({type:'layout-shift', buffered:true})

Choosing: Lighthouse for a pre-launch lab row on every page type; the
real-user field report for a live site (CrUX, the client's analytics, the
`web-vitals` library); a Playwright probe when you need the shift's
element and time. Not Lighthouse alone for a verdict on a live
site.

## 2. Performance budget rows

Rows the reviewer can answer with a lab run [judgment], written as pass
conditions the maker was given before building:

- LCP 2.5 s or less on the mobile profile; the LCP element named
  (usually the hero image or heading) and, for an image, not lazy-loaded.
- CLS 0.1 or less; every image and embed has width and height or an
  aspect ratio; fonts set `font-display` so text does not jump.
- Total Blocking Time under 200 ms [judgment]; the largest script named
  when it is not.
- Page weight and request count written, not graded: a rich 3D site is
  allowed (the web developer pack), if it loads
  progressively, keeps interaction quick and has a fallback (`LEDGER.md`
  4gv).
- Arabic edition: the same budget; Arabic web fonts are larger, so the
  font file size is its own row.

## 3. Cross-browser and device matrix

Rule: test the engines your visitors use, in the layouts the site ships
(left-to-right and right-to-left), at the sizes the CSS breakpoints name,
not every browser that exists [judgment]. Compatibility data is from
Baseline and MDN [S6828] [S6829].

Starting matrix for a UAE client site [judgment]:

- Chrome and Edge on desktop (the Chromium engine).
- Safari on iPhone: the engine every iOS browser uses; the row that
  breaks most often (viewport units, `position: sticky`, video autoplay,
  form zoom under a 16 px font).
- Chrome on Android, mid-range phone width 360 to 412 px.
- Safari on a Mac and Firefox: one pass each for layout and forms.
- Each at 390 px (phone), 768 px (tablet) and 1440 px (laptop), in each
  language the client chose (Arabic with `dir="rtl"`).

Method: Playwright's `chromium`, `firefox` and `webkit` projects run one
script on three engines. On this host only Chromium is installed
[run here], so the other two are `held for machine check`. WebKit in
Playwright is the engine, not the iPhone Safari app; a real-device pass is
made only on the owner's own site; for a client, emulate and state a
WebKit pass as an engine pass.

Choosing: a brochure site: Chromium and WebKit, phone and laptop. A shop
or booking flow: add Firefox and a payment-flow run on the emulated
iPhone route (a real iPhone only for the owner's own site). A web
app with heavy canvas or WebGPU: add the feature's own
fallback test; Baseline says whether the feature is widely available.
Do not test old browsers the analytics show nobody uses.

Trap: a screenshot that looks right at 1440 px and breaks at 390 px with
Arabic. An Arabic string is often longer in a button, short labels most of
all, and icon order flips [judgment]; test the longest set string.

## 4. Visual regression and screenshot diff

Purpose: after a change, show what moved. It finds unintended change; it
does not judge whether the new look is good.

Tools [run here]:

- Playwright `toHaveScreenshot`: `threshold` is the per-pixel perceived
  colour tolerance, 0 strict to 1 lax, default 0.2; `maxDiffPixels` is the
  allowed count of different pixels, unset by default [S6817]. Baselines
  live next to the test and are committed [S6817].
- pixelmatch: `threshold` 0 to 1, default 0.1, anti-aliased pixels
  ignored unless `includeAA` [S6819]. It returned 2,501 different pixels
  between two test images that differed in a 60x40 patch [run here], the
  exact patch area: a mismatched count is a count of pixels, not a share.
- ImageMagick `compare -metric AE -fuzz 2%` gave 2,501 as well [run here];
  `-metric RMSE` gave 9461 (0.144 normalised).

Trap [run here]: ImageMagick 6 refuses `-metric SSIM` ("unrecognized
metric type"). Use AE or RMSE with a fuzz, or version 7.

Rules:

- Same machine class, same browser build, same fonts, same viewport,
  animations off, dynamic content (dates, ads, carousels, cookie banner)
  masked or frozen. A diff from a different OS font is noise
  [judgment].
- Fail on a pixel count and on a region: a one-pixel line of
  anti-aliasing is not a finding; a 60x40 block is.
- The first run writes the baseline: a baseline is a claim that the page
  was right, so a reviewer signs the baseline, not the tool.

Choosing: Playwright's own snapshots when the team already writes
Playwright tests; `compare` or pixelmatch for two PNGs from a script or
two staging builds; a hosted visual service only if the owner approves a
cost (`needs the owner`). Not a pixel diff for a page whose content
changes daily; compare the layout boxes instead.

## 5. Accessibility, automated part

axe-core 4.14.1 run in Playwright against the test page with
`runOnly: ['wcag2a','wcag2aa','wcag22aa']` [S6815] [run here] returned
`document-title` (serious), `html-has-lang` (serious), `image-alt`
(critical). Rule tags map to WCAG levels [S6815]. pa11y wraps either the
HTML_CodeSniffer or axe runner and sets an exit code from `--threshold`
[S6816].

An automated tool finds a share of the failures; it cannot judge alt-text
quality, focus order sense, or a keyboard trap's cost [judgment]. Pair it
with the manual rows in
[accessibility rows](../../frameworks/accessibility-rows.md).
Target size: on a phone anything tapped is 44 by 44 px or more (48 for the
main action), 8 px apart; only a link inside a running sentence is exempt.
WCAG 2.2 AA asks less
[S6824]; that is not our line. Text spacing must survive line height 1.5,
letter spacing 0.12 and
word spacing 0.16 times the font size [S6825]. Both are testable with
a script that injects those values and screenshots.

## 6. Links, redirects and structured data

- Links: crawl the sitemap or the rendered page's `<a href>` list and
  request each with `curl -s -o /dev/null -L -w "%{http_code}
  %{num_redirects} %{url_effective}\n" URL` [run here]. A missing page
  returned 404 for a made-up path on example.com [run here]. Pass: no 4xx
  or 5xx on internal links, and no chain over one redirect hop for a
  link the page itself ships [judgment]. Check `tel:`, `mailto:`, WhatsApp
  and QR targets by the contact-points routine
  ([check contact points](../../playbooks/check-contact-points.md)).
- Language and direction: `lang` and `dir` on the root; hreflang
  pairs return to each other
  ([Arabic edition rows](../../frameworks/arabic-edition-rows.md)).
- Structured data (JSON-LD): parse every `application/ld+json` block. A block
  with a missing closing brace failed JSON parsing with "Expecting ','
  delimiter" [run here]; a block that does not parse is silent to search
  engines. Google's structured-data policies require markup to match visible
  content [S6826]; the Rich Results Test is a web page, not a script here, so
  the check is the parse and the field rules above.

## 7. The web QA hand-in

For each page tested: URL, build or date, the device and network profile,
the field or lab flag, the numbers (LCP, CLS, TBT, INP if field), the
matrix cells run and the cells held, the axe violations by id and impact,
the diff count against the signed baseline, the broken links by status,
and the structured-data parse result. Rows not run say why.
