# Client assurance: answering a buyer's security and data review

**Use when:** a UAE enterprise or government-linked buyer sends a
security questionnaire, a vendor-onboarding form or a data processing
agreement (DPA) before signing or at renewal. **Do not use for:** a
client's own marketing consent (see
[compliance](../../compliance/SKILL.md)) or an incident (see
[incident response](../playbooks/incident-response.md)).

Verified: 2026-12-10. The model providers' pages were read that day
(S67 to S71). Facts marked `[unverified]` were not read on a primary
page: the federal law portal answered 403 to automated reads. Re-read
before the Managing Director signs anything.

## The rule that governs every answer

A questionnaire answer is a statement the agency is held to. Three
rules [judgment]:

1. **State what exists, with evidence.** Each "yes" names the control,
   its owner and where the evidence is kept. No evidence, answer "not
   in place" and give the plan, owner and date.
2. **Claim no certification.** Never write that the agency is
   certified, audited, accredited or compliant with a standard or a
   law. Say what is done ("access is reviewed monthly") and leave the
   label to the reader.
3. **The Managing Director signs.** A signature on a questionnaire or
   DPA is the agency's own; the account manager sends it. You prepare,
   and the answers are checked by automated readers (the Quality
   Reviewer role) before they go up.

## The question groups a UAE buyer sends

Order your answers by these groups; most forms are these ten under
other numbers [judgment]:

1. **Governance:** who is accountable for data; policies; staff
   confidentiality terms; training.
2. **Access:** named accounts, second admin, multi-factor sign-in,
   monthly review, leaver removal within one working day. Source:
   [access management](access-management.md).
3. **Data inventory:** what personal data the agency holds for the
   client, where, why, who sees it.
4. **Processing roles and purposes:** controller or processor, and
   the purposes listed in the DPA.
5. **Sub-processors:** every tool and model provider that touches
   client data, country, purpose.
6. **Residency and transfer:** where data is stored and processed;
   the basis for any transfer abroad.
7. **Retention and deletion:** periods per data class; deletion on
   exit; backups.
8. **Incident and breach:** detection, escalation, client notice time,
   contact.
9. **Continuity:** backup, recovery, key-person cover. Source:
   [business continuity](business-continuity.md). A bank or insurer
   client also asks about its policy review: see the compliance
   pack's [bank and insurer clients](
   ../../compliance/central-bank-outsourcing-and-op-risk.md); the board
   review interval is in [exact clauses](
   ../../compliance/central-bank-exact-clauses.md), section 1.
10. **AI use:** which agents see client data, whether providers train on it,
    who releases anything public (the client, where they approve). Source: [AI
    agent operations](ai-agent-operations.md).

Government-linked buyers add: local contact in the UAE, no
subcontracting without consent, audit right, return of data on
exit [judgment]. Pass any clause that limits liability, grants an
audit or sets a penalty to the account manager and counsel; do not
answer it.

## The shape of a data processing agreement

Read the buyer's draft against these clauses; the agency is normally
the **processor** for the client's customer data and controller only
for its own staff and prospects [judgment].

- **Roles:** who is controller, who processor.
- **Purpose and instructions:** processing only on written
  instructions; a list of purposes (for example "build an audience
  from consented contacts"); no other use.
- **Sub-processors:** a named list; notice of changes (a typical ask
  is 30 days with a right to object [judgment]); the agency stays
  responsible for them.
- **Security measures:** a schedule listing the controls in your
  answers, not adjectives.
- **Retention and deletion:** a period per data class; deletion or
  return within a stated time after the contract ends (30 days is a
  common ask [judgment]); backups age out on schedule.
- **Breach notice:** the processor tells the controller without undue
  delay; agree an hour limit you can meet (24 hours is the agency
  rule, see [incident response](../playbooks/incident-response.md)).
  The federal law sets the duty and leaves periods to regulations
  whose status was not read on a page [unverified]; the
  [compliance](../../compliance/SKILL.md) data-protection file holds
  the current status.
- **Transfer basis:** where data leaves the UAE, the ground relied on
  (the ground is the client's and counsel's to name). The federal law
  sets requirements for cross-border transfer and sharing [S71]; the
  compliance file holds the articles.
- **Assistance:** help with access, correction and erasure requests
  within a stated time.
- **Audit:** answers to a written questionnaire once a year; on-site
  audit only on cause and notice [judgment].

Which regime binds the client (federal, DIFC, ADGM) decides the
clause set; ask the account manager first.

## Sub-processors, including the model providers

Keep a register: provider, service, data class it sees, region,
contract term on training and retention, date read. For the model
providers, read each one's own trust, privacy and sub-processor
pages the week you answer; the pages change and terms differ by plan
and by product. Read on 2026-12-10: Anthropic's commercial terms say it
may not train models on customer content from its services [S68] and
its trust centre lists its sub-processors [S69]. Google says paid
Gemini API quota is not used to improve its products, while unpaid
quota and Google AI Studio without billing are, with human review
possible [S67]. ElevenLabs lists sub-processors and hosting regions on
its compliance portal, with a Zero Retention Mode filter [S70].
Rules [judgment]:

1. Client personal data goes only to a provider whose contract says
   inputs are not used for training and states a retention period.
2. Send identifiers, not names, to a model wherever the task allows.
3. A provider you cannot document goes in the answer as "not used for
   client personal data".
4. Record the date read; stale by 90 days, reread.

## What we hold, and what we do not

Build the honest statement from the tool inventory and access
register, not memory:

- **Hold:** list per client: ad-account access, analytics, creative
  files, CRM exports if sent, run logs with prompts.
- **Do not hold:** card data; passwords in plain text; patient
  records unless the client sent them (then say so and escalate);
  data about a client's customers that was not sent.
- **Not in place:** each missing control as a dated plan. A missing
  control plus a plan is a stronger answer than a vague yes.

## Residency answers

Answer in three lines: where the data is stored, where it is
processed (the model provider's region may differ), and whether it
leaves the UAE. Do not write "data stays in the UAE" unless every
sub-processor in the register is in the UAE. Health data held for a
healthcare client may not leave the UAE without a Health Authority
resolution; escalate before answering (see the
compliance data-protection file, section 7).

## Worked mini-example

Tharwa Advisory's procurement asks: "Are you ISO 27001 certified?"
Wrong: "We follow ISO 27001." Right: "The agency does not hold an
ISO 27001 certificate. Controls in place: named accounts with a
second admin, monthly access review, ... Evidence on request."

## Failure modes

- Answering from the template without checking the register: a tool
  added last month is missing. Detect: compare the register date.
- "Yes" with no evidence. Detect: the checklist item fails.
- Copying last client's answers: a different client has different
  data classes. Detect: client name in the footer matches.
- Promising a breach time you cannot meet.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
