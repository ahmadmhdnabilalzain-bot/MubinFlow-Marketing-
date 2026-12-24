# Playbook: turn a client request into an internal brief

We hold no meetings, calls or visits with clients: read every call, meeting or
visit with a client below as a written message in the client's app or email.

## Trigger

A client asks for something new in any channel: a call, an email, a WhatsApp
message, a voice note, a comment on a deliverable. Also when a new
`client-brief` exists and work must start. Quote the standard a brief must meet
in [Brief standard](../checklists/brief-standard.md).

## Inputs

Artifact ids consumed: `proposal` (Scope of work, Exclusions, Change control),
`client-brief` (Goal, target, ceiling, lead definition; Baseline; Constraints
and permits), `onboarding-pack` (Project setup and onboarding timeline),
`resource-confirmation` (People and load, Start date), `roadmap-90d`,
`content-calendar`, `client-update`.

`client-brief` (the baseline), the signed scope of work or proposal, the current
`roadmap-90d`, the `content-calendar` and the open actions in the last
`client-update`.

Also read the client's [client context](../frameworks/client-context.md)
before you brief: it holds voice, proof and off-limits for every agent.

## Steps

1. **Capture the request verbatim.** Copy the client's words, with date, channel
   and sender, into the project tool before you interpret anything. Done when
   the original wording sits unedited in a ticket.
2. **Ask for the purpose, not the product.** One question: "What should this
   change for your business once it is live?" Done when you can write the
   sentence "The client wants X so that Y" with Y a business outcome (leads,
   bookings, orders, reputation, a deadline event).
3. **Run the scope check** against the signed scope. Classify as in scope, in
   scope but needs reprioritising, or out of scope. Done when the classification
   cites the scope line it rests on. If out of scope, stop here and open
   [Scope and change control](scope-change.md); the brief waits for the client's
   decision.
4. **Find the owner and the stakeholders.** Name who at the client approves (see
   [Stakeholder mapping](../frameworks/stakeholder-mapping.md)) and which
   internal roles touch the work. Done when each has a name or a role id from
   `org/org.json`.
5. **Fill the gaps once.** List every missing fact a specialist would ask
   (audience, mandatories, dates, assets, legal or medical review, budget). Send
   ONE consolidated question list to the client, with a reply date. Done when
   each question is answered or marked as an assumption you will state in the
   brief.
6. **Check feasibility with the owner of the work** before you promise anything:
   the lead specialist confirms effort and earliest date in writing. Done when a
   date you can quote exists with their name on it.
7. **Write the `work-request`** ([template](../templates/work-request.md)). Done
   when the brief standard passes.
8. **Brief the team in the project tool, then talk it through** for anything
   above two days of effort. Done when each recipient has acknowledged the brief
   and named any blocker.
9. **Prepare the confirmation to the client** for release: in two lines: what we
   understood, what we will deliver, by when, and what we need from them. Done
   when the client replies "yes" or corrects you, and the reply is filed.

## Decision points

- Request arrives from someone who is not the approver: log it, brief it, but do
  not start production until the approver confirms [judgment]. Exception: a
  small fix (under two hours) that the day-to-day contact asked for and the
  scope covers.
- Urgent request (client wants it today): ask what breaks if it takes the normal
  time. If nothing breaks, give the normal date. If something does, ask the
  Project Manager what moves and tell the client the trade [judgment].
- Request contradicts the strategy: do not refuse; show the strategy line and
  ask whether the strategy or the request should change.
- Two contacts at the client ask for opposite things: stop, do not choose, and
  ask the economic buyer's delegate to decide in writing.
- Voice notes and calls: treat as unconfirmed until your written recap is
  acknowledged. Never brief from memory of a call.

## Quality gate

The brief passes [Brief standard](../checklists/brief-standard.md) and a
specialist who did not attend the call could start from it alone.

## Output

`work-request` (template linked above), plus the confirmation message to the
client, which the client releases (release level, LEDGER 4a).


## Failure modes

- Briefing the product ("make a reel") instead of the purpose ("book
  consultations from men 30 to 45"). Detect: the team asks "what is it for?".
  Fix: restore the purpose line.
- Hidden scope creep: the request is framed as "small". Detect: the effort
  estimate exceeds the pooled hours you have left. Fix: step 3.
- Briefing a contact who cannot approve. Detect: the first draft is rejected by
  someone not on the thread. Fix: stakeholder map.
- Assumptions left unstated. Detect: a revision starts with "that is not what I
  meant". Fix: list assumptions in the brief and the confirmation.

## Effort

Small request: 20 to 30 minutes plus waiting. Campaign or strategy change: 90
minutes plus a feasibility conversation.

## Choosing

- Clear request, in scope: write the brief the same day.
- Vague request: use [vague ask](../library/g8/vague-ask-hypothesis.md)
  and send back a one-line hypothesis.
- Out of scope: a new order, not a brief.
- Urgent: brief in 30 minutes with the missing items marked.
