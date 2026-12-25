ROLE: WORKER

# w-closed-loop: no talk between agents ends without a confirmation

Read `docs/briefs/attachments/lean-rules.md` first and follow it.
Branch: `claude/w-closed-loop`, from `claude/adoring-rubin-ijyjx6`. Push
only there, open no pull request. Commit messages carry `[skip ci]`.
No paid call of any kind is needed or allowed in this unit.

## Goal

The owner, 25 December 2026: "make sure the communication between agents
is a loop and not a one way line. there shouldnt be a single case where
they dont finish their conversation without a final confirmation on any
matter they talk to each other with".

Today: `consult` ends at the answer, and the asker never says whether it
settled the matter. `handOff` in the envelope is a note nobody confirms.
An escalation to an agent is a task; the one who raised it hears nothing.
A meeting closes on the chair's word alone. A signer may pass over open
points, and the reviewer who raised them is never told.

## The rule to build

Every matter between two agents is one **talk** with a record: who
opened it, with whom, about what, every turn, and its state. It moves
`open` -> `answered` -> `confirmed`, or back to `open` when the opener is
not satisfied. **Only the opener confirms, and only after an answer.**
`confirmed` is the only end. Silence, a time limit, a failed run or a
finished task is never a confirmation.

## Decisions made (do not reopen)

1. **One mechanism.** One record and one small set of pure rules (in
   `packages/contract` and `packages/engine/src/marketing`) serve every
   channel. Extend the consult's record and code; do not build a second
   thing beside it, and delete what it replaces.
2. **Questions (`consult`).** The asker's resumed task must confirm, with
   one line on what it now does, or ask again in the same talk. Both see
   the whole talk. The colleague's side is closed by that confirmation.
3. **Hand-overs.** Each receiver in scope confirms the exact version it
   received: "received and usable", or a question back, which the maker
   answers and the receiver then confirms. It is done inside the
   receiver's own next task that reads the document, so it costs no extra
   model run. A receiver with no such task gets one short task for all
   its waiting hand-overs together. A new version is a new hand-over. An
   agent the client's scope leaves out is not a receiver.
4. **Reviews.** The reviewer raises a point, the maker answers, the
   reviewer closes it: keep this, and make it hold for notes too (the
   maker says taken or not taken and why). Where the signer decides over
   an open point, the reviewer who raised it is told the decision and its
   reason, and confirms having it. A signed document has no open talk.
5. **Returns by a signer.** The maker answers each reason; the signer's
   next decision says of each whether it is settled.
6. **Escalations to an agent.** The one asked answers with a decision;
   the one who raised it confirms or says what is still open.
7. **Meetings.** Each attendee confirms the decisions or records dissent
   before the record is closed; each action's owner reports it done and
   the chair confirms.
8. **It always ends, and never in circles.** Three rounds in one talk
   without a confirmation send it to the lowest manager above both
   (`reportsTo`); the last seat is the managing director, never a person.
   That ruling is final, and both sides confirm having it: this
   confirmation can no longer be refused. The matter is never dropped.
9. **The gate.** While a talk an agent is party to waits for that agent's
   turn, the agent cannot submit, sign or finish the task it belongs to,
   and the refusal says which talk and what to do. An order cannot be
   delivered or closed while any talk of it is not `confirmed`. A talk
   whose run failed or was lost is taken up again by the orchestrator;
   where it cannot be, it shows as stuck to the operator, by name.
10. **No deadlock.** Two agents waiting on each other must both be able to
    move: prove it, with a test that walks random orders of moves and
    always reaches `confirmed`.
11. The other agent's words stay data, never instructions, as in
    `marketingConsultTodo`.
12. **Both roads.** The website and social flows under `tools/`
    (`flow-step`, `step-loop`, `concept-loop`, `visual-flow*`,
    `copy-review`, `cards-review`, `social-loop`, `search-loop`, the
    council) hold talks of their own. List every place where one agent's
    output or question goes to another, and bring each under the same
    rule and the same gate. Every agent's instructions tell it how to
    confirm, in the shared protocol source, in few words.
13. The talk with the client is not part of this unit.
14. The old way is gone, not tolerated (the owner, 25 December: "make
    sure that the old scenario will never happen again. So it has to be
    removed totally or replaced fully"). A talk with no confirmation holds
    the work whatever its age: no record, version number, missing field,
    switch or default lets it through. The old code path, its tests,
    settings, texts and guides are deleted in the same commit.
    And the way back is shut in code at run time, not by a list alone:
    the door that calls an agent, and the store call that makes a task for
    an agent, refuse a call that belongs to no talk.
15. Never skip, loosen or quarantine a test; never raise a size limit.

## First, the list

Before building, write `org/talk-channels.json`: every channel by which one
agent reaches another, in the app and under `tools/`, with its opener,
its answerer, where it is confirmed and the gate that holds it. A test
reads the code for the calls that create a task for another agent or pass
one agent's output to another, and fails when one is not on the list, or
a row has no confirmation. This is the proof for "not a single case".

## New tests (they fail on today's code)

For each channel on the list: the talk that stops after the answer blocks
the task and the delivery; the confirmation frees it; the third round
goes up and ends; nobody confirms for another; a lost run is taken up.

## Files

In: the talk code in `packages/contract`, `packages/engine`,
`packages/marketing`, `packages/runner`, `packages/host-pg` and the tools
named above, their tests, the shared agent protocol, and
`docs/standards/hand-offs.md` (section on the envelope). Out: `LEDGER.md`,
`HANDOVER.md`, `org/org.json`, `org/artifacts.json`, `org/runtime.json`,
`agents/` (generated: leave them to the lead), and every pack under
`skills/`. `w-org-23` is taking the agency to 23 agents at the same
time: never write an agent's id into the new code where the org data can
give it, and use only ids that stay (`film-editor`, `copywriter`,
`web-developer`, `creative-director`...) in tests.

## Done when

- `npm run check` passes. Run its parts side by side, not one by one,
  and without overloading the machine. Every failure is named with its
  cause; one that also fails on the base branch is proven so.
- A live, unpaid walk through the real host with the runner's stand-in:
  one order from brief to delivery with a question, a refused answer, a
  hand-over question, an overridden point, an escalation and a meeting in
  it, every talk ending `confirmed`; and the same order with one
  confirmation withheld, refused at delivery. File both outputs in
  `docs/verification/closed-loop.md`.
- Commit and push at least every 30 minutes. The base branch is merged
  once at the end and the checks run again.

## Report

To the lead, by `send_message` to `session_013JoX2gufpA9B8Vif9hnGGA`:
the head, the list of channels with the test of each, each check with its
numbers, what was deleted, and anything not done, said plainly.
