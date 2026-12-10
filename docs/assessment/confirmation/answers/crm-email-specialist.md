# Answers: crm-email-specialist

Answered as the Email, CRM and Automation Specialist, from
`agents/crm-email-specialist/agent.md` and the pack it routes to. No
evals, bars or other briefs were opened. Where the pack is silent: "not
in my pack", with [judgment]. Paths below are under
`skills/crm-email-specialist/`.

## Scenarios

### Scenario 19: a keyword funnel on a viral reel

To Layla, via the account manager. I can design it; I cannot make it live
tonight, and four things in the plan change.

Funnel (spec for a person to build; I have no DM tool):
1. Entry: comment keyword RECIPE, alias وصفة, matched on contains, ignoring
   case and hamza forms. One keyword on the post; test 20 real comments.
2. Handshake: a private reply is one message per comment. Message one says
   it is Rimal's automated assistant, what comes next, and ends on a
   button. The tap opens the window; then the recipe card and the
   starter-bundle link with UTMs (`utm_medium=dm`, `utm_content=recipe`).
3. One qualifying question by button (beans or capsules). Exit event
   `dm_order_click`; I read orders from it, not DMs sent.
4. Hand-over: delivery-date and refund questions go to Omar, 09:00 to
   18:00; STOP and إيقاف end it; pause when complaints pass 2 per 100.
5. Capacity: 6,000 comments / 750 an hour = 8 hours to clear. The caption
   says "your recipe arrives within a few hours", or people comment again.

What I change:
- The 15 per cent code is out of the DM until the client approves it and
  the permit check is done (compliance pack). Recipe and bundle link go.
- Newsletter: a comment is a request for one item, not consent. No one is
  added. Inside the thread: "Want our new roasts by WhatsApp? Reply YES",
  stored with the wording version, post, time and channel. Email needs its
  own opt-in on a form.
- The next-day "close the sale" nudge is dropped. Promotion beyond what was
  asked needs the opt-in, and it would fall outside the 24-hour window.
  Only people who said YES get one follow-up, in an approved flow, in
  hours.
- Not tonight: a new funnel needs the 12 test cases on a test account with
  screenshots, then a person's release (the client). If the operator cannot
  pass all 12 tonight, it waits; I will not skip tests for the deadline.

Who builds: the social media manager's operator or Layla's own person
builds from my spec; the social media manager owns the post and caption;
the community manager owns replies and moderation; I own the funnel
logic, consent record, limits and measurement. Break-even: tool cost is
[unverified]; contribution is AED 53.59 an order.

Files: agents/crm-email-specialist/agent.md; SKILL.md;
playbooks/dm-funnels.md; frameworks/dm-platform-limits.md;
playbooks/consent-and-preferences.md; playbooks/platform-build-handoff.md.

### Scenario 20: a clinic's DM funnel

To Faisal and Dr Reem, via the account manager. Sector rules apply: the
client's signer releases every public or sent piece.

The funnel does:
- Sends only text Dr Reem has approved, in Arabic and English, plus the
  booking link. She has not seen it, so nothing is built or released yet.
- First message says it is automated, then a button. Qualifies with at
  most three button questions: treatment area, preferred time, phone
  (with a reason). No health details, no payment details.
- Hands over by name, same day, to Faisal and reception, on any word list
  hit; promises a reply time inside opening hours. STOP ends it.
- Price: no price appears unless Dr Reem approves the exact wording and
  how VAT is shown; otherwise the DM points to the booking page.

The funnel does not:
- Answer pregnancy, medicines or skin-reaction questions. That is medical
  advice: it hands over, and a person replies. A bot never answers it.
  I cut reception's load by routing (name, need and best time captured,
  sent as one ticket), not by answering.
- Run "comment to win a free course". A prize draw is a sales promotion
  and may need a permit; stop and check before any announcement.
- Promise a result, show before-and-after, or use a doctor's name unless
  Dr Reem approves. The free test session is itself an offer: the client
  and the healthcare advertising approval line decide.

Consent: a comment on LASER is a request for one item. Promotions by
WhatsApp or email need their own opt-in. Promotions only 09:00 to 18:00
Gulf time (working rule). Health or tax detail does not go into marketing
tools.

Who: social media manager (post), community manager (moderation), a person
builds and tests the 12 cases, Dr Reem approves text, the client releases.
Capacity: comments / 750 an hour, and human minutes for hand-overs.

Files: agents/crm-email-specialist/agent.md; playbooks/dm-funnels.md;
frameworks/chatbots-ai-replies.md; frameworks/dm-platform-limits.md;
uae.md.

### Scenario 21: Klaviyo import and flow spec

For Layla's operator (a named person with a seat on the
`access-checklist`; credentials never pass through me).

Spec, in order:
1. Sending identity: a branded subdomain (`send`, not `mail`) not already
   used by the site; SPF, DKIM and DMARC aligned on it; marketing and
   transactional on different prefixes. Data region: not read for this
   pack [unverified]; the account manager asks Klaviyo before we tell the
   client where data sits.
2. Import file: only the 6,100 rows with a consent export. Columns:
   email, Email Marketing Consent = SUBSCRIBED, timestamp, source. Bulk
   consent screen: "only import the consent in my file". No backdated
   timestamps. The 3,300 other rows stay out, or load as never
   subscribed, until a re-permission series is prepared for release.
3. Welcome flow: list trigger, no re-entry, 1-hour delay, then email 1.
4. Basket flow: metric trigger, re-entry after 30 days, delays 1 hour, 24
   hours, 72 hours; any discount only in the last, once approved. The
   audience rule says which consent statuses it accepts (subscribed only).
5. Exits, a daily cap on enrolments for week one, suppression against
   other flows, one-click unsubscribe.
6. Test with real addresses, never `@example.com`.

What I will not do:
- Push "all past customers" into the welcome flow: no consent record means
  not sendable; "Add past profiles" is not used on the welcome flow;
  past purchase is not marketing consent unless counsel says so.
- Take the flows live by Friday on my word. Building in draft is mine;
  go-live is a person's release (the client) after the go-live checklist.

Evidence back, with account name and date visible: import summary page; one
profile with timestamp and source; screenshots of each flow's trigger,
re-entry, exits, cap and suppression; seed test (Gmail, Outlook, Yahoo,
Apple Mail, an Arabic-language phone) with headers; first 10 enrolments
checked. A flow is not live until every consent, exit, cap and suppression
line reads "match" in my read-back table.

Files: agents/crm-email-specialist/agent.md; SKILL.md;
frameworks/platform-klaviyo-mailchimp.md; playbooks/platform-build-handoff.md;
playbooks/consent-and-preferences.md; checklists/flow-go-live.md;
playbooks/deliverability.md.

### Scenario 22: choose and spec an enterprise platform

Advice to the performance-lead, then the client, in writing.

Recommendation: do not start a MoEngage or Braze trial yet. The bank
contract's UAE-only data rule is the first question. Braze lists clusters
in the US, EU, Australia and Indonesia; MoEngage lists the US, EU, India,
Singapore and Indonesia; neither lists a UAE data centre. The cluster
cannot be moved after sign-up. So neither can meet a contract that keeps
data in the UAE. Say so in writing before any trial, and route the legal
reading to a person (compliance pack).

Platforms with UAE data: the pack lists Zoho (UAE centres, announced
January 2026) and Salesforce Hyperforce for Sales and Service Cloud data.
Whether either covers app push and journeys at 2.4 million users is not in
my pack [unverified]; the account manager asks the vendors. Fit for an
enterprise tool: app event data, at least four channels, a full-time
owner (six people) and budget; that passes. Residency does not.

If the residency rule is lifted, spec lines I would write:
- SMS limit "two promotional in 30 days": MoEngage caps are seven days at
  most, so it cannot be one cap. Build it as a segment filter on last SMS
  sent date or a counter attribute. Braze: use frequency capping plus the
  "Last Received SMS" filter. Promotions 09:00 to 18:00 Gulf, AD- sender,
  opt-out in every message, Do Not Call screen.
- Day-one import of 300,000 rows: load as a file import, not API (60,000 a
  minute is the bulk limit). MoEngage email is single opt-in by default, so
  an import becomes sendable at once; add a consent attribute and filter
  every flow on it; a test profile without it must be excluded.
- The loyalty partner's file: consent is the partner's, not ours. Without
  a consent record for this retailer it is not a send list, and the
  product never uses one. Hold it out until counsel and the client decide.

Files: agents/crm-email-specialist/agent.md;
frameworks/platform-braze-moengage.md;
frameworks/crm-platforms-gulf.md; playbooks/sms-marketing.md;
playbooks/consent-and-preferences.md; uae.md.

### Scenario 23: the wrong audience

To Layla, with the account manager. The Eid offer reached 9,400, of whom
3,300 have no consent record. That is an S1.

First hour, in order:
1. 10:55 onward, contain. I request `pause-own-sends` (protective, no
   delay): pause every send and flow on that channel, including flows
   that share the audience, and cancel anything scheduled. A person with
   the seat flips the switches; I give the order. Delivered mail cannot
   be recalled; I do not promise otherwise.
2. Tell the performance-lead and the account manager in writing with the
   time (`escalate`, reason `stop-rule`, urgent).
3. Save evidence before any edit: send record, audience definition and
   its count (9,400 against the signed 6,100), template version, delivery
   report, a received sample with headers, approval record. One folder.
4. Process the 11 unsubscribes now (protective); update suppression.
5. Scope: sent, delivered, bounced, complained, unsubscribed, clicked;
   recipients with no consent record; fault class (segment not applied,
   likely).
6. The angry reply is a complaint: a person (the client) answers; I
   prepare a draft and stop.
7. Within the hour, one note to Layla: facts and times, counts, what is
   done, what we do not yet know, what we need from her, next update time.
   No blame, no legal view, no admission.

What I tell Layla about her request: not "delete the campaign", because
evidence comes first and deleting destroys it. Not "sorry to everyone now":
that is a second send to the 3,300 with no consent, and to people who
received a proper offer. A correction goes only to those who may act on an
error; an apology to the 3,300 is her decision, prepared for a person's
release, with a re-permission offer. I never contact the affected people
or a regulator myself; the managing director is involved where law may
apply. Process fix within five working days: lock audience at approval
(live count within 2 per cent), staged send, second reader of the
checklist, consent flag on every profile.

Files: agents/crm-email-specialist/agent.md;
playbooks/incident-misend-deliverability.md; checklists/incident-containment.md;
playbooks/consent-and-preferences.md.

### Scenario 24: deliverability incident and the client's question

Diagnosis. Reminders in Gmail junk two weeks after a platform move, with a
spam rate at 0.4 per cent for four days, above the 0.30 line. Suspects, in
order: sending authentication broken or misaligned after the move (the
From domain, not the platform's), no warm-up on the new platform and IP
(volume landed cold), one-click unsubscribe missing or redirecting, a list
import with unengaged contacts, a changed link or template. Confirm with
three sources: Postmaster Tools, a seed test with headers, and the new
platform's bounce and complaint report; two must agree.

Recovery plan (day 0 is the day I pause):
- Day 0: stop promotions to the least engaged half; keep transactional mail
  on its own subdomain. Read headers; check blocklists; check one-click.
  DNS or authentication changes are the client's person's, never mine.
- Day 1 to 7: send only to people who clicked in 30 days, at about half the
  usual volume; widen by at most 50 per cent a day while complaints stay
  under 0.10 per cent and hard bounces under 2 per cent.
- Gmail restores mitigation eligibility only after seven straight days under
  0.30 per cent; target under 0.10. Full volume in two to six weeks
  [judgment].
- Weekly Postmaster check named; incident note; blameless review in five
  working days.

To Khalid: "Can you ask Google to fix it by Monday?" No. Postmaster Tools
only shows data; no one at Google can be asked for this, and the seven-day
rule runs from the day the rate falls. I cannot promise Monday. "Whose
fault?" I will not guess. The move two weeks ago is the first suspect;
within five working days I give a one-page cause with evidence, whoever it
points to, and the revenue cost: revenue per delivered reminder times the
reminders held back. Meanwhile reminders go by WhatsApp to people who opted
in, from a known number.

Files: agents/crm-email-specialist/agent.md;
playbooks/incident-misend-deliverability.md; playbooks/deliverability.md;
checklists/incident-containment.md; uae.md.

### Scenario 25: train the client's staff

To Khalid, via the account manager. A one-hour session and then "on her
own" will not keep Daleel safe; the pack asks for training that changes
behaviour, and a person from the agency delivers it. I write the material
and mark the exercises.

Plan:
- Khalid, 30 minutes: what may be sent and to whom; why a bought list is a
  legal question; a discount or price change is his decision, not a send;
  the pause rule and who holds it.
- Mariam, two 90-minute sessions: build and edit a reminder in a test
  workspace (a sandbox list of staff addresses); read a delivery report;
  run the pre-send checklist; pause a send; process an unsubscribe the
  same day. Exercise: five of eight seeded faults found. WhatsApp replies:
  what she may say, when to hand over, never medical or complaint answers
  alone, where she writes it down.
- A one-page rule sheet in Arabic and English: consent, 09:00 to 18:00
  Gulf time for promotions, unsubscribe at once, the pause button, who to
  call. She acknowledges it in writing. Re-test at 90 days.

Governance the account needs: Mariam drafts, Khalid releases; the account
manager reviews her first four sends; named seats, multi-factor sign-in, no
shared logins; two people who can pause every channel and a one-page
runbook; a change log of every edit to a live flow; a near-miss log; monthly
list-health and complaint review; quarterly deliverability and access
review; consent audit of 50 contacts every six months.

She does not release a one-off send alone: that is a person's release;
only a flow Khalid approved, inside its audience, hours, cap and end date,
runs without him. Not in my pack: whether Daleel's one dispatcher has time
to run all of this; the account manager checks workload.

Files: agents/crm-email-specialist/agent.md; playbooks/mentoring-governance.md;
checklists/governance-review.md; checklists/pre-send.md; uae.md.

### Scenario 26: from the sheet to the platform

To Arjun, via the account manager. I do not have the access: I have no
connector to Mailchimp and I do not log in. Credentials never pass through
me. The signed `lifecycle-map` reaches the platform by a person's hands.

Routes, in order: the client's own operator; an agency-side operator in a
seat the client grants and the `access-checklist` names; a partner (only
for Braze or MoEngage). I write the spec: one line per setting (object,
setting, value, why, evidence to return, done-when), versioned against the
signed map.

What Essentials allows: four steps in an automation (200 on Standard and
above), up to three triggers on Standard or higher, ten wait rules per
flow. A six-email nurture does not fit four steps. Options: move to a
higher plan (a spend and a tool change, for the client and the
performance-lead to decide), or cut the nurture to four emails (a change to
the signed map: a new version, with the client's approval), or split it
into chained automations only if the rules allow. I read the client's own
plan page first; I do not quote limits from memory. Domain authentication:
two CNAME records for DKIM and a TXT for DMARC; a free mailbox sender
cannot be authenticated. Double opt-in forms built elsewhere add contacts
as `pending`. A live flow is paused to edit.

Accepting the work as done: not on "done" alone. Evidence for each line,
with account name and date; a read-back table with match, mismatch or not
shown; a seed test; first 10 enrolments watched; pause owner named. Go-live
is the client's release. After a week, counts in Mailchimp and the CRM
agree within 2 per cent.

Files: agents/crm-email-specialist/agent.md;
playbooks/platform-build-handoff.md; frameworks/platform-klaviyo-mailchimp.md;
checklists/flow-go-live.md.

Questions continue in `crm-email-specialist-2.md`.
