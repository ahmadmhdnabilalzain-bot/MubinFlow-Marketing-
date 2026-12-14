# GA4 and GTM mastery questions (T2, part 1)

Technical interview questions answered from the pack alone;
no hands-on task (LEDGER 4gs). Verified: 2026-12-13. Level `expert`
marks a question that needs a trap or a diagnosis, not recall.

### Q1
What are the retention choices for event data on a standard GA4 property, and
what does the setting not touch?
- Answer: 2 or 14 months (26 to 50 only in 360). It affects explorations and
  funnel reports only, not standard aggregated reports; age, gender and interest
  data keep 2 months regardless.
- Level: senior
- File: ga4-data-settings.md

### Q2
A client changed retention from 14 to 2 months, then back to 14 the next week.
What happened to the data?
- Answer: The change waits 24 hours and can be reverted in that window. After
  that, cutting retention deletes data older than the new period at the next
  monthly run; raising it again only keeps data not yet deleted, it does not
  restore it.
- Level: expert
- File: ga4-data-settings.md

### Q3
What are the three reporting identity options and which needs User-ID to be
useful?
- Answer: Blended (User-ID, device ID, modelling), Observed (User-ID, device
  ID), Device based (device ID only). Blended and Observed give their benefit
  only with User-ID, and need enough signed-in users or thresholds appear.
- Level: senior
- File: ga4-data-settings.md

### Q4
What may a User-ID contain?
- Answer: An internal unique key per person, at most 256 characters, sent
  consistently at login. Never an email, phone or name; the same ID for two
  people merges them.
- Level: senior
- File: ga4-data-settings.md

### Q5
What are the key event lookback windows and their defaults?
- Answer: Acquisition events (first_open, first_visit) 30 days, switchable to 7.
  All other key events 90 days, switchable to 30 or 60. It applies to all models
  and to session attribution, going forward only.
- Level: senior
- File: ga4-data-settings.md

### Q6
Which attribution models remain in GA4 reporting, and how are direct visits
treated?
- Answer: Data-driven, paid and organic last click, Google paid channels last
  click. First click, linear, time decay and position based went in November
  2023. Direct gets no credit unless the whole path is direct.
- Level: senior
- File: ga4-data-settings.md

### Q7
You switch to data-driven and the key events column shows decimals. Why, and is
it a fault?
- Answer: Credit for one key event is split across touchpoints and sums to 1.0
  per event, so event-scoped traffic dimensions show fractions. It is not a
  fault. Session and first-user dimensions are unaffected.
- Level: expert
- File: ga4-data-settings.md

### Q8
A client wants the GA4 report to match Google Ads conversions. What settings
must line up?
- Answer: The same key event imported as the Ads conversion, the Google paid or
  paid and organic channel setting, and the window and counting method (managed
  from GA4 when paid and organic is chosen). Ads conversions sit in the
  Advertising section, not standard reports. Time zone and lag also differ.
- Level: expert
- File: ga4-conversions-audiences.md

### Q9
How many key events, audiences and custom dimensions can a standard property
hold?
- Answer: 30 key events, 100 audiences, 25 user-scoped and 50 event-scoped
  custom dimensions, 10 item-scoped, 50 custom metrics, 5 calculated metrics.
- Level: senior
- File: ga4-conversions-audiences.md

### Q10
An event name is 44 characters and was marked a key event. What happens?
- Answer: It is not reported as a key event: the name limit is 40 characters and
  the appended suffix is lost above it. Rename it.
- Level: expert
- File: ga4-conversions-audiences.md

### Q11
When do enhanced measurement scroll events fire?
- Answer: The first time a user reaches the bottom of a page, when 90 percent
  vertical depth becomes visible. It is not time on page and is not a reading
  measure.
- Level: senior
- File: ga4-property-setup.md

### Q12
Which URL query keys trigger site search by default?
- Answer: q, s, search, query and keyword. Add the site's own key in the
  advanced setting; a form that posts without a URL key needs a data layer
  event.
- Level: senior
- File: ga4-property-setup.md

### Q13
A single-page site shows every page view twice. Give two causes and the check.
- Answer: The history-change option is on and the site also pushes its own
  page_view from the data layer, or a hard-coded gtag and a GTM Google tag both
  send page_view. Tag Assistant shows two page_view per navigation or two Google
  tags with one G- ID.
- Level: expert
- File: ga4-property-setup.md

### Q14
What is the default session timeout and where is it changed?
- Answer: 30 minutes of inactivity, no maximum length. Change it under the web
  data stream, Configure tag settings, Show all, Adjust session timeout; the
  engaged-session timer is on the same screen.
- Level: senior
- File: ga4-property-setup.md

### Q15
How do you set up an internal traffic filter safely?
- Answer: Define the IP rule (adds traffic_type), create the data filter in
  testing state, confirm traffic_type in DebugView, then make it active. A data
  filter is permanent: excluded data is never processed and never reaches
  BigQuery. Up to 10 data filters per property.
- Level: senior
- File: ga4-property-setup.md

### Q16
Include and exclude data filters are both active. In what order do they run?
- Answer: All active Include filters are unioned and applied first as a group,
  then Exclude filters apply in turn.
- Level: expert
- File: ga4-property-setup.md

### Q17
What does cross-domain measurement need on every domain, and what carries the
identity?
- Answer: The same G- measurement ID from the same stream, the domains listed in
  tag settings (conditions use OR logic), and the _gl linker parameter on links
  and forms.
- Level: senior
- File: ga4-property-setup.md

### Q18
Direct traffic jumps after a payment gateway is added. What are the likely
causes?
- Answer: The gateway is not in the cross-domain list or the unwanted referrals
  list, or the redirect strips _gl, so people return as new users or referrals.
  Fix the lists; old wrong attribution fades over the lookback window.
- Level: expert
- File: ga4-property-setup.md

### Q19
What is the order in which page view triggers fire in GTM?
- Answer: Consent Initialization, Initialization, Page View, DOM Ready, Window
  Loaded.
- Level: senior
- File: gtm-web-container.md

### Q20
Which trigger holds the consent default tag, and why?
- Answer: Consent Initialization - All Pages. It fires before every other
  trigger so consent settings are honoured before any measurement tag.
- Level: senior
- File: gtm-consent-mode.md
