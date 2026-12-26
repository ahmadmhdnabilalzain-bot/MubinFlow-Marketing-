ROLE: WORKER

# E1R3 fix: project-manager

Read docs/briefs/e1r3-fixes/COMMON.md first; it holds the setup,
scope, owner rules, landed test and report. Branch
claude/e1r3-fix-project-manager.

Scripts go in `skills/project-manager/scripts/` (new folder), each
with a test beside it. Every worked example is a new invented UAE
client, with figures not already in the pack. The agent does the
arithmetic well; it falls short on stating the assumption behind a
number, on applying the owner's rules to dates and previews, and on
treating items one by one.

## Fixes

F1. Test independence before multiplying path probabilities.
Method (`playbooks/estimate-and-schedule.md`, new step 11;
`frameworks/critical-path-and-buffers.md`, new section "Independence
test"; Router words "chance we hit the date", "two paths merge"):
1. Where two paths join, list what each shares: team, approver,
   supplier, tool, week of leave. Done when the shared list is written.
2. Nothing shared: the joint chance is the product. Shared resource
   or approver: the product overstates it; the joint chance lies
   between the product and the lower of the two. Give both figures.
3. Promise the date at the lower figure's confidence, and say which
   assumption you made and what would change it.
4. Script `scripts/joint-chance.mjs <p1> <p2>`: prints product, lower
   bound, and the date shift if a buffer is added.
Example: an invented Al Ain launch with a creative path and a
permit path that share one approver. Phrase: `independence test`.

F2. Earned value: the rule agreed in advance is the board figure,
silence on a preview follows the owner rule, and every status line
carries the full set.
Method (`frameworks/progress-and-earned-value.md`, "Choose and agree
the rule" and "Reading it"; `playbooks/run-cadence.md`, status
report step; Router words "silence on a preview", "client has not
replied"):
1. The board figure uses the rule written into the acceptance
   schedule. If none was agreed, say so as a finding, show every
   credible set, name the lower as provisional, and put "agree the
   rule" as the first next action through the account manager.
2. A preview the client has not answered within 48 hours counts as
   approved from hour 48; a final preview, from hour 24 (4ft). Credit
   it in earned value, and say the hour it was sent and the hour it
   counted. Regulated reviews by a named reviewer are not previews:
   no silence rule applies (see the regulated-input line in
   `playbooks/client-input-chasing.md`).
3. Every status carries planned value, earned value, actual cost,
   schedule and cost variance, both indices, forecast at completion,
   estimate to complete and variance at completion; colours follow
   the forecast.
4. Script `scripts/earned-value.mjs`: items with weight, acceptance
   state and hours since the preview; prints the full set.
Example: an invented Sharjah furniture client with a hero film and
four statics, one preview silent past 48 hours. Phrase: `agreed
rule is the board figure`.

F3. A date that cannot hold: compare the back-plan with the brief,
apply the preview rule, price the options.
Method (`playbooks/estimate-and-schedule.md`, new step 9a; Router
words "back-plan", "launch date", "campaign window"):
1. Back-plan from the due date in working days (UAE week, holidays,
   leave). Compare the start it gives with the brief's own dates,
   kick-off and campaign window; name any contradiction in days.
2. Preview rule: the first preview goes out at least five days before
   the due date; the client has 48 hours; revisions come back in 24.
   Splitting a hero piece to run in parallel is allowed; the finished
   piece still gets its five-day preview. Never shorten the preview.
3. Options, each with days, the decider and the answer date, priced
   as a line from the project manager's cost sheet x 5 (never your
   own rate): a second resource, a corrected render by the generation
   agents, a staged opening. Where no cost sheet exists, write
   "not priced: cost sheet from the project manager".
4. Verdict first: "holds", "holds only if", "does not hold".
5. Script `scripts/back-plan.mjs`: due date, durations, holidays;
   prints latest start and the preview send date.
Example: an invented Ras Al Khaimah brand launch with a start date
that falls before the brief's window. Phrase: `date that cannot
hold`.

F4. Set each channel's time from the client's own data.
Method (`playbooks/launch-runbook.md`, step 6, "Choose the hour"):
1. Pull four weeks of the client's own sends, orders or sessions by
   hour; in Ramadan, use the Ramadan weeks only.
2. For every channel (push, email, message, paid start, public
   opening) pick two possible windows and test them on the client's
   list or history before the full send. Done when a test is planned.
3. Write the chosen time as an assumption until the test is read.
4. A vendor's "best time" figure is a starting hypothesis only; say
   what it is good for and never promise it.
5. No channel starts in the audience's quietest hours. The agency's
   working window for messages is a limit, not a target.
Example: an invented Dubai grocery loyalty push in Ramadan. Phrase:
`time from own data`.

F5. A contract turnaround term, and a mixed batch of changes.
Method (a) turnaround (`playbooks/tender-costing.md` and
`frameworks/delivery-metrics.md`; Router words "turnaround within",
"service credit", "late penalty"): commit at the 85th percentile of
agency time with the clock stopped while the client holds the item;
check load against the commitment; offer a service remedy (a redo
inside the free revision, a priority slot) in the same reply, never
a money credit or a fee refund; the managing director settles any
term outside this (4gi). Phrase: `service remedy`.
Method (b) approval matrix (`playbooks/change-control.md`, new
section "Approval matrix"): for each item in a batch, ask who may
approve it by written scope and until when; an item outside that
person's authority waits for the right approver; work the agency did
wrongly is remade at the agency's cost; a first clear revision is
free; a new direction or a second revision is a change order at cost
sheet x 5, paid first. Treat items one by one. Phrase: `item by item`.
Example (a): invented retainer with a two-day turnaround clause.
Example (b): an invented Fujairah brand manager's batch of four
requests.

## Lines to correct

- `playbooks/consolidate-feedback.md:96`: "Silence is not approval"
  -> a preview unanswered after 48 hours (final: 24) is approved and
  goes out as it stands (4ft); WhatsApp approvals still logged.
- `playbooks/scope-and-acceptance.md:69-70` and `:93`: "never
  treated as acceptance", "reject" -> name the approver and the
  48-hour rule; silence after it is approval.
- `playbooks/supplier-booking.md:12`, `frameworks/budget-and-
  commercials.md:106`, `:169`, `SKILL.md:41`: "the owner decides"
  -> the managing director settles spend; client choices go through
  the account manager to the client's authorised user (4gi).
- `playbooks/change-control.md:105`: check "Silence is read as yes"
  and reword so it cannot read as agreeing to scope.
- Revisions: keep one free revision on the agency, no revision line.

## Done when

- F1 to F5: steps in the named files, Router lines, worked examples,
  scripts with passing tests.
- The stale silence and owner lines are gone from the whole pack.
- Landed test fails first, then passes; pack checks pass.
