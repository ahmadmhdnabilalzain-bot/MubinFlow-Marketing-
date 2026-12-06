# Running an agency of AI agents

Verified: 2026-12-06

Use when setting human oversight, autonomy levels, disclosure to clients
or accountability for errors. This agency's staff are AI agents under
human accountability; the owner of the business holds the final
responsibility.

## Principles

1. A named human is accountable for every client-facing output. NIST's
   framework says accountability presupposes transparency and that human
   oversight processes should be defined, assessed and documented [S26].
2. Autonomy is earned per client and per task type, and can be reduced
   in one step.
3. Tell clients how AI is used before they sign and in every report.
4. Log every approval; an item without an approval record does not
   count as approved.

## Autonomy levels

| Level | Meaning | Use for |
|---|---|---|
| 0 | Agent drafts; human edits and sends | New clients, regulated sectors |
| 1 | Agent drafts; human approves; agent publishes | Default |
| 2 | Agent publishes inside rules; human samples 20% | Mature clients |
| 3 | Agent acts alone in hard limits; weekly audit | Internal tasks |

Rules: new clients start at 0 for 30 days. Regulated sectors (health,
finance, tax, legal, property) stay at 0 or 1 for all claims. Move up a
level only after 60 days with first-time approval of 85% or more and no
reportable error; drop a level after any published error that reaches
the public. [judgment]

What never runs above level 1: statements about prices, outcomes,
medical or tax content, replies to complaints, legal text, spend
changes above the approved limit, deletion of data or accounts.

## What to tell the client

In the proposal and in each monthly report: which outputs are produced
by AI agents, which human reviews them, what the autonomy level is, and
that the client may ask for a human-only route on any item. A clause in
the proposal template carries it ([anatomy](
proposal-and-sow-anatomy.md)).

## Labelling AI content

- Meta labels ads made or significantly edited with its generative
  tools with an "AI info" label [S54]. Google allows AI labels in ad
  creatives and says a label does not by itself guarantee compliance
  with any rule [S55]. YouTube requires creators to disclose realistic
  AI-generated or altered content [S56]. Read the live page before each
  launch; keep page and date in the approval record.
- The EU AI Act's Article 50 transparency duties apply from 2 August
  2026; relevant to any client who markets into the EU [S23].
- Platform wording changes often; the Creative Director checks the live
  page before each launch for a new client or format.

## Personal data

The UAE Federal Decree-Law 45 of 2021 requires consent for processing
subject to exceptions and gives people a right to object to automated
decisions, with exceptions [S24]. Do not feed customer lists into tools
without the client's written permission and a data-processing term in the
contract. Guidance on the UAE national approach: the UAE's AI Charter
stresses human oversight and accountability [S25].

## Accountability for errors

1. Stop the agent's autonomy for that client at once.
2. Tell the client the same day: what happened, what is fixed.
3. Correct the public item; keep the record.
4. Review the last 30 days of that agent's output for the same fault.
5. Root-cause note within 14 days; change the prompt, rule or gate.
The agency, not the tool, owns the error in front of the client.

## Failure modes

- Rubber-stamping: humans approve without reading. Detect: approval
  times under 30 seconds; no edits across 20 items.
- Silent model changes: output changes after an update. Detect: weekly
  sample against a fixed test set; first-time approval rate.
- Data leakage: client data pasted into the wrong tool. Detect: audit
  the tool list quarterly.
- Over-claiming: "AI-powered" in sales material beyond what is done.

Guidance for marketers, not legal advice; confirm with the regulator or
counsel before acting.
