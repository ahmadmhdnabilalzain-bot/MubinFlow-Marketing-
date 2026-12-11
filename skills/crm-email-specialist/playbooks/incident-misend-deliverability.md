# Playbook: mis-send and deliverability incidents

Verified: 2026-12-10

Trigger: a send went to the wrong people, with the wrong content or at
the wrong time; a person complains; spam rate, bounces or blocklist
signals rise; revenue from email drops without a cause.

Inputs: the send record of the platform (campaign or flow id, key,
audience definition, counts, template version, timestamps, approver),
Postmaster Tools, the platform's delivery report, the signed
`email-campaign` or `lifecycle-map`.

The first hour decides the damage. Order: contain, evidence, scope,
tell, decide, fix the process. Never delete, edit or re-run the item
before the evidence is saved.

## 1. Classify in five minutes

- S1: personal data reached the wrong people; marketing reached people
  who opted out or never consented; a medical, financial or price claim
  the client had not approved; a send to the whole list by error.
- S2: wrong offer, price, date, language or link that customers may act
  on; wrong audience of consenting people; a flow looping.
- S3: cosmetic (typo, broken image, empty merge field with a fallback).

An S1 or S2 stops all other sends on that channel until the client
releases the restart (LEDGER 4a). S3 is logged and fixed in the next send.

## 2. Contain (minute 0 to 15)

A safe stop is the agent's own action at every level
([SKILL](../SKILL.md)).
1. Pause the send or flow in the platform. If the platform has no
   pause for a running send, pause the audience (suppress the segment)
   and the sending domain's other flows that share the audience. A
   person with the seat does it; the agent writes the order of
   switches and who holds them.
2. Cancel anything scheduled from the same audience or template.
3. Delivered mail cannot be recalled [judgment]. Do not promise the
   client a recall. For a WhatsApp template, a template can be
   paused; sent messages stay [judgment].
4. Tell the performance lead and the account manager at once, in
   writing, with the time. Done when the send is paused and both have
   read the note.

## 3. Evidence (minute 15 to 45)

Save, before any edit: the send record; the audience definition and
its count at send time; the template version; screenshots of the
campaign page and the delivery report; a sample of the received
message and its headers; the approval record; the time of each action.
One folder, named `incident-<client>-<date>`. Do not change the campaign
after this point. Done when every item exists or is marked missing.

## 4. Scope (minute 45 to 90)

- Count sent, delivered, bounced, complained, unsubscribed, clicked.
- Count by cause: how many were in the wrong audience, how many
  without consent record, how many opted out.
- Named contacts affected, if personal data was exposed.
- Which other items used the same audience, template or setting.
- Name the fault class: segment edited after approval; test list used
  live; wrong template version; time zone (platform in another zone, so
  the send fired early); missing fallback; import re-enrolled people in
  a flow; a platform switch; duplicate profiles; a rule rewritten by
  another user. Done when one class is written with the evidence.

## 5. Tell the client (within the hour for S1 and S2)

One message to the client's named contact, with the account manager. Fixed
shape: what happened (facts, times); who was affected (counts); what has been
done and when; what we do not yet know; what we need from you (a decision, a
name); next update time. No blame, no guesses, no admission of liability, no
legal view (see the stop rules in the [compliance](../../compliance/SKILL.md)
pack). Never contact the affected people or a regulator on your own; the client
decides, and where the law may apply the system holds the send and asks the
client for their lawyer's written answer (the breach section of the compliance
pack's data-protection file). For an S1 with personal data: the client's contact
is told within 24 hours at the latest, in practice the same hour [judgment].

## 6. Decide the correction

- Send a correction only when people may act on the error (a wrong
  price, date, venue, link), or when the client decides to. A harmless
  slip is not worth a second email: corrections draw complaints too
  [judgment].
- A wrong advertised price or discount is a consumer-protection
  question; stop, tell the client in writing and hold the
  correction (the compliance pack's consumer-protection file). Do
  not promise to honour it or to withdraw it.
- The correction goes to those who received the error, is prepared for
  the client's release, is short, plain and in the language of the
  original, and offers one route to a person.
- Opted-out people who were contacted: suppress again, record the
  fault, and let the client decide any apology.

## 7. Deliverability incident: signals and steps

Signals and thresholds: Gmail user-reported spam rate under 0.10 per
cent is the target and 0.30 per cent the line to avoid; above it a bulk
sender loses mitigation eligibility until seven straight days below
[S1][S2]. Hard bounces above 2 per cent, a sudden drop on one mailbox
provider, a blocklist hit, or revenue per send falling while opens
rise (Apple Mail inflates opens) are the other signals [judgment].

1. Confirm with three independent sources: Postmaster Tools for Gmail
   [S113], a seed test, and the platform's bounce and complaint report.
   For Outlook.com, SNDS and its junk-report programme give IP-level
   data [S114]. One signal alone is noise. Done when two agree.
2. Stop the cause, not all mail: pause promotions to the least engaged
   half; keep transactional mail on its own subdomain flowing.
3. Check what changed in the last seven days: platform, domain, DNS,
   list import, new source, frequency, template, unsubscribe link.
   Authentication fails often after a DNS edit; read the headers.
4. Check one-click unsubscribe works and returns without a redirect;
   a broken one removes mitigation eligibility [S2].
5. Check blocklists for the sending IP and domain; if listed, fix the
   cause named by the list operator, then request removal [unverified:
   the operator's removal page was not read].
6. Recover: send only to people who clicked in 30 days at about half
   the usual volume for a week; widen by at most 50 per cent a day while
   complaints stay under 0.10 per cent and hard bounces under 2 per
   cent ([deliverability](deliverability.md)). Plan seven days to be
   eligible again at best, and two to six weeks to full volume
   [judgment].
7. Tell the client the revenue cost plainly: revenue per delivered
   send before, times the sends held back. Do not blame the platform
   until the evidence says so.

## 8. Fix the process (within five working days)

Blameless review, one page, dated within five working days: timeline;
the fault class; the control that would have caught it; the owner and
date. Complaint lines to cite in the note: target under 0.10 per cent,
never 0.30 per cent (Gmail user-reported spam rate). Standard controls
[judgment]:
- Lock the audience at approval: at send time the live count must be
  within 2 per cent of the signed count or the send holds.
- Staged send for lists of 5,000 or more: 10 per cent, 30 minutes of
  watching bounces and complaints, then the rest.
- Time zone checked on the build sheet as Asia/Dubai.
- A second person reads the pre-send checklist evidence.
- A test mode that cannot reach the live list.
- Add the case to the team's near-miss log
  ([mentoring and governance](mentoring-governance.md)).

## Worked example: Rimal's Eid email to 9,400

Fault: the Eid offer went to the whole 9,400, including 3,300 contacts
from a marketplace export with no consent record. Class: segment not
applied. Contain: pause the flow that re-sends to non-openers; stop
all sends. Evidence: send record, segment definition with 3,300
unflagged. Scope: 3,300 recipients with no consent basis. S1 (consent).
Client note within the hour; Layla decides on an apology and on a
re-permission message prepared for release. Complaint maths: if 4,000
of the 9,400 are Gmail addresses, 0.10 per cent is 4 complaints and 0.30
per cent is 12; a few angry people reach the red line, so pause promos
to the 3,300, watch Postmaster for a week and keep the next sends to
engaged contacts. Process fix: a consent flag on every profile and a
live count check at release.

## Quality gate

Send paused with time; evidence folder complete; class named; client
note sent with next update time; correction decision recorded; process
fix owner and date set.

## Output

An incident note in the client file, using the
[incident checklist](../checklists/incident-containment.md).

## Failure modes

- Editing the campaign before saving the evidence.
- Telling the client a recall is possible.
- Sending a second mail to correct a typo.
- Treating a deliverability fall as a content problem.
- Contacting affected people or a regulator without the client.

Guidance for marketers, not legal advice. On a matter of law the system
leaves the claim out until the client's lawyer answers in writing.
