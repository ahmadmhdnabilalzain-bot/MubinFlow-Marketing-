# Structure: security questionnaire answers

Producer: `operations-manager`. Sign-off: a person at the agency (the
Managing Director signs; the account manager sends). Nothing is sent
until signed. The artifact is `security-questionnaire-answers`; its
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
Signer and role; date; signature line left for the person.
```

Fill each field from the register, never from a previous client.
