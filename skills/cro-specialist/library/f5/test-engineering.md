# Test engineering: flicker, delivery, caching and where the test runs

Use when a test is about to be built, when a variant "flashes" the original,
when a test tool slows the page, or when a client asks whether a test needs a
developer. Statistics are in [test
statistics](../../frameworks/test-statistics.md); platform choice in
[tools](../../tools.md).

Decision rule: pick the delivery route by what changes. Text and style
on a page: client-side tool. Layout, price, logic, checkout: server
side or flag. Whole templates on a hosted store: the store's own
test feature.

Map: flicker from "Flicker"; routes from "Four delivery routes";
caching and edge from "Caching and edge"; measuring from "Measure it";
the choice from "Choosing".

## Flicker

Flicker is the original showing for a moment before the variant. It
happens because a client-side tool loads, decides and rewrites after
the browser has already painted.
- The usual fix is an anti-flicker snippet that hides the page until the
  tool is ready; it is synchronous, blocks rendering and so slows first
  paint [S5514][S5515]. A timeout releases the page if the tool is late.
- Options in order: (1) run no tool on pages with no test, and remove
  the snippet when idle [S5515]; (2) load the tool early, non-blocking,
  with the snippet limited to the tested elements, not `body`
  [S5514]; (3) make the change on the server or in a flag so there is
  nothing to hide; (4) accept brief flicker on low-stakes text [S5514].
- Own run on 2026-12-13 (Chromium, simulated 600 ms tool delay):
  no snippet showed the original for 598 ms; a hide-everything snippet
  showed it for 0 ms but left the page blank for the same 600 ms (the
  cost moves to load time); a server-rendered variant showed neither.
  Treat the numbers as a model, not your site's.
Trap: a snippet timeout set long (4 seconds) turns a slow tool into a
blank page for slow phones; set 500 to 1,000 ms [judgment] and send
visitors who time out to the control, flagged in the data.

## Four delivery routes

1. Client-side visual editor: a script alters the page after load.
   Fits headline, image, order of blocks. Pitfalls: flicker, script
   weight, breaks when the theme updates.
2. Client-side code in a tool: same route, with hand code; needs a
   developer review and the QA of [experiment QA](experiment-qa.md).
3. Server side or flag: the server picks the version before HTML is
   sent ([feature flags](feature-flags.md)). No flicker, can test
   logic, price, search ranking; needs a developer.
4. Platform feature: a store's built-in test of themes or checkout,
   which compares whole set-ups, not single elements [S32].
Starting point: route 1 for copy tests under a monthly page budget of
one script; route 3 for anything that touches price, stock or the
checkout. Depart: a hosted builder that allows only route 1 or 4.

## Caching and edge

- A page cached by a CDN may serve the same HTML to everyone. If the
  variant is chosen on the server, the cache key must include the
  assignment (a cookie value) or the first visitor's version is
  served to all; that makes arms equal in a way that looks like no
  effect or a ratio error [judgment].
- Choose the version at the edge (a worker or edge function) when the
  site is cached hard and the change is layout; check the CDN vendor's
  documentation on the day for limits and price [judgment].
- Keep the assignment cookie first-party, set once, with the same
  lifetime as the test; ask the compliance lead about consent
  ([consent](../../../measurement/consent-and-privacy.md)).
- Purge or bypass the cache for the tested URL when starting and
  stopping, and record the time.

## Measure it

1. Record the time from first paint to the variant being visible on
   a mid-range Android phone on 4G throttling in the browser's tools.
   Pass: variant visible within 200 ms of first paint [judgment].
2. Compare Core Web Vitals with and without the tool ([page
   speed](../../frameworks/page-speed-and-mobile.md)). Pass: no Core Web Vital
   moves from good to needs improvement. A test that fails speed is not run.
3. Check the data: variant assignment count by arm over the first day.
Done when the three results are in the plan.

## Choosing

- Client-side editor: fits marketing-led copy tests on a lightly
  cached site with a monthly budget of script weight; does not fit price
  or checkout tests.
- Server side or flag: fits a client with a developer and tests of logic;
  does not fit a no-code site.
- Platform feature: fits a hosted-store client with enough traffic for
  theme-level tests; it cannot test one element.
- Edge: fits a heavily cached, fast site; adds engineering and cost.
- No tool: fits a client below the traffic floor; use [low-traffic
  pages](../../playbooks/low-traffic-pages.md).
Paid tools (Optimizely, VWO, AB Tasty, Convert): needs the owner.
First check when a test shows flicker complaints: is the snippet hiding
`body` for every page?
