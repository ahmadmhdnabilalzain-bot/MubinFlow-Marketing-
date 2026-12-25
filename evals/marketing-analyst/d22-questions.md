# Questions D22: marketing analyst depth pass

Answer from the pack alone. Sources S14100 to S14102, read 2026-12-14.
Expert items are marked (expert). Selection items are marked (selection).

### Q1
A blended cost per booked job rose while each city's cost barely moved.
Which two effects does the bridge split, and what must you state beside
the numbers?

Expected: rate effect (within segment) and mix effect; which period's
  shares weight the rate term, because the split moves with it.

File: frameworks/analysis-traps.md Decision rules 4

### Q2 (expert)
A client asks you to slice an email test by "users who opened" to find
the real lift. What is wrong and what do you do?

Expected: opening is caused by the email, so it is a mediator;
  conditioning on it hides part of the effect. Report the net effect
  of the whole assigned group [S14100].

File: frameworks/analysis-traps.md Decision rules 3

### Q3 (expert, selection)
Pooled data say a campaign lowered conversion; split by city it raised
it in both. Which view do you report?

Expected: the data cannot say; write how the city relates to the action.
  City exists before the action (confounder or mix), so within-city
  rates plus a mix bridge. If the split variable were caused by the
  action, the pooled view would stand [S14100].

File: frameworks/analysis-traps.md Decision rules 1 to 3

### Q4
What is the limit on an event name, and what happens to a key event
whose name is longer?

Expected: 40 characters; over 40 it loses its appended suffix and is
  not reported as a key event [S14101].

File: frameworks/analytics-data-model.md Limits re-read

### Q5 (expert)
A long Arabic product title is sent as a parameter and the value is
cut. Why, and what is the fix?

Expected: parameter values are capped at 100 characters (page_title
  300), and the count is by encoded length, the same for Arabic. Send a
  short product id and join in BigQuery or a sheet.

File: frameworks/analytics-data-model.md Decision rules 3

### Q6 (selection)
A client wants the monthly revenue figure to reconcile with their
accounts. Standard report, exploration or BigQuery?

Expected: standard report for the total; BigQuery for row-level
  audit; not an exploration, because sampling and thresholds can change
  it.

File: frameworks/analytics-data-model.md Choosing

### Q7
How old must the newest day in a Monday report be before it goes into
a verdict?

Expected: at least 48 hours; processing can take 24 to 48 hours; show
  the two newest days hatched [S14102].

File: playbooks/weekly-analysis.md Settled rules 1

### Q8 (expert)
Last week's printed conversions were 212; after revision they are 231.
How do you handle it in this week's report?

Expected: compare against the revised figure; print "was 212, now 231"
  once in the header; do not overwrite silently.

File: playbooks/weekly-analysis.md Settled rules 2

### Q9 (selection)
A client with eight bookings a week asks for a weekly verdict report.
What cadence and view do you propose and why not weekly verdicts?

Expected: fortnightly or monthly with a rolling four-week view; one
  booking is a 12 per cent swing, so weekly verdicts chase noise.

File: playbooks/weekly-analysis.md Choosing

### Q10
Gmail's sender page: which senders need DMARC and one-click
unsubscribe, and what spam-rate ceiling applies?

Expected: senders of more than 5,000 messages a day to Gmail need SPF,
  DKIM and DMARC (policy may be none) and one-click unsubscribe on
  marketing mail; spam rate below 0.3 per cent in Postmaster Tools for
  all senders [S14103].

File: frameworks/list-health-and-deliverability.md Re-read

### Q11 (expert)
Deliverability fell at Gmail only; engagement elsewhere is flat. What
do you check first and why?

Expected: authentication and infrastructure (SPF, DKIM, DMARC
  alignment, PTR) before content; a one-provider drop with flat
  engagement elsewhere points to a provider-side rule.

File: frameworks/list-health-and-deliverability.md Decision rules 2

### Q12 (selection)
A client sends 900 emails a week. Use Postmaster Tools or something
else for health?

Expected: Postmaster may show little at that volume; read bounce and
  click data from the platform, a seed test the client runs only as a
  hint, and say what the data cannot see.

File: frameworks/list-health-and-deliverability.md Choosing

### Q13
The GA4 Data API standard limits: which hourly cap does a shared
agency Cloud project hit first, and what is it?

Expected: 14,000 tokens per project per property per hour (against
  40,000 per property per hour) [S14105].

File: frameworks/reporting-apis.md GA4 Data API quota

### Q14 (expert)
Your weekly job runs for twelve clients at 08:00 and some fail with
429 and 5xx. What do you change?

Expected: stagger runs; split clients across Cloud projects; wait for
  running requests; stop after three 5xx since server errors have a
  10 an hour quota; log the quota balance.

File: frameworks/reporting-apis.md Decision rules and Traps

### Q15 (selection)
A client wants three years of daily data joined to CRM bookings. API,
sheet connector or BigQuery export? Why not the others?

Expected: BigQuery export for long history and joins; the API is for
  summary tables and costs tokens by range; a sheet hits cell and
  fetch limits.

File: frameworks/reporting-apis.md Choosing

### Q16
What does a site that blocks Google tags until consent lose,
compared with one that loads tags and sends cookieless pings?

Expected: modelled data for denied users: Analytics uses cookieless
  pings for behavioural and conversion modelling, which a blocked tag
  cannot send [S14106].

File: frameworks/consent-and-privacy.md Re-read

### Q17 (expert)
Sessions fell 20 per cent after a banner change; bookings are flat.
How do you show it is measurement, and what do you restate?

Expected: sessions per click ratio break on the date, Safari and
  in-app browsers first, CRM anchor flat; restate in two segments,
  never splice; base CPA on bookings.

File: frameworks/consent-and-privacy.md Decision rules 3 and 4

### Q18 (selection)
Adviser says no contact with Google before consent. Basic or
advanced mode, and what does it cost?

Expected: basic; costs modelled data and observed data; assume no
  modelling; lean on CRM outcomes.

File: frameworks/consent-and-privacy.md Choosing

### Q19
How long can GA4 data-driven attribution re-assign credit after a
conversion, and what does that mean for last week's channel split?

Expected: up to 7 days; last week's split can change, so record the
  read date [S14108].

File: playbooks/attribution-incrementality.md What the models do

### Q20 (expert)
A client says data-driven attribution proves search drives sales. Reply.

Expected: it is a model of the account's own paths (with a
  counterfactual from holdback trials), not a test of this campaign;
  with overlap above 1.3 do not move budget on it; run a lift or geo
  test.

File: playbooks/attribution-incrementality.md Traps

### Q21 (selection)
Two regions, one dominant channel, steady weekly spend, 14 months of
data: lift test, geo test or mix model, and why not the others?

Expected: geo or on-off test if regions can be separated; a mix model
  fits several channels and a year of data; platform lift does not
  answer a multi-channel question.

File: playbooks/attribution-incrementality.md Choosing

### Q22
How often do Google marketing connectors refresh in Data Studio
(Looker Studio), and can it be changed?

Expected: every 12 hours, and it cannot be changed [S14109].

File: playbooks/dashboard-build.md Settings read

### Q23 (expert)
A blend of Ads and GA4 breaks after a client renames a campaign. What
is the fix and the rule?

Expected: join on campaign id plus date from a prepared view, not a
  free-text name; at most one blend per chart; move joins to a
  warehouse view.

File: playbooks/dashboard-build.md Decision rules 1

### Q24 (selection)
Eight clients, each with a GA4, an Ads account and a CRM sheet: direct
connectors or a prepared warehouse view?

Expected: prepared view; direct connectors fit a small account with a
  few charts; with many clients the joins and quotas bite.

File: playbooks/dashboard-build.md Choosing

### Q25
Which line of the monthly summary comes first, and what comes last?

Expected: headline against goal first; risk and next date last.
  Inverted pyramid [S14111].

File: playbooks/monthly-client-report.md Methods 1

### Q26 (expert, selection)
A board wants a deck; the client also forwards PDFs. How many versions
of the numbers do you produce?

Expected: one set of numbers, one bridge; the deck and the report both
  draw from it; never two versions with different figures.

File: playbooks/monthly-client-report.md Choosing

### Q27
A rate is 3.0 per cent from 30 outcomes in 1,000. What is its 95 per
cent interval and what follows?

Expected: about 2.1 to 4.3 per cent; a difference of a few tenths of a
  point is unproven [S14113].

File: playbooks/deep-dive.md Minimum counts

### Q28 (expert)
How many per group are needed to see 3.0 to 3.6 per cent at 80 per
cent power?

Expected: about 13,900 per group; so a small account cannot read it in
  a month.

File: playbooks/deep-dive.md Minimum counts

### Q29 (selection)
"Which audience is worth more" and "where do leads drop": which cuts?

Expected: segment cut for the first, funnel cut for the second; cohort
  only for repeat value.

File: playbooks/deep-dive.md Choosing
