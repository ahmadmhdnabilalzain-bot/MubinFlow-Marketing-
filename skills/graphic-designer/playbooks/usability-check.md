# Playbook: usability check of your own design

Verified: 2026-12-10

## Trigger

A flow, page, form or interface you designed is at wireframe or
high-fidelity stage and about to be handed to a developer or shown to
the public. Studying a whole site's users, running a research
programme or analysing a live test belong to the web-developer and
ppc-specialist packs; this is the check a designer makes of their own
work, and the blind-visitor run that tests it (no people are asked).

## Inputs

The flow and wireframes (`flows-and-wireframes.md`), the prototype or
screenshots at 360 px, both languages, the `creative-brief`'s audience.

## Step 1: heuristic review (you, alone, about 1 hour per flow)

Walk the main task screen by screen and score each against the ten
usability heuristics [S91]:
1. Visibility of system status (loading, saved, step 2 of 3).
2. Match with the real world (words the visitor uses; in Arabic the
   words people say, not translated English).
3. User control and freedom (back, undo, cancel keeps entries).
4. Consistency and standards (same word, same place, same look).
5. Error prevention (format hints, disabled until valid).
6. Recognition rather than recall (labels stay visible; no
   placeholder-only fields).
7. Flexibility and efficiency (autofill, phone keypad for phone).
8. Aesthetic and minimalist design (every block earns its place).
9. Help users recognise, diagnose and recover from errors (plain
   words, say what to do).
10. Help and documentation (a way to reach a person).
Rate each issue 0 (not a problem) to 4 (blocks the task) [S91 source
of the heuristics; the 0 to 4 scale is judgment]. Done when each
screen has a list, and every 3 or 4 has a fix.

## Step 2: five-second and first-click checks (blind model visitors)

- Five-second test: show the first screen for 5 seconds; ask what the
  page offers and what to do. If fewer than four of five say it, the
  first screen fails [judgment].
- First-click: ask where they would tap to do the task; a wrong first
  click often predicts a failed task [judgment].
Blind model visitors run these checks: each is shown the screen
once, with no brief, and answers in a fixed shape.

## Step 3: blind task run (automated)

1. Goal: one question ("Can a visitor book a visit in two minutes on
   a phone?").
2. Visitors: 5 per distinct group, as blind models given only the
   task. Groups for the UAE: Arabic readers and English readers are
   separate groups; so are phone and desktop runs (the throttled
   phone profile, 390 by 844, touch).
3. Tasks: 3 to 5, written as goals with a scenario, no clue words
   ("You need your AC serviced before Friday..."), and success
   defined for each (finished, time, steps) [S93].
4. Run: each visitor gets only the task and what a visitor sees. No
   brief, no code, no help.
5. Record: success yes or no, time, steps, where they stalled and
   what they expected. Severity by the 0 to 4 scale.
6. Language: run Arabic runs with Arabic visitors; the reader panel
   judges the wording they stall on.
Done when the run names the goal, the groups, the tasks with success
criteria and the record. The pass line is in
`docs/standards/automated-review.md` (blind task visitors).

## Step 4: read and fix

1. Group the findings by screen; count how many of five stalled on each.
2. Fix the severity 3 and 4 and any problem hit by 2 or more of 5
   before high fidelity; log the rest with a reason.
3. Retest the fixes with a fresh five when the change is large
   [S92].
4. Report in the deliverable: method, number and kind of visitors
   (models, say so), findings, changes, what remains. Never report a test that
   was not run: write "heuristic review only".
5. Say only what was done. If only the design exists and no review has
   run, the client line is: "No review has been run yet. Here is the
   plan: a ten-heuristic review by me, then a five-per-group blind
   visitor run." Never write "heuristic review done" or
   "reviewed" before the review exists.

## What the agent can and cannot do

- Can: write the heuristic review; write the tasks; run the blind
  visitors and read their records; read the client's analytics
  export.
- Cannot: say people tested it. Models ran it; say so plainly, and
  write "heuristic review only" when no run has been made.
- Consent: recording people needs their informed consent; do not use
  a person's face or voice beyond that. For health sites do not ask for
  patient data (compliance pack, `data-protection.md`).

## Quality gate

Every finding names screen, severity and a fix; the sample and the
language of each session are stated; the claim never goes beyond the
method.

## Worked example (Daleel Home Care booking flow)

Heuristic review finds: no "step" marker (heuristic 1, severity 2); the
area field is a free text box (5, severity 3); the error says "Invalid"
(9, severity 3). Test run: five blind Arabic-reading visitors on the phone
profile, task "book a plumber for Thursday morning"; success when the success
screen shows in under 120 seconds with no help. Results come back
as a table.

## Failure modes

- Testing with colleagues who know the page.
- Leading tasks ("Click the green button").
- Testing English only for a bilingual audience.
- Treating the opinion of the boss as a finding.
- Over-claiming: "users loved it" from three friendly people.

## Effort

Heuristic review 1 hour a flow; test brief 1 hour; analysis of five
sessions 2 to 3 hours (`scope-and-estimate-design.md`).

## Choosing

- A flow before hand-off: the blind-visitor run on your own design.
  Not a claim of user research.
- A form: check the error states and long Arabic input.
- A page with sticky parts: check focus not obscured.
- A live site: the CRO pack handles live analysis.
- Near alternative: a peer's walk through; it costs another agent's
  time but finds different faults.

## Traps

- Testing only the happy path.
- Treating the designer's own check as research.
