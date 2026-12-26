# Questions L9: social-media-manager detection, activation, analysis

Answer from the pack alone. Sources are dated 2026-12-14. Expert items
are marked (expert); selection items (selection).

### Q1
What are the five stages of a hashtag's life and what does each ask of the
analyst?

Expected: Coin, cluster, break, flood, residue. Read the cluster of spelling
  variants and sister tags, act in cluster or break, pass in flood or
  residue.

File: library/l9/platform-trend-lists.md

### Q2
How is Google Trends data scaled, and why can two regions with the same score
differ in volume?

Expected: Each point is divided by total searches of the place and period,
  then scaled 0 to 100; regions with the same share can have very different
  total searches.

File: library/l9/platform-trend-lists.md

### Q3
How many groups and terms can a Trends comparison hold, and how do you read
Arabic and English together?

Expected: Up to 8 groups and 50 terms a group; join the terms with the +
  key; non-Latin terms return data from regions using them.

File: library/l9/platform-trend-lists.md

### Q4 (expert)
Why must a platform list be recorded with its filter and time, and what does a
rank hide?

Expected: Ranks move with other items and lists change by the hour; a rank
  hides volume, and paid or brand-seeded items sit in lists. Record list,
  filter, date and time.

File: library/l9/platform-trend-lists.md

### Q5
What time zone does a Trends chart use for 30 days or more, and for 7 days or
less?

Expected: UTC for 30 days or longer; the viewer's local time for 7 days or
  less. Say which you used.

File: library/l9/platform-trend-lists.md

### Q6
State the rule for calling a signal rising.

Expected: A ratio of 2.0 or more with a second kind of source agreeing. From
  1.25, with z of 3 or more over a base above the floor and EWMA past its
  limit, an early sign: watched, never sold as rising; else watch or noise.

File: library/l9/trend-statistics.md

### Q7 (expert)
Why does the script require a ratio of 1.25 as well as a z-score?

Expected: A tiny baseline spread makes small changes give a huge z; the
  ratio keeps practical size in view. A 12% rise read 'watch', not an early
  sign.

File: library/l9/trend-statistics.md

### Q8
What is an EWMA and what lambda does the pack start with?

Expected: EWMA now = lambda times today plus (1 - lambda) times the last
  EWMA; lambda 0.3 start, usual range 0.2 to 0.3; limits at 3 spreads times
  root of lambda over (2 - lambda).

File: library/l9/trend-statistics.md

### Q9 (expert)
When is a CUSUM better than a single-point rule, and what is it used for here?

Expected: For shifts of two spreads or less; it dates when a slow drift
  began. A one-day spike is better seen by a single-point rule.

File: library/l9/trend-statistics.md

### Q10 (selection)
A brief asks 'when did interest in a gym trend actually start climbing
slowly?' Which method, and why not the others?

Expected: CUSUM on the daily series; it dates a small drift. Not a z-score
  of one week, which only tests the last week; not an eyeball read, which
  sees spikes and misses drift.

File: library/l9/trend-statistics.md

### Q11
What counts as two independent sources in a triangulation?

Expected: Sources that see different people, such as search and a platform
  list, or creators and ad libraries; two lists fed by the same posts, or a
  news story quoting the list, do not.

File: library/l9/trend-statistics.md

### Q12 (expert)
Why report a sentiment percentage only with its count and language split?

Expected: Arabic dialect and sarcasm defeat tools, a small count misleads,
  and a mixed-language set hides groups; read 50 posts by hand first.

File: library/l9/trend-statistics.md

### Q13
How do you find who is driving a trend, and what is the cohort trap?

Expected: Read the first 30 accounts: age band, language, place, tier,
  links. A difference may be a cohort effect from when a group came of age,
  not age; do not extend beyond the sample.

File: library/l9/trend-statistics.md

### Q14
What can be forecast and what should not be?

Expected: A fixed event's shape and a post-peak decay can be forecast; do
  not extrapolate a rise, and use scenarios for macro-shifts.

File: library/l9/trend-forecasting.md

### Q15 (expert)
Give the half-life method and a skip threshold.

Expected: Take log counts from the peak (5 days or more), fit a line, half-
  life = 0.693 over the slope; under 3 days means skip unless the asset
  exists. Mean lifetime is about 1.44 half-lives.

File: library/l9/trend-forecasting.md

### Q16 (expert)
Why is fitting from a one-off spike day a trap?

Expected: It overstates the fall and makes the half-life look short; also
  compare the same weekdays when a weekly cycle exists.

File: library/l9/trend-forecasting.md

### Q17
Give the three-part tipping-point test.

Expected: Copies from non-followers of the origin; a second field uses it;
  copies keep engagement over the account's median. All three: crossed the
  chasm.

File: library/l9/trend-forecasting.md

### Q18 (selection)
A client wants a year plan around 'quick commerce' growth. Decay fit,
diffusion test or scenarios? Why not the others?

Expected: Scenarios: it is a macro-shift and a year plan. A decay fit suits
  a post-peak feed trend; the diffusion test suits 'has it crossed over' for
  a short trend.

File: library/l9/trend-forecasting.md

### Q19
What are the steps to find a trend's origin and news stage?

Expected: Search oldest first for the first post or story and its date;
  place it as break, echo, analysis or residue; check the calendar; read
  public forums by hand.

File: library/l9/read-news-and-forums.md

### Q20 (selection)
A health client's trend came from one outlet's story. Forum reading, news
cycle, or platform list? Why not the others?

Expected: News cycle plus the regulator's page, label single source; a
  platform list sees creators not editors; forum reading is second, for the
  community view.

File: library/l9/read-news-and-forums.md

### Q21
What must not be done in forum and group reading?

Expected: Do not join private groups to read or copy, do not quote a named
  member, do not scrape against terms.

File: library/l9/read-news-and-forums.md

### Q22
What are the parts of a meme to write down?

Expected: Template, slot, joke logic, origin and first date, carriers, remix
  state.

File: library/l9/meme-anatomy.md

### Q23 (expert)
What is the brand-turn test and when does it say do not post?

Expected: Could a rival post the same without changing a word? If yes, no
  turn; and never for faith, ruler or tragedy.

File: library/l9/meme-anatomy.md

### Q24 (selection)
A bank asks for a viral meme post. Join the template, make an own-format meme,
or a plain post? Why not the others?

Expected: A plain post on the subject; a bank's voice does not suit a meme
  in remix, and a new own-format meme needs a following and an in-joke.

File: library/l9/meme-anatomy.md

### Q25
Which Spark Ads facts bear on a trend boost?

Expected: Organic posts are used as ads, engagement credits the organic
  post, creator posts need an authorisation code, videos up to 10 minutes,
  paid engagement counted within 1 day.

File: library/l9/trend-formats-and-paid.md
