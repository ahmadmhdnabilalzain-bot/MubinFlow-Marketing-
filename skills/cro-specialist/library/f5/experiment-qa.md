# Experiment QA: the test script before launch

Use before every test goes live, after any change to a running test, and when a
result looks too good. Platform statistics and sample ratio rules are in [test
statistics](../../frameworks/test-statistics.md); this file is the build and
launch inspection.

Decision rule: no test starts until the QA sheet is signed with the
evidence attached; a test launched without it is read as untrusted.

Map: the matrix from "Device and browser matrix"; consent from "Consent
branches"; data from "Tracking and data"; launch from "Soft launch".

## Device and browser matrix

1. List the combinations by share of the client's own traffic: top three
   browsers, phone and desktop, iOS and Android, Arabic and English,
   right-to-left layout. Cover 90 percent of traffic or the top six
   combinations, whichever is fewer [judgment].
2. For each, load control and every variant by forced link and take a
   screenshot. Check layout, buttons, the money path and the form.
3. Check the in-app browsers visitors use (Instagram, WhatsApp, TikTok):
   they often block scripts, and visitors in them would be unassigned.
4. Walk the money path to the end as a test order or lead, with a
   marked test value so it can be filtered out.
Done when every listed combination has its screenshot for each arm
in the sheet (12 per arm at most).

## Consent branches

1. Test with consent given, refused and not yet answered
   ([consent](../../../measurement/consent-and-privacy.md)).
2. Decide the rule in advance: visitors who have not consented are
   either left out of the test and see control, or are assigned with no
   identifier stored. Write which.
3. Check the data for the refused branch against the written rule: left
   out shows the control with no variant event; assigned shows the variant
   with no identifier stored. No cookie either way.
4. Count the loss: share of visits excluded by consent. If over 40
   percent [judgment], the result speaks only for consenters; say so in
   the read-out.

## Tracking and data

1. Fire the exposure event once per visitor per experiment; count
   events in a day of test traffic, expect 1 per visitor.
2. Check the primary metric fires in both arms with the same
   definition ([conversion counting](../../frameworks/conversion-counting.md)).
3. Check no event is renamed mid-test.
4. Check bots and staff are filtered; use the internal-traffic filter.
5. Watch for the A/A idea: before a major build, run both arms with
   the same page for a week; a significant difference about 1 in 20
   times is normal at the 5 percent level, more often signals broken
   assignment [judgment].

## Soft launch

1. Start at low exposure for 24 hours; keep the split.
2. After 1,000 visitors, compute the sample ratio: expected 50/50, ask whether
   the observed split passes the check in [test
   statistics](../../frameworks/test-statistics.md) or the script
   [check-test-build.mjs](../../scripts/check-test-build.mjs). Stop at p below
   0.001. A sample-ratio warning means the observed split differs from the
   planned one [S5541].
3. Check that conversions record in both arms.
4. Raise exposure only after both pass. Record the time and cache purge.

## Choosing

- Full matrix: fits a test on the money path or a sitewide template.
- Short matrix (top three combinations): fits a copy test low on a
  page.
- A/A test: fits a new tool or new data set-up, once; not each test.
- Soft launch: fits every test; skipping it fits nothing.

Failure modes: a variant that works on desktop and not in an Arabic
phone view; double firing by a tag manager; assignment by cookie and a
caching layer; peeking before the plan's date. First check on a ratio
alarm: did the variant slow loading so fewer completed the load?
