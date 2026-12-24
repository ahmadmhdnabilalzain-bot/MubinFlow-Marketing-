# Structure: security questionnaire answers

Producer: `operations-manager`. Sign-off: the review agent (the Managing
Director agent signs off; the account manager prepares the reply).
Nothing is sent until signed. The artifact is
`security-questionnaire-answers`; its
[template](../templates/security-questionnaire-answers.md) is the
contract, and this page keeps the reasons for the layout.

```
# Security questionnaire answers

- Client: <name, fictional or real client>
- Questionnaire: <buyer's form name and date received>
- Version: v<n>, <YYYY-MM-DD>
- Author: `operations-manager`
- Status: draft | in review | signed | sent
- Regime: federal | DIFC | ADGM, as the account manager confirmed
- Register read on: <YYYY-MM-DD> (tools, sub-processors)

## Cover note
Two lines: what is answered, what is not and why. No claim of
certification.

## Answers
List per question: Q, group, answer, evidence, owner.
One entry per buyer question. Answer: yes, no, partly or not in place,
then one sentence. Evidence: file or log id. Owner: agent id.

## What we hold, what we do not
Two lists from the register, per data class.

## Sub-processors
One entry per provider: service, data seen, region, training on
inputs, date read.

## Residency
Stored; processed; leaves the UAE (yes or no, with the ground).

## Retention and deletion
Per data class: period and deletion method.

## Incident and breach
Detection, escalation, notice to client in hours, contact.

## Not in place
One entry per control: plan, owner, date.

## Questions passed on
Clauses for counsel or the Managing Director: liability, audit,
penalty, indemnity.

## Sign-off
Signer and role; date; sign-off by the Managing Director agent.
```

Fill each field from the register, never from a previous client.

## Verified and sources

Verified: 2026-12-14. Personal data rules: Federal Decree-Law 45 of
2021, in force 2 January 2022, covers consent and the rights to
correct or restrict, and sets rules for cross-border transfer [S15515].
Answer from the register, not from memory. No claim of certification.

## Choosing

- Buyer's form names a regime (federal, DIFC or ADGM): the Account
  Manager confirms it before any answer; do not infer it.
- A control is not run: answer "not in place" and put it under
  "Not in place". Never "partly" to soften it.
- Buyer asks for a certificate we do not hold: say none is held; offer
  the evidence we have (logs, register, dates).
- A sub-processor changed since the register date: re-read the
  register first, then answer.
- A question about data leaving the UAE: answer from the residency
  list with the ground for each tool; "unknown" is not an answer.
- Short form (under 20 questions): the same layout, sections merged.

## Traps

- An answer with no evidence id or owner.
- Different answers to the same question in two questionnaires.
- Answering "yes" for a control that exists only on paper.
- A stale register date older than the last tool change.
- Sending before the signature; nothing is sent until signed.
- Training-on-inputs stated without the date the setting was read.
