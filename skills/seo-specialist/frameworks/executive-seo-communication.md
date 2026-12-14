# Framework: explaining SEO and algorithm change to leadership

Verified: 2026-12-14.

Use when: writing the headline of a `ranking-report`, answering "did
the update hit us?", asking an owner or board for budget or developer
time, presenting a roadmap, or explaining a bad month. Read with
[monitoring and the report](../playbooks/monitoring-report.md) and
[KPIs](kpis-share-of-search.md). Not for: padding a report to look busy.

## What a senior does

Lead with the business outcome and the decision, then the cause, then the
plan; keep the technical detail in an appendix the reader can open. The
reader (an owner, a managing partner, a finance manager) wants three
answers: how are we doing, why, and what do you need from me.

## The five-line headline

1. Outcome: qualified leads, bookings or revenue from organic, against
   last month and the same month last year.
2. Visibility: non-brand clicks and impressions, one sentence.
3. Cause: the main reason for the movement, with the evidence class
   (measured, likely, not established).
4. Risk: the one thing that could hurt next month.
5. Decision: what the reader must approve, by when, and what delay
   costs.

## Translating technical change to business impact

For every technical or algorithm finding write four short sentences:
what happened; what it means in leads or revenue (a range); what we
do; when we will know. Examples (figures illustrative):
- "Google released a core update from 10 to 24 November. Our
  non-brand clicks fell 12 per cent in the same weeks, mostly on two
  guides. We will not change anything until a week after the update
  ends, then compare with the week before it began." [S32]
- "Four service pages are not in Google's index because the developer's
  new template blocks them. Until fixed, they cannot bring enquiries.
  The fix is two hours of work; we will see them indexed within days
  and rankings follow over weeks."
- "Core Web Vitals pass on 41 per cent of mobile visits. Speed alone
  will not lift rankings, but slow pages lose bookings; we propose
  fixing the booking page first." [S24]

## Rules of the room

- Say what we know, what we think and what we do not know. Mark each.
- Give ranges and assumptions, never a ranking date or a guarantee.
  [S30]
- Name the cause of a drop only with evidence of timing and segment;
  "the algorithm" is not a cause ([drop
  diagnosis](../playbooks/traffic-drop-diagnosis.md)).
- When the news is bad, put it in the first screen, with the plan.
- Use the client's words (bookings, enquiries, patients), not "SERP",
  "canonical" or "crawl budget"; add one plain line when a term must
  appear.
- One chart per message: the line the reader needs, labelled in units
  they use (leads, AED).
- Never contradict a number the finance person holds; reconcile first.

## Asking for budget or engineering time

1. State the outcome the work earns and its range (see [revenue
   attribution](../playbooks/revenue-attribution-forecast.md)).
2. State cost in hours and money, and the cost of not doing it (what
   leaks).
3. Offer three options: minimum, recommended, full; say which one you
   recommend and why.
4. Name the decision date and what happens after it.
5. Show the proof plan: leading indicators at 30, 60 and 90 days.

## The quarterly roadmap view

One page: the three bets for the quarter, each with owner, effort,
expected effect as a range, risk, and the metric that proves it; what
was stopped and why; what the client must provide. A change to the
`roadmap-90d` goes to the marketing-strategist through Open items;
this agent proposes and does not edit it.

## Update communications

When Google announces an update or a spam update: within a working day,
send a three-line note to account holders: what Google announced, that
we are watching, when we will report (after the rollout plus a week).
Silence reads as unawareness; panic reads as unprofessional. [judgment]

## UAE notes

- Owners often prefer a short WhatsApp summary with a link to the report; keep
  it in plain language, in the client's language, and prepared for the client's
  release (release level, LEDGER 4a) when it goes out under the agency's name.
- Arabic reports pass the gulf-reader's attested-usage check
  (`../../gulf-reader/frameworks/attested-usage.md`) for tone and numerals.
- Regulated clients (medical, tax): never promise outcomes; the
  headline avoids claims the regulator or the client's expert would
  not accept.


## Facts to quote, read 2026-12-14

- On an update: Google says changes can show in days, or several
  months for sitewide quality to be confirmed, and that a small
  position drop may need no action [S14015][S14016].
- On a core update in progress: the dashboard shows start and end;
  past core rollouts ran about 11 to 18 days [S14014].
- On reports: Search Console data are aggregated and sampled in places
  (API cap 50,000 rows a day per search type; Links is a sample), so
  say "as reported by Search Console" and give the range [S14002].
- On AI features: Google says optimising for them is SEO and has a
  separate report for AI impressions and clicks [S14056][S14061].

## Advanced methods

1. Pyramid. Lead with the decision needed, then the number with its
   range, then the cause, then the next step; detail in an appendix.
2. Pre-read. Send a short pre-read 24 hours before the meeting with
   the one chart and the ask; use the meeting for the decision.
3. Range language. Every forecast is "between X and Y if A and B hold";
   state what would prove it wrong.
4. Cost of delay. Put the monthly money at risk beside each ask, as a
   labelled estimate.
5. Decision log. Record each decision, owner, date and the metric to
   review; open it at the next meeting.
6. Bad-news rule: same day, facts first, then what is known and not,
   then the plan; no adjectives.

## Choosing

- Brief: owner-manager, five minutes. Headline, one chart, one ask.
- Brief: finance director. Cost, range, payback, and what would change
  the call.
- Brief: engineering head. The ticket list with acceptance checks and
  the revenue pages affected.
- Brief: board after a drop. Known, unknown, cost range, decisions
  needed, the next review date.
- Brief: client demanding a rank guarantee. Decline, offer leading
  indicators and a review date.

## Failure modes

- A 20-page tool export. Detect: nobody reads past page two.
- Jargon unexplained. Detect: the client asks what a term means.
- Claiming credit for brand-driven growth. Detect: brand and non-brand
  not separated.
- Hiding a bad month in the appendix. Detect: bad news after screen one.
- No decision asked. Detect: the report ends with "FYI".

## Worked example: the message after a bad month (Daleel Home Care)

Never refuse an angry owner's number; give a conditional range and no
date. Lead with leads, not clicks. [judgment: range]

"Hassan, last month we lost about [x] enquiry leads from Al Ain (from
the form and call records; clicks fell 22 per cent). Cause: a rule on
the site told Google to skip the Al Ain pages for nine days; it was
removed on [date] and checked on the live site. Recovery: if Google
re-reads the pages as expected, most of the lost visits should return
in about two to six weeks, so a range of [low] to [high] leads a
month, and it will be slower if re-reading is slow; I cannot give a
date. To stop a repeat: no site release goes out without a robots
check, and an alert fires if indexed pages drop 10 per cent in a
week. Decision needed: approve the release check by [date]."

Placeholders stay until the lead and call records are pulled.

## Worked example: the message to Tharwa's managing partner

"Hessa, non-brand clicks rose 24 per cent in November (331 to 410) and
impressions 31 per cent, but one key term, VAT registration UAE, slid
from position 6 to 9 on 14 November, inside Google's core update window
of 10 to 24 November. The update has now ended and the term is still at
9, so we think the page lost ground to fresher guides, though we cannot
prove the update was the cause. Next: refresh that guide with the
current authority rules and compare with the weeks before the update.
Decision needed: approve two hours of your time for the fact check by
12 December." Figures are the scenario's own; the dates are
illustrative.
