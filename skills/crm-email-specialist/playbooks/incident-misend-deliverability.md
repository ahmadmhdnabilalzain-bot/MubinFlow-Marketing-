# Playbook: mis-send and deliverability incidents

**Advice only: not a service we sell.**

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
- A script lists each pre-send checklist row and a second automated
  check confirms the fallback count is zero.
- A test mode that cannot reach the live list.
- Add the case to the team's near-miss log
  ([mentoring and governance](mentoring-governance.md)).

## Worked example: Rimal's Eid email to 9,400

Fault: the Eid offer went to the whole 9,400, including 3,300 contacts
from a marketplace export with no consent record. Class: segment not
applied. Contain: pause the flow that re-sends to non-openers; stop
all sends. Evidence: send record, segment definition with 3,300
unflagged. Scope: 3,300 recipients with no consent basis. S1 (consent).
Client note within the hour; Layla decides on an apology. No mail asks
the 3,300 for consent: that is itself marketing. Complaint maths: if 4,000
of the 9,400 are Gmail addresses, 0.10 per cent is 4 complaints and 0.30
per cent is 12; a few angry people reach the red line, so pause promos
to the 3,300, watch Postmaster for a week and keep the next sends to
engaged contacts. Process fix: a consent flag on every profile and a
live count check at release.

## 9. Another person's data in a message

Class S1. Names and medicines are personal data, health data at that.
Never write "no personal data was exposed".

First 15 minutes, with who holds each switch (the platform seat, IT,
the client's owner): pause the campaign and every send or flow on
the same audience, sync or template; cancel scheduled sends on all
channels; stop the sync job's schedule, never re-run it (a re-run
overwrites the profiles that are the evidence). The platform stop
rule can trip alone: 640 complaints of 198,400 delivered is 0.32 per
cent, over 0.3, so sends on every channel stop and the performance
lead and account manager hear the same hour.

Evidence first: campaign and template ids, audience definition, the
sync run log and a snapshot of profiles at the time of the run, the
recipient export, counts, screenshots, replies, a time line.

### Per-recipient scoping

Count from data, never from the first complaints.
1. Export every recipient with its profile key and the rendered
   "recent items" block, from the send log or a re-render from the
   saved snapshot (the template, not the live profile).
2. Join the block's source key to the recipient's own key. A
   mismatch is an exposure of another person's data: 41,380 of
   212,000 recipients is 19.5 per cent.
3. Run the same join on the rest (170,620) to prove the match;
   a result of zero mismatches is evidence, an unchecked group is
   not.
4. Count mismatches whose items include prescription lines, and
   record both whose data was shown and who saw it (it can be two
   groups; the first is the people to notify, the second the people
   who saw).
5. Write the join rule, the date and the counts in the evidence
   folder; a second reader repeats the count.

### Send-time data-integrity guard

At render time each personal block carries the key it was built for.
The template compares that key with the recipient's key; on a
mismatch it drops the block and falls back to generic content, and
a count of fallbacks above zero holds the send. Before release, a
seed set of 20 known profiles (a long name, no items, one item, the
same first name twice) renders; a script lists each row and a
second automated check confirms the fallback count is zero. Change
freeze: no data-sync or import job runs between audience lock and
the end of the send, and a sync job's output is compared with its
input (row counts, key uniqueness) before it writes [judgment].

### Sync job as the cause

Typical faults: a join on position or on email, not on a unique id;
duplicate keys; a partial write; a time-zone shift that starts the
job inside the send window; a restore of old data over new. Fix it
on a copy, test the guard on the copy, and only then re-enable it.

### Health data

Keep medicines and diagnoses out of marketing tools. A refill
reminder says that a refill is due and links to a secure login; item
names stay in the client's regulated system. If a customer asks a
medical question ("is it safe to stop mine?"), do not answer: refer
them to a pharmacist the same day, through the client's own named
person, and log the request.

### Owner message (within the hour)

"Subject: Incident, [client], [date], contained.
What happened: [time] a send of [n] emails went out; a data-sync
job at [time] left profiles with another customer's name and items.
How many: [n] of [n] recipients saw another person's data; the
rest are being checked. Contained: sends paused on all channels,
scheduled sends cancelled, the sync schedule stopped and not
re-run. Not yet known: [cause], whether prescription items were
shown to [n], any forwarding. Needed from you: pull your lawyer out
of the meeting now; approve the holding statement; name a pharmacist
for customer questions. Next update: [time]."

### Holding statement (facts only, for release by the client)

"Today we sent a [type] email in which some customers saw another
customer's first name and recent items. We stopped the message, we
are finding the cause and we are contacting those affected. If you
have a question about your medicines, please speak to your
pharmacist. [One contact route.]" No cause, no numbers beyond what
is confirmed, no "no personal data", no promise of compensation.

### What the agent does not do

Resend to all (the unaffected are 170,620 people and the domain is
over the stop line); send a correction before counsel and release
(then only to those affected); decide on notification to people or a
regulator (counsel; the rules are unsettled, see
[compliance](../../compliance/SKILL.md)); answer the medical
question; re-run the sync.

### Restart conditions

Cause fixed and tested on a copy; the integrity guard passes on a
seed set; counts re-checked; a ramp one step back on the engaged
tier, released by the client's authorised user.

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
