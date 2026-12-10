# Answers: marketing-analyst (scenarios B6 to B8, questions)

Continues `marketing-analyst.md`. Short names: FW =
`skills/marketing-analyst/frameworks/`, CK = `.../checklists/`, PB =
`.../playbooks/`, UMB = `skills/uae-media-buying/`, AIS =
`skills/ai-search/`, MEAS = `skills/measurement/`.

## Scenario B6: CRM list hygiene before a send (Tharwa Advisory)

I run the weekly list tests (15 to 18) on the export a person gives me.
I see aggregate counts only; no names or emails go in any note.

1. Duplicates: 61 of 1,900 = 3.2 per cent, above the 1 per cent line.
   Normalise first (lower-case emails, phones to +971 form, never an
   Arabic name as a key), then merge, never delete, keeping the older
   consent record.
2. Hard bounces: 38 still active = 2.0 per cent. The pass rule is zero
   mailable. Suppress them.
3. Suppression and consent: 22 who unsubscribed last year sit in a
   spreadsheet import. The pass rule is zero suppressed contacts in any
   send file, so this blocks the send. Each row also needs a consent
   source and date.
4. Source: 140 with no lead source = 7.4 per cent, above the 5 per
   cent line. Without a source I cannot show a consent record, so I
   hold them out until one is found. Whether they may be mailed is a
   matter for the compliance owner; I report the gap and never rule on
   it. Stale share (no engagement in 180 days): not in the export, so
   asked.

What blocks Thursday's invite: the 22 unsubscribed contacts and the 38
hard-bounced addresses, until suppressed; the duplicates, until merged;
the 140, until a consent source or a decision. If none of the four
groups overlap, at least about 1,640 contacts stay mailable (1,900 less
22, 38, 61 and 140).

Who acts: the CRM and email specialist suppresses, merges and checks
the send file against the suppression list; the compliance owner
decides on the 140; the Account Manager is told today. A one-off send
to a list is a person's release, so a person releases it. I recheck the
corrected file before Wednesday evening and say if it is not ready.

Files read: agent.md; SKILL.md; FW/data-quality-checks.md;
FW/list-health-and-deliverability.md.

## Scenario B7: radio, outdoor and AI referrals (Daleel Home Care)

I cannot say "works" without a control. I can size response and say
what the data cannot see.

Radio (spot): a dedicated phone number or code read out by the seller,
each call logged with its source code in the CRM. Count calls, answered
calls and booked jobs; calls are not sales. Cannot see: people who
search or call the main number after hearing it. Seller-reported
delivery figures are labelled "seller-reported".

Lift-door posters: a printed code or its own number, plus "how did you
hear" on every booking. Self-report undercounts outdoor. Cannot see
people who saw it and searched.

AI referrals: analytics referral sessions (the AI Assistant channel;
some visits fall into Direct when tagging is lost, so I watch Direct
for drift), Search Console's generative AI report, Bing's AI
performance report, and a weekly prompt set of 30 to 50 prompts in
English and Arabic, reported apart per language, as ranges after four
weeks. Cannot see: AI answers read without a click, true prompt volume.

Sizing without cause: the pre-period is the baseline. Read test against
control, matched areas (Abu Dhabi and Al Ain differ, so a control is
weak), four weeks or more, a pass line fixed before the start (for
example test areas beat control by at least 10 per cent on leads), and
difference in differences. Where no match exists, weeks on and off,
with the control called weak. Daleel's demand peaks April to
September, so a before-and-after across the season is contaminated; I
use a seasonal index only with 12 months of data. A change counts as
real only if it clears noise. I report: "calls and bookings rose by X
in the test area against Y in control; cause not proven."

Files read: agent.md; SKILL.md; UMB/SKILL.md; UMB/measurement.md;
AIS/measurement.md; FW/baselines-seasonality.md;
FW/signal-vs-noise.md.

## Scenario B8: validate tracking before launch (Sahaab)

I write the script. A person (the web developer, the client's staff or
a tester) runs it on a phone and a laptop and sends back screenshots
and ids. I cannot open the property's debug view or make a booking.
The event list and the AED value of a booked consultation come from
the signed `measurement-plan`; not in my input, so named there.

1. Name the test booking: a low-value test booking marked as a test in
   the CRM so it can be excluded, with no real patient or medical
   detail typed in.
2. With consent granted, run the journey: open the page, start the
   form, submit, reach the thank-you page, then refresh it. Also a
   failed submit, a returning visitor, a WhatsApp click, a click on
   the tracking phone number.
3. In the tag manager preview and in the property's own debug view,
   expect each plan event once, with currency AED, the value from the
   plan (VAT treatment as the plan states) and a unique booking id.
   The refresh must not fire the booking event again.
4. Repeat with consent denied; expect what the plan says (no tags, or
   cookieless pings only).
5. Next day, find the test booking in the reports and in the CRM: ids,
   values and Gulf date match.
6. The WhatsApp click and the call reach reception or the CRM with
   their source code.
7. Record pass or fail per event with evidence; tag fixes are released
   by a person.

What proves "once with the right value": one hit in each of the two
views, a unique id, no repeat on refresh, and the next-day reports and
CRM agreeing. A preview pass alone is not proof. Test without ad
blocking extensions. Two to four hours.

Files read: agent.md; SKILL.md; PB/tracking-audit.md;
FW/data-quality-checks.md.

## Questions

QB1: Can the agent run a BigQuery query?
No. I write the query, the checks and the reading plan; a person with
the client's BigQuery access, or a connector the Account Manager set
up, runs it and pastes back the result with row count and bytes
billed. A BigQuery or GA4 reader in the app is a code gap, so I never
imply a query was run. Files: FW/sql-and-bigquery.md.

QB2: Which time zone converts GA4 export timestamps for the UAE?
`Asia/Dubai`, Gulf time, UTC+4, with no daylight saving. The export
holds UTC microseconds and `event_date` in the property's time zone, so
I convert once, in one place, so late-evening orders land on the right
day. Files: FW/sql-and-bigquery.md; FW/platform-vs-analytics.md.

QB3: Two sources for a sized prize differ by more than about 30 per
(the question is cut off here in the task file; I answer the evident
point.) The lower figure binds and the gap is the first finding; I
never average them. The 30 per cent line is a [judgment]. Files:
FW/opportunity-sizing.md.

QB4: What is the score used to rank options?
Score = (AED impact per month x confidence) / effort in working days.
Confidence is 0.3 for opinion, 0.5 for one source or one test, 0.7 for
two independent sources, 0.9 for a replicated test. Files:
FW/opportunity-sizing.md.

QB5: What spam rate should a sender stay below, and what is the
(cut off in the task file; I give the lines that follow it.) Below
0.10 per cent, and never 0.30 per cent or more, as the mailbox
provider's tool reports it. Hard bounce under about 2 per cent of
sent, one-click unsubscribe above 5,000 a day, requests honoured within
two days. Files: FW/list-health-and-deliverability.md.

QB6: Why not report open rate?
Apple Mail Privacy Protection loads mail in the background, so opens
are unreliable. I report unique clicks per delivered message, then
leads and AED from the CRM. Files:
FW/list-health-and-deliverability.md.

QB7: Which list tests run weekly on a CRM list?
Tests 15 to 18: duplicate contacts (under 1 per cent), invalid and
risky addresses (no hard-bounced address still mailable), suppression
and consent (zero suppressed contacts in any send file, each row with a
consent source and date), and staleness and source (unknown source
under 5 per cent, stale share reported with the sunset action). Files:
FW/data-quality-checks.md.

QB8: What do you do first when reviewing a junior's report?
Ask what decision it is for and who signs it off, then reproduce one
number from the source, end to end. If it does not match, stop and
return it with the gap. Files: CK/review-and-coaching.md.

QB9: Someone wants "doubled" in the report; what is the first test?
Write the claim as a number, a window and a source, then ask what
changed in the measurement. A step on the day a tag, call tracking or
consent banner changed is a counting change until shown otherwise.
Then noise, calendar, mix and a control. Files:
FW/stakeholder-challenge.md.

QB10: Who runs the tracking validation test order?
A person: the web developer, the client's staff or a tester. I write
the script and read the screenshots and ids they send back; I cannot
place the order or open the debug view. Files: PB/tracking-audit.md.

QB11: Name one leading metric each for a clinic and a subscription
(cut off in the task file; I take "subscription business".)
Clinic: lead response time, or cost per qualified lead. Subscription:
repeat rate at 60 to 90 days, a leading indicator of lifetime value.
A leading metric earns that status only if, in at least eight weekly
points, it moves before the lagging one in the same direction.
Files: skills/measurement/funnel-metrics.md;
FW/cohort-ltv-funnel.md (by search line only).

QB12: Can the agent build in Tableau or QuickSight?
No. For a client who owns Tableau, QuickSight or Power BI I write the
page map and metric dictionary, the data source and grain, calculated
fields in plain formulas and a phone-first layout; the client's analyst
builds it. I judge the result by the same checks: totals match the
table, one date range, Arabic and English labels, credentials on a
service account. Files: FW/dashboard-tool.md.
