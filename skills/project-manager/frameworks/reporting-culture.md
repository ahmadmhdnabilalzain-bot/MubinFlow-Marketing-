# Why status stays green, and making red safe to raise

## When to use it

Use when a project reports green for weeks and then fails near launch;
when owners say "fine" and the numbers say otherwise; when you set up
the cadence for a new team; or when you must explain a late red to a
director.

## Why green lasts until launch

Four causes, in the order to check them [judgment]:

1. **The plan cannot slip what it does not hold.** A store listing, a
   tracking build, a client approval never planned as tasks cannot go
   amber. Green was true to the plan; the plan was wrong. Check with
   the [brief coverage](../checklists/brief-coverage.md) and the
   [plan review](../checklists/plan-review.md).
2. **Colour follows effort, not evidence.** "We are working on it" is
   reported green. The rule in [status and alerts](status-and-alerts.md)
   is that the owner names the next action and its date, and that
   progress is a state change in the tracker.
3. **The cost of raising red falls on the reporter.** If red brings
   blame, questions about why, or a visit from the director, owners
   wait until they can fix it quietly. By then the buffer is spent.
4. **Averages hide the tail.** A project is no greener than its worst
   critical-path item; a summary colour taken across all items is not
   the colour of the critical path.

Psychological safety is a shared belief that the team is safe for
interpersonal risk taking, and it is associated with learning
behaviour and team performance [S35]. Applied here [judgment]: people
raise red when the first response to it is help.

## Detecting suspect green

- Eleven green weeks with no amber on a project of 20 or more tasks
  is a signal to test, not a success. Run the test within the week.
- The test: pick the next three launch-critical outputs; ask the owner
  for the file, the link or the log that proves each exists in the
  state reported. A claim without evidence is amber until shown.
- Compare the client brief line by line with the task list; every
  named deliverable has a task, an owner and a date, or is a gap.
- Ask each owner one question a week: "what are you least sure
  about?" An answer of "nothing" three weeks running is amber.

## Making red safe

1. **Red is a request, not a verdict.** Write it as the decision
   needed, the person who decides, and by when. The first reply to
   a red is "what do you need, and from whom", never "why".
2. **Credit early flags.** Name in the report who raised the issue
   and how many days before the date it would have bitten.
3. **Measure the system, not the person.** Track days between the first
   evidence of a slip and the first amber; a long gap is a process
   fault to fix ([delivery metrics](delivery-metrics.md)).
4. **No surprise at the top.** The Operations Manager hears an amber
   that is expected to turn red before the client does.
5. **Say the plan was wrong when it was.** A missing task is a
   planning miss owned by the Project Manager; say so in one line.
6. **Short loop after a late red:** a fact-first retrospective within
   a week, at most three changes, each with owner, date and measure
   ([retrospective](../playbooks/retrospective.md)).

## Worked case (invented)

Wasl Opticians, app campaign, eleven green Thursdays. Three days before
launch the Arabic store listing and the tracking build are found
unplanned. Answer to the director: "Green was true to a plan with two
missing chains; I own that. From today: every named deliverable in the
brief is a task with an owner (checked Monday by me); the tracking test
is signed one working day before spend; a project with eight green
weeks gets the evidence test above." Next action: recovery plan issued
today by the Project Manager; Operations Manager decides the date by
Monday; changes agreed at the retrospective on Friday.
