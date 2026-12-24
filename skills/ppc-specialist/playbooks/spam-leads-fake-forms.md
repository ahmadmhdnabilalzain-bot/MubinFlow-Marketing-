# Playbook: spam leads and fake forms

Verified: 2026-12-10

## Trigger

Leads arrive cheap and nobody books; a form fills with keyboard noise,
repeated numbers or the wrong language; a chat campaign collects
"hi" messages that never reply; cost per lead falls while bookings
do not. [Invalid traffic](../frameworks/invalid-traffic.md) holds the
click-fraud side and the platform credit route; this file is the
lead-side method.

## Inputs

Lead export for 14 to 28 days (name, phone, email, source, form,
timestamp, ad, outcome state), the client's lead-state sheet
([WhatsApp and lead forms](whatsapp-lead-forms.md)), the form
settings, and the reply-time record.

## What counts as junk

Four kinds, treated differently [judgment]:
1. **Bot or script**: many submissions in seconds from one ad, name
   noise, disposable email domains, phone numbers in a sequence.
2. **Fake by a person**: a real person gives a false number to get a
   gift or price. Looks like a lead, never answers.
3. **Wrong fit**: real person, outside the area, the wrong service,
   a job seeker. Not spam; a targeting and copy problem.
4. **Competitor or tester**: staff of a rival or an agency testing.
   Do not accuse; log and exclude by number if the client agrees.

## Steps

1. Mark every lead in the sheet as booked, attended, lost, wrong fit
   or junk. Done when no lead is unmarked and a junk reason is given.
2. Compute the junk rate by source: form, ad, placement, hour. A
   segment with more than 40% junk across 50 leads is paused, not the
   account ([invalid traffic](../frameworks/invalid-traffic.md)).
   Count junk, never guess it: junk rate = leads marked junk divided
   by all leads in the segment, over the stated dates. State it as
   "junk 23 of 60 leads (38 per cent), 1 to 14 March, form A"; with
   fewer than 50 leads in a segment, call it a lead, not a rate.
3. Test the cheap signals on the export, in this order [judgment]:
   - Same phone or email twice, or numbers in a run (050 123 4561,
     ... 4562).
   - Submit time under 4 seconds from page or form open, where the
     platform exports it.
   - Name matching keyboard rows or a single repeated character.
   - A UAE number with the wrong digit count or a mobile prefix that
     does not exist; check it against the telecom number plan
     before declaring it fake [unverified].
   - Reply rate: the client's team calls or messages each lead once
     inside 15 minutes; under 30% contact in 24 hours is the junk
     signal, for the segment, not the person.
4. Fix the form, in this order, one change at a time:
   - Meta instant form: switch from More Volume to Higher Intent,
     which adds a review step before submit [S143]; add one
     qualifying question that costs the fake lead effort (service
     type, building or area, preferred day) [judgment].
   - Google lead form asset: turn on OTP verification so a number
     must be confirmed [S142]; Google stores leads 60 days, so export
     or connect a webhook weekly [S142].
   - Website form (a site change, so a website order or the client's
     web person): a hidden honeypot field and a minimum fill time; a one-time
     code by SMS or WhatsApp for high-value offers; the CRO specialist judges
     the drop in real submissions.
   - Click-to-WhatsApp: a start message that asks one question the
     lead must answer; away message outside hours; count "answered
     the question", not "started a chat".
5. Fix the offer if the junk is human: a free gift or a "free
   consultation" with no step attracts false numbers. Add a small
   commitment (choose a slot, pay a refundable deposit) only after the
   client agrees, because it lowers volume [judgment].
6. Feed the platform: import junk and booked outcomes so bidding stops
   seeking the junk ([signals](../frameworks/conversion-signals.md));
   optimise to a qualified event when 30 or more booked outcomes
   exist.
7. Exclude: placements and partner networks that send the junk
   ([invalid traffic](../frameworks/invalid-traffic.md)); never an
   audience of real people because of one false number.
8. Ask for the credit. Platform credits cover invalid clicks the
   platform judges invalid, not fake form entries typed by a human
   [S47]; do not promise the client a refund for junk leads.
9. Report the junk rate beside cost per lead, and cost per
   qualified lead, in the next report.

## Decision points

- Junk under 15%: leave it; fix at the next form review.
- 15 to 40%: change the form; keep spend; recheck in 7 days.
- Over 40% after a form fix: pause the segment, brief the performance
  lead, and move budget to a route with a human step (chat, call).
- A sudden spike with one ad: pause the ad, not the set; suspect a
  scripted source or a viral post.

## Consent and data

Do not contact leads yourself. Junk numbers still hold personal data:
keep them out of customer-list uploads and delete when the client's
retention rule says so ([compliance pack](../../compliance/SKILL.md),
data protection and electronic marketing files). Do not upload a
junk-marked person as a negative audience to the platform without a
consent basis for that list [S97].

## Quality gate

Junk rate by segment; form change logged with date; outcome import
running; test lead reaches the client team within 1 minute.

## Output

A junk table by source and hour; the form change; a line in the report.

## Failure modes

- Counting the platform's lead number as the result.
- Pausing a good campaign for a handful of fake numbers.
- Adding fields until real people stop submitting; check form
  completion before and after.
- Blaming the platform when the offer invites the junk.
- Naming a rival as the cause.

## Worked example: Sahaab Skin Clinic

Instagram laser leads: 120 in 14 days at AED 38 each, 9 booked. The
export shows 46 numbers ending in runs, 31 names of one or two
letters and 18 duplicates. Junk 79%. The agent switches the form to
Higher Intent, asks "which area of the body?" and "preferred day",
and routes the form leads to a call-back inside working hours. Next
14 days: 52 leads at AED 71, 21 booked, so cost per booked falls from
AED 507 to AED 176 against the AED 260 cap (illustrative; to be
measured on the real account).

## Spend guardrail

No spend change during the fix week; the segment pause is a safe stop
and is logged.

## Effort

Two hours for the first audit; 30 minutes weekly.
