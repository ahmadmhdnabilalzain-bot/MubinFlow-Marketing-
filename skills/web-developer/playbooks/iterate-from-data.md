# Playbook: improve a site from analytics, heatmaps and tests

Verified: 2026-12-10

**Trigger**: our own site's monthly review, or a client's new order
about a drop, a first-month read or an experiment result, on exports
they send; no watch on a delivered site (4qt, 4rz).
**Inputs**: `measurement-plan`, analytics export or linked-platform
read, `site_speed` readings, session tools if installed, the previous
`qa-report`.
**Output**: a ranked list of findings, each with evidence, cause,
fix, owner and expected effect; handed to the operations-manager and
the cro-specialist.

The rule: behaviour data says where people leave; only research says
why. Do not change a design on a heatmap alone. [judgment]

## Steps

1. **Check the data first.** Events fire once, consent is respected,
   no bot spike, no tag change last week. See
   [tracking](tracking-implementation.md). Done when you can say the
   numbers are trusted or why not.
2. **Draw the funnel** for the money task: visits, step 1, step 2,
   form start, form submit, confirmation. Done when each step has a
   count and a drop percentage.
3. **Segment before concluding:** device, language, source, new or
   returning, city. Done when the drop is located: for example phone,
   Arabic, paid social. Averages hide the fault.
4. **Look at behaviour tools for the located drop.**
   - Click and scroll maps show where attention and taps go.
   - Session recordings show rage clicks, dead clicks, form abandon.
   - Microsoft Clarity offers heatmaps, session recordings and consent
     handling in one tool; read its current consent-mode docs before
     installing. [S207]
   Done when the located drop has two or three observed behaviours.
5. **Write the hypothesis** ("phone Arabic visitors abandon at the
   phone field because the keyboard type is wrong") and the cheapest
   test: a fix you can verify, or a test.
6. **Choose: fix or test.** Fix at once what is plainly broken (error,
   overlap, wrong keyboard). Test a preference or a change with
   unclear direction; hand to the cro-specialist; see
   [A/B hooks](../frameworks/ab-test-hooks.md).
7. **Prove the change:** same measures, same segment, a full
   business cycle (at least two weeks) before calling a win.
   [judgment]
8. **Log the learning** so the next review starts from it.

## Numbers a senior holds

- Core Web Vitals pass at the 75th percentile: LCP 2.5 s, INP 200 ms,
  CLS 0.1. [S1] Check field data for the segment, not the average.
- Read a trend over four weeks; ignore single-day moves under about
  20% on low traffic. [judgment]
- Session-recording sample: watch at least 20 sessions of the located
  segment before naming a cause, but only where the
  [recording rule](#privacy-rules-for-behaviour-tools) allows
  recording the page at all. [judgment]
- A/B results: do not stop early; sample ratio mismatch means stop
  and check.

## Privacy rules for behaviour tools

- Recording tools capture screens and may capture personal data. Mask
  form fields, payment pages and anything medical; load them only
  after analytics consent; list them in the tag register. See
  [consent and trust](../frameworks/consent-and-trust-design.md).
- **Recording rule (the one rule; others point here).** On any page
  with health, payment or identity fields, never record: no session
  recording, and no heatmap that captures field content. Use
  blind model runs on test data, funnel data and the form's own
  error counts instead. On every other page, record with all inputs
  masked by default and unmask nothing. The 20-session sample applies
  only to pages that pass this rule.

## How this agent gets the result

- It reads analytics through the linked platform where granted
  (`platform_read`) and speed with `site_speed`; it sees a page with
  `site_look`.
- Heatmaps and recordings are exported by the client's tool; the agent
  works from the screenshots and notes it is given and says which it
  did not see.
- It never installs a session tool on a live site alone (a Tier 2
  change); see [auto-fix limits](../frameworks/auto-fix-limits.md).

## Failure modes

- Conclusion from a heatmap on 100 visits.
- Mixed language and device averages.
- A test read before the cache and consent behave the same for every
  variant.
- Fixing the page when the ad promise is the problem.

## Worked example: Sahaab Skin Clinic

Month two: bookings flat. Funnel: 3,400 visits, 410 form starts, 61
submits. Segments: phone Arabic starts 80 and submits 4. The field error
counts and a blind run on test data show the Arabic page's mobile number field
opening a
text keyboard and rejecting `05` with a space. Fix: `type="tel"`, accept
spaces, test again in Arabic; follow with two weeks of data.

## Choosing

- **Fix, or test**: fix at once what is plainly broken (an error, an
  overlap, a wrong keyboard); test a preference or a change with
  unclear direction, and hand it to the cro-specialist.
- **Fix the data first, or iterate on it**: if events fire twice or
  consent is not respected, repair tracking before reading any trend.
- **Segment, or the average**: segment by device, language and source
  before concluding; an average hides an Arabic-phone drop.
- **Heatmap and replay, or funnel numbers**: funnel to locate the drop,
  behaviour tools to explain it, and only with privacy rules in place.
- **How long**: at least two weeks, one business cycle, before a win.
- **Does not fit**: a page with too few visits to read a change; use
  blind model runs and the client's enquiry log instead, recruiting no
  real people ([user research](user-research-and-usability.md)).
