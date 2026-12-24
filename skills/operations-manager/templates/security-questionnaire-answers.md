# Template: security-questionnaire-answers

Artifact `security-questionnaire-answers`. Producer:
`operations-manager`. Sign-off: `managing-director`, the owner's seat, before
anything is sent. Readers: `account-manager` (reads it, prepares the
buyer's reply), `managing-director` (signs it). Answered for a buyer before a
contract, like the proposal. Method:
[client assurance](../frameworks/client-assurance.md). Layout notes:
[questionnaire layout](../frameworks/questionnaire-answers-structure.md).
Example: [Daleel](../examples/answers-daleel.md).

Every legal point cites `skills/compliance/data-protection.md` by
section, for example "(data-protection s5)". A point it does not cover
reads "Not known:" and is put to the owner. The document claims no
certification, audit, accreditation or compliance, anywhere.

```
# Security questionnaire answers: <client> (`security-questionnaire-answers`)

- Client: <client the buyer is, fictional in an example>
- Version: v<n>, <YYYY-MM-DD>
- Author: `operations-manager`
- Status: draft | in review | signed off | released | superseded
- Built from: `proposal` v<n>, and the buyer's form named in section 1
- Sign-off: `managing-director`, <YYYY-MM-DD>; signature line for a
  person
- Client approval: <buyer's name and role>, <YYYY-MM-DD>, <where proof is>
- Release: <who sent it>, <YYYY-MM-DD>, level <0 | 1 | 2>
- Regime: federal | DIFC | ADGM, as the account manager confirmed
  (data-protection s1)
- Register read on: <YYYY-MM-DD> (tools and sub-processors)

## 1. Questions as received
The buyer's form name, date received and number of questions. Then a
table: Q | group | question in the buyer's words. Never reword.
Groups: governance, access, data inventory, roles, sub-processors,
residency, retention, incident, continuity, smart-tool use.

## 2. Answers
Table: Q | answer (yes | no | partly | not in place, then one
sentence) | evidence (file or log id) | owner (agent id). One row per
question in section 1. No evidence, answer "not in place".

## 3. What we hold, what we do not
Two lists per data class: held (what, where, why, who sees it) and not
held. Say "none" where it is none.

## 4. Roles and sub-processors
Role per data class: processor | controller (data-protection s1 and
s3). Table: provider | service | data seen | country | training on
inputs (yes | no | Not known:) | date the page was read. Every model
provider is a row.

## 5. Retention and deletion
Table: data class | period | deletion method | on exit.

## 6. Breach notice
Detection, escalation, hours to tell the client's named contact
(data-protection s6), who decides on notifying a regulator (the
client, never the agency).

## 7. Transfer basis and residency
Per sub-processor: stored where; processed where; leaves the UAE (yes
| no) and the basis named (data-protection s5), or "Not known:" and
who confirms by when.

## 8. What is not claimed
No certification, audit, accreditation or compliance is claimed. List
each control asked for that is not in place: plan, owner, date.
Clauses passed to the owner: liability, audit right, penalty,
indemnity.

## Open items
| Item | Owner | Due |

## Hand-off
| To | What they do next | By |
One row each for `managing-director` (reads, then signs or returns it)
and `account-manager` (prepares the buyer's reply after the signature
and chases the buyer's approval). By is a date or a dash.
```

Rules for the author:
- Fill every field from the register, never from a previous client.
- An answer is a statement the agency is held to: state what exists,
  with evidence (see the [assurance review](
  ../checklists/client-assurance-review.md)).
- Nothing is sent until the Managing Director has signed and the
  buyer's approval and release lines are filled.
- Guidance for marketers, not legal advice; confirm with the owner
  before the Managing Director signs.
