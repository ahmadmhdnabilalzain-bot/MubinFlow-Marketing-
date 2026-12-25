# G1 questions, part 2: expert and selection (performance lead)

Technical questions with keys (4gs: no hands-on task). Core, then expert, then
selection (4gx).

### G1-Q22 (core)
Which query flags spend with no results?

Expected answer: Q2: spend above zero, zero results, and a seven-day average of
results of at least 3 on the same campaign.
File: `library/g1/bigquery-ad-data.md`

### G1-Q23 (expert)
Why does a flat history break a z-score alert and what does the script do?

Expected answer: The median absolute deviation is 0, so the score divides by
zero; it uses mean absolute deviation scaled by 1.2533 instead, and returns
Infinity for a change from a perfectly flat series.
File: `library/g1/alert-rules.md`

### G1-Q24 (expert)
Dentist: median lag 6 days, 80th percentile 19, 95th 41. Which windows and why?

Expected answer: Google 30 days (credits about 90 per cent); the 7-day default
credits about half and starves the optimiser of sale signals, so judge the
campaign on leads and import sales on the 30-day setting.
File: `library/g1/attribution-windows-consent.md`

### G1-Q25 (expert)
Why does a window change midway make a before-after comparison wrong?

Expected answer: The numbers move because of the setting, not the ads; record
the date and compare like with like.
File: `library/g1/attribution-windows-consent.md`

### G1-Q26 (expert)
The Meta server event uses a fresh random ID. What is the effect and the fix?

Expected answer: It is a second event, not the same one; generate the ID once on
the page and pass it to both browser and server.
File: `library/g1/conversion-setup-by-platform.md`

### G1-Q27 (expert)
Why read complete days only in alerts and reports from the transfer?

Expected answer: Today's row is incomplete and often revised for days; late
conversions and cost corrections arrive within the 30-day refresh window.
File: `library/g1/bigquery-ad-data.md`

### G1-Q28 (expert)
What do you check first when clicks are steady and results vanish, and what
never to do?

Expected answer: The last site, form, consent or tag change; then each
platform's event diagnostic; then a live test conversion. Never change bids to
fix a break.
File: `library/g1/alert-rules.md`

### G1-Q29 (expert)
The fbp/external_id de-duplication route: its limits?

Expected answer: It mainly removes a server event that follows a browser event;
a server event is not discarded if no browser event arrived in the previous 48
hours, and it does not de-duplicate one-source duplicates.
File: `library/g1/conversion-setup-by-platform.md`

### G1-Q30 (expert)
What does a post-banner fall in reported conversions mean?

Expected answer: Measurement change, not ad decay: platforms model gaps only
when data thresholds are met, so low-volume accounts show lower numbers; compare
four-week totals, not rows.
File: `library/g1/attribution-windows-consent.md`

### G1-Q31 (expert)
How do you judge an offline upload's quality?

Expected answer: Accepted rows over rows sent; under about 60 per cent means
identifiers are missing or mis-formatted.
File: `library/g1/conversion-setup-by-platform.md`

### G1-Q32 (selection)
Brief: car dealer, sales close in the showroom, 30 leads a day. Browser tag,
server events or offline import?

Expected answer: Offline import (with enhanced conversions for leads) plus
browser and server events for the lead. Sales close offline so only the CRM
knows the result; browser-only misfits any account optimising to a lead on
iOS-heavy traffic.
File: `library/g1/conversion-setup-by-platform.md`

### G1-Q33 (selection)
Brief: information site, one form, AED 4,000 a month, no developer. Which route?

Expected answer: Browser tag with enhanced conversions; server events would cost
more than they return and a broken server job is worse than none.
File: `library/g1/conversion-setup-by-platform.md`

### G1-Q34 (selection)
Brief: a CRM export and 20 sales a month. Data Manager, Data Manager API or a
manual file?

Expected answer: Data Manager with the CRM export or BigQuery as source; the API
fits a product with its own server; a manual file fits under about 20 sales a
month with the client doing it weekly.
File: `library/g1/conversion-setup-by-platform.md`

### G1-Q35 (selection)
Brief: one platform, one CRM sheet, AED 12,000 a month. Warehouse or sheet?

Expected answer: Sheet and platform screens; a warehouse is justified near AED
30,000 a month or two platforms plus a CRM; without an owner it decays.
File: `library/g1/bigquery-ad-data.md`

### G1-Q36 (selection)
Brief: AED 400 a day, one campaign, no peak event. Which alert set?

Expected answer: PACE and TRACKING BREAK only, on the platform's own
notifications; more rules make noise. All five for a launch or peak day.
File: `library/g1/alert-rules.md`

### G1-Q37 (selection)
Brief: a client's counsel wants no data to leave before consent. Basic or
advanced consent mode?

Expected answer: Basic; advanced fits when modelling matters and the counsel
accepts cookieless pings.
File: `library/g1/attribution-windows-consent.md`

### G1-Q38 (selection)
Brief: property developer, 90-day cycle. Which window and which optimisation
event?

Expected answer: A 30 to 90 day click window set from lag; offline upload so
sales return; optimise to the lead with a short window and report sales on the
long one.
File: `library/g1/attribution-windows-consent.md`

### G1-Q39 (selection)
Brief: Meta, TikTok and Snap spend with a CRM, three accounts. Free export or
paid connector?

Expected answer: Free scheduled exports into Sheets or Cloud Storage for under
three accounts; a paid connector such as Supermetrics needs the owner and is
justified only when hours spent exceed the fee.
File: `library/g1/bigquery-ad-data.md`


