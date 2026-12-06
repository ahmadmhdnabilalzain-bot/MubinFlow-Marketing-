# Questions for the measurement pack

Each question is answered from the pack alone. The expected answer and
the file that holds it follow the question.

### Q1
A reel has 9,600 reach, 12,400 views and 650 engagements; the account
has 22,400 followers. Give the engagement rate by reach, by views and by
followers.
- Answer: by reach 6.8 percent (650 / 9,600); by views 5.2 percent;
  by followers 2.9 percent. State the base each time.
- File: kpi-reach-engagement.md

### Q2
Which engagement rate does the agency report by default for organic
posts, and what is excluded from engagements?
- Answer: engagement rate by reach; engagements are reactions, comments,
  shares and saves, excluding link clicks; shares and saves also
  reported separately.
- File: kpi-reach-engagement.md

### Q3
How does LinkedIn define campaign engagement rate?
- Answer: paid and free clicks divided by impressions.
- File: kpi-reach-engagement.md

### Q4
What makes a display impression viewable under the MRC standard, and
what is the video rule?
- Answer: display: at least 50 percent of pixels in view for 1
  continuous second; video: at least 50 percent of pixels in view for 2
  continuous seconds; large display units (242,500 pixels or more) may
  use 30 percent if disclosed.
- File: kpi-reach-engagement.md

### Q5
In GA4, what is an engaged session and how is bounce rate defined?
- Answer: a session longer than 10 seconds, or with a key event, or
  with two or more page or screen views; bounce rate is 1 minus the
  engaged-session rate (GA4 calls it engagement rate).
- File: kpi-traffic-conversion.md

### Q6
Why should open rate not be used for email targets?
- Answer: Apple Mail Privacy Protection downloads remote content in the
  background whether or not the email is opened, so opens are inflated;
  use click rate, conversions and revenue per recipient.
- File: kpi-cost-revenue-retention.md

### Q7
Rimal Roastery (fixture costs): order AED 138; goods 57.96; card fee 2.9
percent plus AED 1; delivery 12; packaging 4; a refused cash-on-delivery
order costs AED 138.96, with 28 percent of orders on cash and 14 percent
of those refused. Give contribution per order, margin and break-even
ROAS.
- Answer: before refusals 138 - 57.96 - 5.00 - 12 - 4 = 59.04; refusal
  cost 0.28 x 0.14 x 138.96 = 5.45; contribution AED 53.59; margin 38.8
  percent; break-even ROAS 138 / 53.59 = 2.58.
- File: unit-economics.md

### Q8
A client wants 10 percent of revenue as profit after ads, with the
contribution margin at 38.8 percent. What is the target ROAS?
- Answer: 1 / (0.3883 - 0.10) = about 3.47.
- File: unit-economics.md

### Q9
Tharwa Advisory: 22 percent of qualified leads become clients, goal
AED 900 per qualified lead, client value AED 30,000 a year for 3.4
years at 52 percent gross margin. Give media CAC, LTV, LTV/CAC and
payback.
- Answer: CAC 900 / 0.22 = AED 4,091; LTV AED 53,040; LTV/CAC 13.0;
  monthly contribution AED 1,300; payback 3.1 months.
- File: unit-economics.md

### Q11
Are UTM values case sensitive, and what is the agency's character rule?
- Answer: yes, `google` and `Google` are different sources; lowercase
  letters, digits, hyphens and underscores only; underscores are field
  separators in campaign and content values, hyphens join words.
- File: utm-convention.md

### Q12
Which UTM parameters make up the minimum set, and which two reduce
`(not set)` values when added?
- Answer: source, medium and campaign; adding `utm_id` and
  `utm_source_platform` reduces `(not set)`.
- File: utm-convention.md

### Q13
When a Google Ads click is auto-tagged and also has UTMs, which values
does GA4 use, and what is the exception?
- Answer: the auto-tagged values win for source and medium; exception:
  if the click id cannot be used and any UTM is present, all values come
  from the UTMs and missing ones show as (not set).
- File: utm-convention.md

### Q14
Name the fields of the campaign naming pattern and give an example.
- Answer: client, market, objective, channel, theme, yyyymm, joined
  with underscores, for example
  `rim_uae_sal_meta_eid-gifting_202703`.
- File: naming-conventions.md

### Q15
A purchase event has two items at AED 129.00 each, shipping AED 18.00.
What is `value`, and what must `transaction_id` never be?
- Answer: value 258.00 (items only, excluding shipping and tax);
  transaction_id must never be empty or a constant: one id per order.
- File: event-taxonomy.md

### Q16
What is the expected value of a Tharwa qualified lead for bidding?
- Answer: 0.22 x AED 15,600 first-year contribution = AED 3,432.
- File: event-taxonomy.md

### Q17
State the Meta de-duplication rule for pixel and Conversions API events,
and the window.
- Answer: the event id and the event name must match; the window is 48
  hours from the first event with that id; the first event received is
  preferred.
- File: server-side-and-dedup.md

### Q18
Meta merged purchases 1,420; server events 905; order system 912. Is
de-duplication working?
- Answer: no; 1,420 / 905 = 1.57, above the 1.1 limit, and 56 percent
  over the order system (limit 5 percent): partial failure with about
  515 duplicates. About 2 times the larger source would mean none.
- File: server-side-and-dedup.md

### Q19
How does TikTok handle duplicate events across pixel and Events API?
- Answer: same event name and event id; cross-channel duplicates are
  merged when they arrive after 5 minutes and within 48 hours; the first
  event received is kept.
- File: server-side-and-dedup.md

### Q20
Meta claims 640 purchases, Google 520, TikTok 95, email 310; the order
system has 1,310 orders. What do you conclude?
- Answer: claims sum to 1,565, an over-claim of 255 (19.5 percent); do
  not add platform claims; use blended efficiency and incrementality for
  budget decisions.
- File: attribution.md

### Q21
What are the GA4 key event lookback defaults?
- Answer: 30 days for acquisition events, 90 days for other key events.
- File: attribution.md

### Q22
Landing page baseline 4.0 percent, target lift 20 percent relative, 80
percent power, 5 percent two-sided. Sample per group and total?
- Answer: about 10,314 per group (7.849 x 0.0841 / 0.000064); about
  20,628 in total; the 16 x variance / delta^2 shortcut gives 9,600.
- File: test-statistics.md

### Q23
Planned 50/50 split; observed 50,000 and 48,800. Is it a sample-ratio
mismatch?
- Answer: chi-square 14.57, p about 0.00013, below 0.001: yes; do not
  read the result, find the cause. (Between 0.001 and 0.01: flag and
  recheck, provisional only.)
- File: test-statistics.md

### Q24
Variant A 120 leads from 4,000 clicks; variant B 144 from 4,000. What
do you report?
- Answer: 3.0 vs 3.6 percent; difference 0.6 points; 95 percent
  interval -0.18 to +1.38; p about 0.13; not significant; no clear
  winner yet.
- File: test-statistics.md

### Q25
Twenty independent tests at 5 percent: chance of at least one false
positive, and the Bonferroni threshold?
- Answer: 1 - 0.95^20 = 64 percent; Bonferroni 0.05 / 20 = 0.0025.
- File: test-statistics.md

### Q27
What are the minimums for Google's user-based Conversion Lift?
- Answer: campaign budget of at least USD 5,000, at least 1,000 observed
  conversions a month, at least 7 days (over 14 recommended); not
  available to all accounts.
- File: incrementality.md

### Q28
Rimal's email list has 9,400 addresses, 6,100 with consent on record. A
10 percent holdout of the mailable base: what is the smallest lift it
can detect?
- Answer: the mailable base is 6,100 (consent on record), not 9,400;
  a 10 percent holdout is 610; the smallest detectable lift is about 1.9
  percentage points (about 75 percent relative at 2.5 percent baseline):
  underpowered for small lifts.
- File: incrementality.md

### Q29
How much history does a marketing mix model need?
- Answer: Meridian: at least two years of weekly data for geo-level
  models, three years for national or monthly data; Robyn: at least two
  years of weekly data (four to five years if monthly).
- File: incrementality.md

### Q30
How should a client be told that "110 percent of the UAE is on social
media"?
- Answer: it is 12.5 million social media user identities, not unique
  people; the source warns identities may not represent unique
  individuals.
- File: benchmarks.md

### Q31
Which consent-mode volumes enable GA4 behavioural modelling?
- Answer: at least 1,000 events a day with analytics storage denied for
  7 or more days, and at least 1,000 daily users with it granted on 7 of
  the previous 28 days; no guarantee.
- File: tracking-stack.md

### Q32
How long is the upload window for Google offline conversions?
- Answer: within 90 days of the click, 63 days when enhanced-conversion
  personal data is used.
- File: tracking-stack.md

### Q33
What does Safari do to script-set cookies?
- Answer: deletes them after 7 days without user interaction with the
  site; capped at 24 hours on a landing page where link decoration from a
  tracker is detected.
- File: consent-and-privacy.md

### Q34
What is the first thing to check if conversions drop overnight?
- Answer: tracking (tag removed, consent banner change, thank-you page
  changed, container change log), before traffic mix or page changes.
- File: kpi-traffic-conversion.md

### Q35
What is the Gmail spam-rate guidance for bulk senders?
- Answer: target under 0.10 percent in Postmaster Tools and treat 0.30
  percent as the ceiling never to reach.
- File: kpi-cost-revenue-retention.md

### Q36
Which figure do you use to set break-even ROAS: gross margin or
contribution, and why?
- Answer: contribution, never gross margin; contribution removes
  payment fees, delivery, packaging and the expected cost of refused
  orders (Rimal: 53.59 against a 58 percent gross margin of 80.04).
- File: unit-economics.md

### Q37
Sahaab Skin Clinic: 72 percent of booked consultations attend, 48
percent of attendees buy, margin 60 percent, patient value AED 4,200,
goal AED 260 per booking. What is the cost per new patient and the
contribution per booked consultation?
- Answer: booked to patient 34.6 percent; cost per patient AED 752;
  contribution per booking 0.3456 x 2,520 = AED 871 (3.4 times the AED
  260 cost).
- File: unit-economics.md

### Q38
A calculator says 2,545 per variation for 10.2 percent to 13.2 percent;
what is the house figure and why might a calculator differ?
- Answer: 1,798 per variation (two-sided 5 percent, 80 percent power,
  unpooled variances); differences come from one-sided testing, 90
  percent power (about 2,407), pooled variance, continuity correction or
  a relative-lift reading; rerun at house settings and quote 1,798.
- File: test-statistics.md

### Q39
Which medium value groups as Paid Social in the analytics default
channel group, and which medium does not group as Organic Social?
- Answer: `paid-social` groups (a paid-pattern medium with a social
  source); `organic-social` is not on the Organic Social medium list
  (use `social`).
- File: utm-convention.md

### Q40
Spend differs from the invoice by 3 percent. What does the pack say?
- Answer: tolerance is 2 percent; wider gaps are expected from tax,
  currency, credits and billing timing; collect missing invoices and
  credit notes; above 5 percent tell the account manager.
- File: data-quality-checklist.md

### Q41
What are `utm_campaign` and `utm_content` for email 2 of the Rimal
welcome flow?
- Answer: `utm_campaign` = `rim_flow_welcome`; `utm_content` =
  `e2-cta` (position, hyphen, link name).
- File: naming-conventions.md
