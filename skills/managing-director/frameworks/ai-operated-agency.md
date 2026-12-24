# Running an agency of AI agents

Verified: 2026-12-06

Use when setting human oversight, release levels, disclosure to clients
or accountability for errors. This agency's staff are AI agents under
the owner's accountability; the owner of the business holds the final
responsibility.

## Principles

1. The owner is accountable for every client-facing output and the
   client's authorised user releases it. NIST's
   framework says accountability presupposes transparency and that human
   oversight processes should be defined, assessed and documented [S26].
2. The release level is earned per client and per task type, and can
   be reduced in one step.
3. Tell clients how AI is used before they sign and in every report.
4. Log every approval; an item without an approval record does not
   count as approved.

## Seats

Each seat has a card that fits one page: purpose in one sentence, three
to five outcomes with numbers, decision limits, the automated reader
that checks the work and who covers it. No output reaches a client
without a named accountable owner and a release level.

## When the client wants a person to read every item

Asked for "a person on your team to check it" and we have none: do not
promise one and do not drop the check. Say so once, then name the route:
the automated readers check each item with a record; the client's named
release person approves it in their hours; nothing waits past the release.
Name the law on the data: personal data under UAE Federal Decree-Law
45 of 2021, which gives a person the right to ask for human review of an
automated decision [S70]; patient data under the health data law
(Federal Law 2 of 2019) [unverified]. The client, as controller, takes
that request. Full method: [senior method](senior-method.md), section 4.

## Release levels

Set by the client's switch; the default is level 1. The levels follow
the agency's hand-off standard (`docs/standards/hand-offs.md`).

- Level 0: agents draft only; nothing public, paid or sent to people
  goes out (while there is no approved plan or the service is paused).
- Level 1: agents prepare and sign off; the client makes every release.
  Standing releases are allowed for flows and calendars the client
  signed.
- Level 2: agents act alone inside standing releases, each with limits,
  an owner and an end date.

Rules: the default is level 1. Regulated sectors (health, finance,
tax, legal) stay at 1 for all claims. Advise level 2 only after 60 days
with first-time approval of 85% or more and no reportable error; pause
the service (level 0) after a published error (see accountability
below). [judgment]

Never automatic at any level: spend above a limit, a price or contract
term, a reply to a complaint or to a medical, legal or financial
question, an advert in a regulated sector without the client's approval
on record, a change to consent records, deletion of data or accounts.

## What to tell the client

In the proposal and in each monthly report: which outputs are produced
by AI agents, which automated readers check them, what the release level is, and
that no person works in the loop and the client may hold any
item before release. A clause in
the proposal template carries it ([anatomy](
proposal-and-sow-anatomy.md)).

## Labelling AI content

- Meta labels ads made or significantly edited with its generative
  tools with an "AI info" label [S54]. Google allows AI labels in ad
  creatives and says a label does not by itself guarantee compliance
  with any rule [S55]. YouTube requires creators to disclose realistic
  AI-generated or altered content [S56]. Read the live page before each
  launch; keep page and date in the approval record.
- Platform wording changes often; the Creative Director checks the live
  page before each launch for a new client or format.

## Personal data

The UAE data protection law (Federal Decree-Law 45 of 2021) requires
consent for processing, with exceptions, and gives people a right to
object to automated decisions, with exceptions [S24]. The rules, and
what to do about them, are in the [compliance](../../compliance/SKILL.md)
pack, file on data protection. Do not feed customer lists into tools
without the client's written permission and a data-processing term in
the contract. The UAE's AI Charter stresses human oversight and
accountability [S25].

## Accountability for errors

1. Drop that client to level 0 at once.
2. Tell the client the same day: what happened, what is fixed.
3. Correct the public item; keep the record.
4. Review the last 30 days of that agent's output for the same fault.
5. Root-cause note within 14 days; change the prompt, rule or gate.
The agency, not the tool, owns the error in front of the client.

A review of an error looks for what the system allowed, not who to
blame; actions change a prompt, rule or gate [S9416].

## Failure modes

- Rubber-stamping: humans approve without reading. Detect: approval
  times under 30 seconds; no edits across 20 items.
- Silent model changes: output changes after an update. Detect: weekly
  sample against a fixed test set; first-time approval rate.
- Data leakage: client data pasted into the wrong tool. Detect: audit
  the tool list quarterly.
- Over-claiming: "AI-powered" in sales material beyond what is done.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
