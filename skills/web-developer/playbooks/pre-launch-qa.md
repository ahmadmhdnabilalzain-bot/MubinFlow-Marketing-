# Playbook: pre-launch QA

Verified: 2026-12-06. Vitals targets re-read 2026-12-14 [S20655].

**Trigger**: a page, site or store change is ready for sign-off and the
client's release.
**Inputs**: staging URL, `landing-page-spec`, `measurement-plan`, the
build file (`landing-page-build`); `seo-change-set` when changes
come from it.
**Output**: `qa-report` ([template](../templates/qa-report.md)) with
evidence, signed off by the operations-manager.

Run on staging; repeat the smoke part on live after release.

## Order of the run (long tasks first)

1. List every check with its run time: link crawl, throttled-mobile
   traces and scans (minutes), form and tracking tests (minutes of
   hands-on work), content and language reads (short).
2. Start the long, unattended ones first: the crawl (step 3), the
   throttled traces (step 6) and the accessibility scan (step 7).
3. While they run, do the hands-on checks (steps 4, 5, 8 to 11).
4. Read each trace longest task first: a task over 50 ms on the main
   thread is a long task; fix the longest, re-run, then the next.
   Done when the top task is under 50 ms or its cause is logged.
Worked case: crawl 12 min, three traces 6 min, scan 4 min, forms and
tracking 40 min by hand. Started first, the three jobs finish inside
the 40 minutes; run in step order, the day grows by 22 minutes.
[judgment, arithmetic]

## Steps

1. **Freeze.** Note the build version and commit. Done when the report
   names what was tested.
2. **Devices and browsers.** No real handsets are held (LEDGER 4cx).
   Run an emulated phone profile (Chromium device mode, touch and
   throttling on) for iPhone-class Safari and mid-range Android
   Chrome, a desktop Chrome, and a WebKit or Firefox engine run
   where available, at 320, 390, 768, 1024, 1440 and 1920 px and a
   phone held sideways. The set follows the
   client's analytics; if none, use that set. [judgment] A line not
   run on the named engine is UNVERIFIED, with its residual risk
   (for example "iOS Safari toolbar and keyboard behaviour not
   observed"), per [pre-handoff](../checklists/pre-handoff.md).
   Done when each row has pass or a logged defect with a screenshot.
   Responsive pass: tables and complex content at 320 and 375 px
   scroll inside their own block, never the page [S250]; sticky bars,
   forms and navigation work at every width.
   Label each line tested, partly tested, untested or blocked (name
   the blocker); never a bare "pass" for what was not run.
2b. **Interactive components.** Reach each by keyboard and by
   touch at 390 and 1280 px, in every order language: header and footer
   nav, dropdowns and mega menus (open, close on Escape, no hover
   trap), the mobile menu (open, close, focus returns), search (empty,
   no result, Arabic query), filters, sorting and pagination (state
   kept after back, URL reflects it), tabs, accordions, dialogs and
   drawers (focus in, focus back, Escape closes), video controls
   (play, mute, captions, pause), download links (opens, right file,
   size stated), sign-in and booking states. Each with its empty,
   loading, success and error case. Done when every control in the
   [qa-report](../templates/qa-report.md) components table has a
   result.
   **Console and network** on first load and after each interaction:
   no console error, no failed or blocked request, no third-party
   call outside the script register. Record the counts.
3. **Links.** Crawl every link and button: internal 200, external
   reachable, `tel:` and `wa.me` targets are right, anchors land
   below the sticky header. Open flagged links by hand because
   firewalls and login walls cause false reports.
4. **Forms.** Submit valid, invalid, empty, Arabic, long and duplicate
   entries; check validation messages in the page language, the thank-you
   state, the CRM record with all hidden fields, the notification, the
   failure path and spam rejection. [forms](forms-crm-whatsapp.md)
5. **Tracking.** Run the test that closes the
   [tracking playbook](tracking-implementation.md) and attach the log.
   Done when each event shows once per action with consent granted and
   no ad event with consent denied.
6. **Speed.** Measure on a throttled mobile profile against the budget;
   record LCP, INP or total blocking time, CLS, page weight and
   request count. Field data is shown only when enough real visits
   exist, so use lab data and say so. [S5] Done when the three vitals
   targets (2.5 s, 200 ms, 0.1) are met in lab or the gap is accepted
   in writing. [S1] web.dev defines a pass as all three met at the
   75th percentile of page loads, mobile and desktop segmented; LCP
   is measured from when the page starts loading, INP at 200 ms or
   less, CLS at 0.1 or less. A lab run is one load, so it cannot
   claim the 75th percentile; report it as lab. [S20655]
7. **Accessibility.** Automated scan plus keyboard, 200% zoom and a
   the accessibility tree (no screen reader is run: write that check
   UNVERIFIED with its risk):
   [accessibility](../frameworks/accessibility-aa.md).
   Done when no failure in the six common categories remains. [S11]
   Pause rule, WCAG 2.2.2 (Level A): anything that moves, blinks or
   scrolls by itself, lasts over five seconds and sits beside other
   content (hero loop, ticker, carousel, scene) has a pause, stop or
   hide control; auto-updating content has one or a frequency
   control. Done when each such item shows its control, reached by
   keyboard before the item ends. [S39111]
   [3D and motion](../library/rich/accessibility-3d-motion.md)
8. **Language and direction**: every order language renders (5bf), the
   switch keeps the page, `lang` and `dir` correct, no mixed-direction glitches.
9. **Search basics**: one h1, title, description, canonical,
   `noindex` as specified, hreflang pairs reciprocal, sitemap and
   robots unaffected, schema validates if present, redirects tested.
   Social preview: `og:title`, `og:image` and `og:url` present and
   the image address resolves, link text matches the page. [S45800]
   Preview cards cache on the platforms; a live card is not read
   here, so mark it UNVERIFIED.
   [S137][S138][S140]
10. **Security and privacy**: HTTPS everywhere, no mixed content,
    headers set as agreed, no secrets in source, consent banner works
    in every order language, cookies after reject match the plan.
    [security](../frameworks/security-basics.md)
11. **Content match**: price, offer, phone, address, hours and claims
    equal the approved copy; regulated wording unchanged from the
    approved text.
12. **Rollback**: restore point exists and a rollback step is written
    with an estimated time.
13. **Sign-off**: list defects by severity; submit to the
    operations-manager.

## Severity and the sign-off rule

- **Blocker**: form, checkout, call button or tracking of the main
  conversion fails; page not usable on a phone; wrong price or claim;
  data exposed. No sign-off.
- **Major**: a vital misses target by over 20%; an accessibility
  failure on the main path; Arabic layout broken. Sign off only with the
  operations-manager's written acceptance of each defect. [judgment]
- **Minor**: cosmetic, off the main path. Sign off and log.

## After the client releases (smoke test on live)

Within 15 minutes: home or landing page loads, one form lead reaches
the CRM, one tracking preview confirms events, the thank-you state,
the call button, the language switch. On our own site watch 60 minutes, then at
24
hours compare event counts with the previous week; a client gets these
checks in the guide (4rz).

## Failure modes

- Testing only your own fast desktop.
- Testing English and assuming Arabic passes.
- Tracking tested with an ad blocker on, so nothing fires and nobody
  notices until later: turn blockers off for the tracking test and on
  for a usability check.
- Cache serving the old page after release: purge and re-check.
- Passing a lab score and ignoring the field metrics a week later.

## Effort

Landing page: one to two hours. Small store change: two to four hours.
New store: one to two days. [judgment]
