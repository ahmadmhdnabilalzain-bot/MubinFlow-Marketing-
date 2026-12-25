# G1 questions: conversion set-up, windows, warehouse, alerts (performance lead)

Technical questions with keys (4gs: no hands-on task). Core, then expert, then
selection (4gx).

### G1-Q1 (core)
What changed in Google enhanced conversions in April 2026?

Expected answer: Enhanced conversions for web and for leads were combined into
one setting; Google Ads accepts user-provided data from website tags, Data
Manager and API connections at once.
File: `library/g1/conversion-setup-by-platform.md`

### G1-Q2 (core)
What happens to offline conversion import on 15 June 2026?

Expected answer: Offline conversion import and enhanced-conversions-for-leads
uploads migrate to the Data Manager API and are blocked in the Google Ads API;
tokens idle January to June 2026 are not allowlisted for the old route.
File: `library/g1/conversion-setup-by-platform.md`

### G1-Q3 (core)
What is the minimum customer data for Google enhanced conversions?

Expected answer: An email (preferred); or full name plus postal code and
country; a phone number only together with an email or a name and address.
File: `library/g1/conversion-setup-by-platform.md`

### G1-Q4 (core)
How is customer data prepared before Google hashing?

Expected answer: Trim spaces, lowercase, phone in E.164, strip dots before the
domain in Gmail addresses, then SHA-256 in hex, or send unhashed and let Google
hash.
File: `library/g1/conversion-setup-by-platform.md`

### G1-Q5 (core)
How long before enhanced conversion impact is visible, and what do you not do
before then?

Expected answer: About 30 days; do not judge the feature earlier.
File: `library/g1/conversion-setup-by-platform.md`

### G1-Q6 (core)
What pairs a Meta browser event with its server twin and in what window?

Expected answer: The same event_id and event_name (eventID is the fourth
argument of the fbq call); duplicates within 48 hours of the first are dropped.
File: `library/g1/conversion-setup-by-platform.md`

### G1-Q7 (core)
Which Meta user fields are never hashed, and which is required for website
events?

Expected answer: client_ip_address is never hashed; client_user_agent is
required for website events sent through the Conversions API.
File: `library/g1/conversion-setup-by-platform.md`

### G1-Q8 (core)
What are the staged onboarding goals Meta sets for the Conversions API?

Expected answer: Set up assets and system user; send one event with the system
user token; send automated events to be integrated; send enough funnel events to
be fully onboarded; then raise match quality.
File: `library/g1/conversion-setup-by-platform.md`

### G1-Q9 (core)
What does TikTok recommend for web conversions?

Expected answer: The Pixel and Events API together with event de-duplication,
consistent events and every match key passed; one of the two is a prerequisite
for Web Conversions.
File: `library/g1/conversion-setup-by-platform.md`

### G1-Q10 (core)
What is the Snapchat de-duplication rule and its common mistake?

Expected answer: One unique ID per conversion, identical on pixel and server
event for the same Pixel ID; the mistake is a template placeholder or null,
which makes every event look unique.
File: `library/g1/conversion-setup-by-platform.md`

### G1-Q11 (core)
Compute a lead value: 1 lead in 8 closes at AED 6,000 average margin.

Expected answer: AED 750 per lead (6,000 divided by 8). A qualified lead closing
1 in 3 is worth AED 2,000.
File: `library/g1/conversion-setup-by-platform.md`

### G1-Q12 (core)
Which Meta attribution window do we judge decisions on, and why record it?

Expected answer: Meta names no default; 7-day click is our house choice to
judge decisions, recorded per ad set; view-through counted beside it
inflates results.
File: `library/g1/attribution-windows-consent.md`

### G1-Q13 (core)
Basic against advanced consent mode: what happens before consent?

Expected answer: Basic: tags do not load, no data is sent. Advanced: tags load
with defaults denied and send cookieless pings; cookies and full data only after
consent.
File: `library/g1/attribution-windows-consent.md`

### G1-Q14 (core)
When must the consent default be set?

Expected answer: Before the tags run; then update on the visitor's choice.
File: `library/g1/attribution-windows-consent.md`

### G1-Q15 (core)
How does the Google Ads transfer to BigQuery run?

Expected answer: Daily scheduled transfers into date-partitioned tables, with a
refresh window up to 30 days and backfill for history.
File: `library/g1/bigquery-ad-data.md`

### G1-Q16 (core)
In what unit are cost fields in the Ads tables?

Expected answer: Micros: divide by 1,000,000 to read AED.
File: `library/g1/bigquery-ad-data.md`

### G1-Q17 (core)
What are the PACE alert caps for Google and Meta?

Expected answer: Google: up to twice the average daily budget on a day; Meta: up
to 75 per cent over (1.75 times). Warn at 1.5 times.
File: `library/g1/alert-rules.md`

### G1-Q18 (core)
What does the TRACKING BREAK rule detect?

Expected answer: Clicks within 30 per cent of the median while results fall to
30 per cent or less of a median of at least 3: traffic fine, outcomes gone.
File: `library/g1/alert-rules.md`

### G1-Q19 (core)
Give the chance of zero results if 5 were expected, and what it means for the
alert.

Expected answer: exp(-5), about 0.7 per cent: under 1 per cent, so alert.
Expected 2 is 13 per cent: no alert.
File: `library/g1/alert-rules.md`

### G1-Q20 (core)
What must the alert hand-in contain?

Expected answer: The sheet with thresholds, owner and time per alert, a dry run
showing the planted fault alerts and nothing else, and the test date.
File: `library/g1/alert-rules.md`

### G1-Q21 (core)
How is the click window chosen from the sales cycle?

Expected answer: At or just above the 80th-percentile gap between first click
and sale, measured from the CRM.
File: `library/g1/attribution-windows-consent.md`
