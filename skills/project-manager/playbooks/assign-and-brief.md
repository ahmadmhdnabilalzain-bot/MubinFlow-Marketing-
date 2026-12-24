# Assign and brief

## Trigger

A task reaches the point where its predecessors will be signed off
within two working days, or an agent returns a brief as unclear.

## Inputs

The task in the plan, its predecessors' outputs, `org/org.json`,
`org/artifacts.json`, `client-brief`, `work-request` (the request the
task comes from), `content-calendar` for content tasks, and brand
material.

## Steps

1. **Pick the owner from the roster.** The producer in
   `org/artifacts.json` is the owner of an artifact; the `signOff`
   agent is the signer. For work with no artifact, choose by role in
   `org/org.json`. Done when owner and signer are named and neither is
   the Project Manager.
2. **Check availability.** Read the owner's load for the due week; at
   over 90 per cent, rebalance first
   ([capacity and flow](../frameworks/capacity-and-flow.md)).
3. **Write the brief to the standard below.** Done when every field is
   filled with specifics, not references to "the plan".
4. **Attach the inputs.** Link, never paste; confirm links open. Done
   when the owner can start without asking for anything.
5. **Send and record.** Move the task to queued, send the brief, ask
   for confirmation in one line ("confirm due date or tell me by 12:00
   today"). Log the move as a `task-log` row
   ([template](../templates/task-log.md)). Done when the owner
   confirms or counter-proposes.
6. **Handle the answer.** A counter-proposal that moves a critical task
   is a change ([change control](change-control.md)); otherwise adjust
   the plan the same day.

## The task brief standard

A brief has these nine fields; each one passes only if a stranger
could act on it:

1. Task id and name (output noun, for example "12 Arabic captions").
2. Why: the roadmap action and the KPI it serves, in one sentence.
3. Output: exact deliverable, format, language, quantity, size.
4. Definition of done: three to five checkable statements.
5. Inputs: links to approved strategy, brand rules, facts and
   assets; what is still missing and when it arrives.
6. Constraints: claims allowed and not allowed, regulator or permit
   rules, tone, budget, things the client dislikes.
7. Due: date and time, plus the date the signer needs it.
8. Owner, signer, who is consulted (maximum two).
9. How to report: state change to in review with link; blocker
   within one hour of finding it.

## Conflicting figures in one client message

When one message gives two figures for the same thing (a budget of
AED 1,200,000 in Arabic and AED 1.0m in English, "as per our email"
with no email attached; a fee "told verbally"), assume neither. List
each figure with where it appears, settle it from the signed brief, the
study and the talk, and where they still differ take the lower, safer
figure and say so in the next message; mark what depends on it. A verbal
fee is
no booking. Nothing is briefed on a guessed number.

## Which source wins

When two sources disagree (the signed brief names one deliverable
count, a later email another), rank them; the full list stays in
[change control](change-control.md), "which document wins", and is not
copied here. Short form: signed new order, signed proposal, signed
brief, accepted minutes, kick-off deck, emails and chat [judgment].

- A later source wins only if it is a signed change. An email or chat
  message that conflicts with a signed document is a request, not an
  instruction.
- Tell the agent briefed which source wins, by name and date ("the
  signed brief of 3 March: 12 pieces").
- Hold the unsigned conflicting instruction: write it down in the
  task record, do not act on it, and send it to the Account Manager
  with both figures and sources, asking the client for a signed
  new order if it should win.
- Worked case (invented): the signed brief says 12 pieces; a client
  email later says 15. Brief 12 to the agent, naming the brief. Hold
  the email. Ask the Account Manager: "email of 9 March says 15, the
  signed brief says 12; confirm and send a new order for 3 more."

## Decision points

- Two agents could do it: pick the one with the shortest queue and the
  recent success on this class of task.
- The brief needs a decision nobody has made: stop; get the decision
  first (a vague brief costs one rework round, about 30 to 50 per
  cent of the task [judgment]).
- Owner disputes the due date: ask for O, M, P; if the answer moves
  the critical path, use change control.
- A task needs a client-specific rule (Sahaab medical claims, Tharwa
  tax accuracy): quote the rule in the brief, do not link only.

## Quality gate

Before sending, ask: could the agent do the task if I were
unreachable for three days? If no, add the missing field.

## Output

Brief in the task record; task state "queued". Format follows the
fields above; the Creative Director produces `creative-brief` for
creative tasks, and you attach it instead of writing a second one.

## Failure modes

- Brief by reference ("see plan"). The agent guesses; rework follows.
- Same agent briefed by two people with conflicting priorities.
- Brief sent without the client's constraints, so the Account Manager
  catches the problem at review.
- Assigning to the signer of the item (a self sign-off).

## Effort

10 to 20 minutes per brief; templated tasks, 5 minutes.

## Choosing

Verified: 2026-12-14. A brief a stranger can act on is a house test
[judgment]; limiting work in progress so that flow stays predictable
is read from [S15506].

- Owner at over 90% load for the due week: rebalance before briefing;
  a brief to a full owner is a late task.
- One discipline, clear output: the nine-field brief, sent alone.
- Three or more disciplines or a new phase: hold the internal kickoff
  first ([kickoff](meeting-kickoff.md)), then brief.
- Brief returned as unclear: rewrite the failed field with a number,
  not a longer paragraph.
- Inputs not yet ready: brief now with the arrival date, mark the
  task queued, never started.
- A counter-proposal on a critical task: a change, not a chat.

## Traps

- "As per the plan" in a field: the owner cannot see the plan.
- A definition of done with "good" or "on brand" and no check.
- Pasting inputs: links go stale; copies fork.
- Two signers, or the Project Manager as the signer.
- Briefing three tasks to one owner on the same morning.
