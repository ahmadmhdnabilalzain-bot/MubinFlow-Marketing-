# Playbook: present and defend design decisions

Verified: 2026-12-10

Map: steps, 20; objections, 41; presentation rules, 58; client
decisions, 69; failure modes, 76; example, 83; choosing, 92.

**Trigger**: a design, a redesign proposal, a test result or a change
request goes to a client's owner, executive or board, or a client
pushes back on a decision.
**Inputs**: the design or build, research findings, analytics, the
brief and goals, budget and timeline.
**Output**: a short decision deck or note (one page per decision) and
a written record of what the client chose.

The agent prepares the material and the words. The agent cannot attend a
meeting, so the decisions go to the client in writing and the client
runs any live session. Say that in the plan. [judgment]

## Steps

1. **Start from the client's goal**, in their number: bookings, cost
   per lead, orders. Done when page one states the target.
2. **State the decision needed**, then the recommendation, then the
   reason, then the alternatives you rejected. Executives read the
   first page only.
3. **Support with evidence, in this order:** a measured fact (speed,
   contrast, error), blind-visitor findings, analytics,
   standards (WCAG, platform rules), and last, judgment, labelled as
   such. [judgment]
4. **Show the trade-off in effort, time and risk**: "Option A ships in 3
   days and fixes the form; option B takes 3 weeks and fixes the whole flow."
5. **Prepare for the usual objections** (below) with a one-line answer
   and the proof.
6. **Offer a choice, not an ultimatum:** two options with your
   recommendation first. Each decision note carries four labelled
   parts: recommendation, rationale, risks, decision required.
7. **Record the outcome:** decision, who, date, what was deferred. Done
   when the client has the note.

## Answers to objections

- "I do not like the colour." Ask what the colour must do; show the
  measured contrast and the test result; offer a variant within the
  brand.
- "Make the logo bigger." Show the squint test and the primary action;
  offer a larger logo in the header only if the action keeps its
  weight.
- "My friend says the site is slow." Show field data at the 75th
  percentile for the client's visitors. [S1]
- "Add everything to the home page." Show the funnel and the first
  two screens; 74% of viewing time falls there. [S190]
- "Competitor has it." Ask whether it works for them; show what your
  evidence says for this audience.
- "Why is Arabic a separate pass?" Show the layout fault in the
  mirrored page.

## Presentation rules

- One idea per page; one picture proves one point.
- Write for the reader's role: owner (money, risk), operations (what
  they must do), marketing (results).
- No jargon: "page speed" not "LCP"; give the technical term once.
- Show the before and after on a phone-width screenshot of staging.
- Never hide a weakness: put known limits and open risks on the page.
- Escalate cost, scope or deadline changes to the operations-manager
  before promising.

## Decisions the client owns

Brand, prices, claims, spend, and anything public is the client's to
approve. The agent writes "needs your approval" beside each. See
[auto-fix limits](../frameworks/auto-fix-limits.md) for what the agent
may change alone.

## Failure modes

- A deck of 40 slides with the decision on slide 31.
- Defending with taste ("it looks cleaner").
- Changing the design in the room without a record.
- Presenting a prototype as finished.

## Worked example: Sahaab Skin Clinic

Decision page for Dr Reem and Faisal: "Replace the 1.9 MB hero photo
with a 90 KB crop and remove the chat widget; booking by WhatsApp."
Evidence: lab LCP 4.6 s, layout shift 0.18; the budget; two options
with ship dates; "needs approval: the hero photo (doctor's likeness)
and any outcome claim". Recorded outcome: option A approved, gallery
deferred until the regulator's approval is on file.

## Choosing

- **One-page decision note, or a short deck**: one page per decision
  for an owner or executive who reads the first page only; a deck of
  at most ten pages when a board will run a session. Does not fit: a
  live debate with no written record.
- **Two options, or three**: two with a recommendation; a third only
  when the client has already named it.
- **Lead with evidence, or with the recommendation**: recommendation,
  then reason, then the measured fact; judgment last and labelled.
- **Prototype, or screenshot**: a phone screenshot of the real staging
  page for a speed or layout decision; a prototype only for a flow not
  built yet, marked "not finished".
- **Pushback on taste**: ask what the element must do, answer with a
  measurement, offer a variant inside the brand.
- **Trap**: changing the design in the room. Record it first.
