# Navigation speed and field data for a 3D hero site

Verified: 2026-12-16. Read when pages are fast on first load but the
second page, the back button or the field numbers disappoint, and when
a 3D hero site needs real-user measurement. Budgets and subparts are
in [performance budget](performance-budget.md) and [Core Web Vitals](
../playbooks/core-web-vitals.md); this file adds what happens between
pages and how to see the field.

## Back and forward: the back/forward cache

- The back/forward cache (bfcache) keeps a whole page, with its script
  state, so a Back tap restores it at once. It only restores a page
  that did not run an `unload` handler and was not blocked by other
  rules. [S46117]
- Never add an `unload` listener. Use `pagehide`, which fires in the
  same cases and when a page enters the cache. Lighthouse has an audit
  for unload listeners, and third-party tags are a common source. [S46117]
- `Permissions-Policy: unload=()` stops any script, third-party ones
  included, from adding one; it works in Chromium only, so it is a
  guard, not a fix. [S46117]
- `Cache-Control: no-store` on the page itself has historically kept
  it out of the cache; do not send it on marketing pages. [S46117]
- A 3D hero must survive being frozen and restored: on `pagehide` with
  `persisted` true, stop the render loop and release nothing that cannot
  return; on `pageshow` with `persisted` true, restart the loop, rebuild
  a lost context (see the scene fallbacks) and reset any state set on
  first load. [S46117] [judgment]
- The enquiry form must not keep a stale "sent" state after a restore:
  on a persisted `pageshow`, reset the form and the success message.
  [judgment]
- Test in Chrome DevTools: Application, Back-forward Cache, Run Test.
  It lists the reason a page was not restored. Fix the reason, then
  re-run. Expect some navigations to miss the cache even on a clean
  page. [S46117]
- Measurement: a bfcache restore is a new visit for Web Vitals. The
  `web-vitals` library reports again after a restore and tags the
  navigation type (`back-forward-cache`, `prerender`, `restore`); hand-
  written code resets CLS and INP to zero and measures LCP from the
  `pageshow` time. [S46117][S46119]

## Next page: speculation rules

- The Speculation Rules API lets a page ask the browser to prefetch or
  prerender likely next pages. It replaces `<link rel="prerender">`
  and is a hint the browser may ignore, so it is a progressive
  enhancement. [S46118]
- Prefetch downloads the page body only; prerender loads and renders it
  in a hidden tab, so a later click activates it almost at once. A
  prerender costs about the same as an `<iframe>`; one never visited
  wastes memory and bandwidth. [S46118]
- Prerender is same-origin by default. The rules sit in a
  `<script type="speculationrules">` block or in a
  `Speculation-Rules` header. Prefetch is skipped when the device is on
  Battery Saver or Data Saver. [S46118]
- For a marketing site, speculate on the one or two next steps only:
  from the home page to the main service page and the contact page;
  never every link, and never a page that changes state (logout,
  "add", a form action). Prefetch is safe only when the fetch itself
  has no side effects. [S46118] [judgment]
- Never prerender a page that starts a heavy WebGL scene or autoplay
  media at load: start the scene after activation. Check
  `document.prerendering` and the `prerenderingchange` event before
  starting the loop, the video and the analytics hit. [S46118] [judgment]
- Analytics fire once per view: a prerendered page that fires on load
  counts a visit that may never happen. Send the page view on
  `prerenderingchange`, and check the tag manager's preview shows one
  event per activation. [S46118]
- Requests carry `Sec-Purpose: prefetch` or `prefetch;prerender`, so
  the server and logs can tell them from visits. Do not count them as
  sessions or leads. [S46118]
- Sites with consent logic: do not set cookies or fire tags in a
  prerender before consent is known; treat activation as the page view.
  [judgment]
- Keep the rules in the build file; a rule list is tested like a
  redirect list. Remove it if INP or memory worsens in the field.

## Field data on a 3D page

- Lab runs (Lighthouse, a profile on a fast laptop) show the build;
  the field shows the visitors. Use both and report the 75th
  percentile, split by phone and desktop. Thresholds and sources are in
  [Core Web Vitals](../playbooks/core-web-vitals.md).
- Add the `web-vitals` library (Apache-2.0, a small module that reports
  LCP, INP and CLS) and load its attribution build: it names the LCP
  element, the time before it loads and renders, and the INP target
  and its phases. [S46119]
- Send each metric once to the site owner's analytics, never to us on a
  client's site (4rz), with a short
  label: page, language, device class, navigation type, the scene tier
  shown (scene, reduced, video, poster), and the attribution fields.
  Keep it
  free of personal data and respect consent. [S46119] [judgment]
- The scene-tier label is the point: a 3D site's field numbers are a
  mix of tiers, and the average hides the tier that fails. Report
  each tier separately.
- Read the LCP attribution first. If the LCP element is the canvas or
  the poster, the load delay and render delay show whether the fix is
  the poster, the scene start or the font. [S46119]
- Read the INP target next. A slow interaction on the scene (drag, a
  scroll-linked handler) points at the render loop sharing the main
  thread; see [scroll and frame budgets](scroll-and-frame-budgets.md).
- A field gap between phone and desktop is normal; a gap between
  languages is not. If Arabic pages are slower, check font weight
  (Arabic families are large), the font swap and layout shift on swap.
  [judgment]

## Done when

- No `unload` listener on any page (scan with Lighthouse); the DevTools
  bfcache test passes on home, service and contact pages, or each
  failure has a stated reason.
- Rules for speculation, if used, list at most two next pages and
  contain no state-changing URL; one analytics event per view.
- A field report by tier and language exists, or the build file says
  there is not yet enough traffic and that the client reads it later.
