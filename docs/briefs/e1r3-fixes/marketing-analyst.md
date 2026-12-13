ROLE: WORKER

# E1R3 fix: marketing-analyst

Read docs/briefs/e1r3-fixes/COMMON.md first; it holds the setup,
scope, owner rules, landed test and report. Branch
claude/e1r3-fix-marketing-analyst.

Pack root: skills/marketing-analyst/ (called "the pack" below). One
new script, skills/marketing-analyst/scripts/pull-checks.mjs, with its
own test next to it. Subcommands: compare (two pulls of the same dates
from a CSV of date,value: per-date change, the largest change, and
whether older dates were restated), band (a ratio or percentage gap
against green, amber and red limits: prints the band), dup-ratio
(platform purchases against backend orders per day: prints the ratio,
the excess and the alert level). One short function each; each prints
its inputs and its working. Tolerances are never retyped: the script
reads them from arguments, and the playbooks quote the shared table in
skills/measurement/data-quality-checklist.md, section "Tolerances".

## Fixes

F1. Reading a coefficient with the wrong sign.
Method, in `playbooks/measurement-method.md`, new step 6a after "Read
it": a coefficient with the wrong sign, or an implausible size, has
three causes to test in order, not one. (1) Collinearity: the channel's
correlation with the event index and the other channels; widen the
prior or test it. (2) Reverse causation: spend that follows demand;
add query volume or the demand proxy as a control; trust a lift test
over the coefficient. (3) Omitted drivers: price, promotions, Ramadan
and Eid, stock; list the ones missing and add them. Done when each of
the three is named with its test and the answer says which are ruled
out. Put the same three lines in `frameworks/mix-model-spec.md`
"Checks before any result is shown" if they are not there. Worked
example: an invented Dubai electronics retailer whose outdoor channel
reads negative; show the three tests and the written claim at the
strength the design allows. Router, SKILL.md "Task words": add
"negative coefficient", "wrong sign", "the model says this channel
loses money", naming measurement method, step 6a, then the mix model
spec. Stable phrase: "a wrong sign has three causes".

F2. A setting change against late attribution.
Method, in `playbooks/measurement-method.md` under "Decision points"
and in `playbooks/anomaly-alerts.md` step 4: when a series steps after
a setting change (attribution window, conversion definition, consent
mode), do not infer the cause from the shape. Pull the same dates
before and after the change, from the source, on two days; run
`compare`. If older dates moved, the history restates and the step is
partly the setting; if older dates are unchanged and only recent dates
rise as days pass, it is late attribution. Say which, with the figure,
and flag any month spanning the change as a break. Worked example: an
invented Sharjah clinic booking series after a window change.
Router: add "after we changed the window", "the number jumped after the
setting", naming measurement method first. Stable phrase: "pull the
same dates twice".

F3. The data-quality tile and its test cases.
Method, in `playbooks/dashboard-build.md` step 7 and
`templates/performance-dashboard.md` "Quality rules": the health tile
carries (a) a reconciliation line for each pair of sources (analytics
against the order system; platform spend against the invoice), each
with a green, amber and red band whose limits are quoted from the
shared tolerance table; (b) one revenue basis line, with or without
VAT, stated; (c) a maturity share and range; (d) a freshness time. The
tile's test list has one case per rule, each with trigger, expected
result and the script that checks it, and covers at least: the
cancellation window, a restated history, analytics against orders,
the VAT basis, new users against first bookings, the pull time against
the Gulf day, duplicate bookings, and the maturity flag clearing on
the first day the period is old enough. Done when every rule has a
case and none needs a person to read it. Worked example: an invented
Abu Dhabi car-rental tile. Stable phrase: "reconciliation line with
bands".

F4. A client page: bridge, owners and dates.
Method, in `playbooks/monthly-client-report.md` (new step between 5
and 6) and `templates/client-report.md`: when a figure differs from
the one quoted before, show a bridge: the figure quoted, each cause as
its own line with its effect, the new figure; one basis throughout.
Every next step in the page has a role and a date; a step missing
either is struck out before hand-off. Done when the page has the bridge
and no step lacks an owner or a date. Worked example: an invented
Fujairah hotel page with a corrected month and four next steps.
Stable phrase: "bridge from the figure quoted before".

F5. Direction of bias for each limit of a geo test.
Method, in `playbooks/attribution-incrementality.md` after step 7 and
`frameworks/media-mix-incrementality.md`: write a "Limits" section
with every limit named once, each with its direction (the result is
biased up, down or in an unknown direction, and why) and its size if
it can be estimated. Typical limits: a campaign running wider than the
tested geos, spill from the test geo into the control, and a repeat
rate or return assumed beyond the window. An unknown direction is
stated, not left out. Done when each limit reads "this makes the
result higher / lower / of unknown direction". Worked example: an
invented Ras Al Khaimah geo test readout. Stable phrase: "each limit
names its direction".

F6. A correction for duplicated events, and its daily check.
Method, in `frameworks/platform-vs-analytics.md` "Duplicate-event
test" (new step 5) and `playbooks/anomaly-alerts.md`: after any
correction (for example dividing by an inflation factor) write its
limits: it is an average, uneven across campaigns, and cannot repair
events with no shared id. Then set a daily check: run `dup-ratio` on
each day's platform purchases against backend orders, with an amber
and a red level, an owner and a stop rule. The decision uses the
backend and the blended return until the id is fixed. Record the
instruction and who gave it, with the date. Worked example: an
invented Dubai fashion store. Stable phrase: "daily ratio check".

F7. A written caveat on a disputed figure.
Method, in `frameworks/stakeholder-challenge.md`, after "Restating a
quoted figure": when a figure feeds a third party (a lender, a board)
on a basis that differs from the agreed headline, draft the caveat
yourself: one paragraph with the basis, the window, and what the
figure does not show, ready for the Account Manager to send in writing
by a named date. Keep the agreed headline, refuse an unrecorded
side agreement, file a note of any call. Done when the draft is in the
hand-off table with a date. Worked example: an invented Al Ain
business whose finance lead quotes a shorter window. Stable phrase:
"draft the caveat".

## Lines to correct

- The sweep for owner-routing, silence, revision, DM and WhatsApp
  phrases finds nothing stale in this pack; report "none" for each.
- SKILL.md Router "Task words": missing lines for F1, F2, F4 to F7 ->
  add them, playbook first.
- templates/performance-dashboard.md "Quality rules" (reconciliation
  only by name) -> bands and a revenue basis line (F3).
- playbooks/dashboard-build.md step 7 (red tile per rule, no band) ->
  bands from the shared table (F3).
- frameworks/mix-model-spec.md "Reverse causality" bullet (one cause)
  -> point to the three-cause step (F1).

## Done when

- F1 to F7 steps, worked examples and Router lines are in the files
  named; the landed test finds each stable phrase.
- `pull-checks.mjs` gives the right answer on two fresh cases per
  subcommand, including a series with no restatement, a ratio exactly
  on a limit and a day with zero orders.
- COMMON.md checks pass.
