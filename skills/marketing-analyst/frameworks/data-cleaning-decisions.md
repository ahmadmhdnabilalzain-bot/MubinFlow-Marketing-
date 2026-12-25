# Framework: data cleaning decisions

Verified: 2026-12-10

## When to use

After the [data-quality battery](data-quality-checks.md) finds a fault
you must fix before analysis, and whenever you join tables, fill gaps
or build a model or alert on the result. Not for a clean pull: do not
touch data that passed.

## Order of work

Name the question and the metric first, then take only data the client
may use for that purpose (consent and source recorded), then clean,
then choose the method. No method before question and clean data.

## Missing data: random or patterned?

1. Ask why it is missing. Random (a connector dropped a day) can be
   filled. Patterned (phone numbers missing for walk-in customers,
   revenue missing for refunds, no UTMs on WhatsApp links) is
   information: filling it biases the answer. Done when the cause is
   written next to the field.
2. Fix in this order and stop at the first that works:
   1. Recover the value from another record or the source system, or
      ask the owner.
   2. Carry over a like value: the same weekday last week, or the
      same period last year aligned by event
      ([baselines](baselines-seasonality.md)).
   3. Fill by regression from related fields, with the method noted.
   4. Fill with the average last; it adds no information and shrinks
      spread. Say so in the report.
   5. Delete rows only when the set is large and the gaps random.
      State how many rows went.
3. Mark every filled value in a flag column. Done when a reader can
   filter to real values only.

## Dummy and junk entries

People type fake names, numbers and emails to get past a form
(test@test.com, 0500000000, "asdf"). They inflate lead counts and
distort cost per lead.
- Detect: repeated values, impossible patterns, role mailboxes,
  numbers failing UAE format, many leads from one device in minutes.
- Treat: flag, exclude from lead quality and cost per qualified lead,
  keep the raw row. Report the share; above 5 per cent of form fills
  send the Conversion Specialist a form-friction finding
  [judgment].

## De-duplicating leads and locking the source

The same person arrives from a portal, a referral, an ad form and a
walk-in. Counting each row inflates leads and credits the wrong
source.
1. **Key:** a hash of the normalised phone number (digits only, with
   the country code, +971 for UAE, no leading zero), made in the CRM. Email
   hash is the second key. Never put the phone itself in a report.
2. **Rules:** same key within 90 days is one lead. Keep the earliest
   row as the master; link the later rows to it.
3. **Source lock:** `first_touch_source` is written once, at the
   master row, and never overwritten. Later touches go in
   `latest_touch` and a touch log. Done when no edit can change it.
4. **Who owns it:** a referral lead already held by another agent is
   flagged `channel_conflict` for the sales owner, not merged away.
5. **Report two counts:** raw rows and unique leads, with the
   duplicate share by source. Cost per lead uses unique leads.
Field spec: lead ID; phone hash; email hash; created at (GST);
first_touch_source (picklist: portal, ad form, WhatsApp, call, walk-in,
referral); referrer (picklist); offer code; WhatsApp code; call
tracking number; deposit date; enrolment date.
Worked: 1,000 rows, 180 share a phone hash with an earlier row, so 820
unique leads. AED 246,000 of spend: AED 246 a row, AED 300 a lead.

## Units and scale

- One time zone (Gulf Standard Time, UTC+4, no daylight saving) and
  one currency (AED) in the table; convert once, record the rate.
- Put different units on one scale before combining or clustering:
  rescale to 0 to 1 or to z-scores; log the method.
- Do the scaling before any dimension-reduction or clustering step.

## Three kinds of outlier

Check each type before it enters a model, a mean or an alert.
1. **Point outlier:** one value far from the rest (an order of AED
   90,000 in a shop averaging 280). Check the order; keep if real,
   report with and without it.
2. **Context outlier:** normal in size, odd for its time (a sales
   spike at 4 am, 600 sessions on a quiet Friday morning). Compare with
   the same weekday and hour; check bots and tag faults.
3. **Collective outlier:** a burst of many ordinary rows (3,000 form
   fills in ten minutes, a bulk import). Check the source: a bulk
   copy, a test run, spam.
   Google excludes known bots automatically and the exclusion cannot
   be switched off or measured [S221], so unknown bots stay your job.

## Joining text to numbers

Join comments, reviews or call notes to the numeric row (booking,
order value) before analysis; read themes by outcome, not alone.
Names removed, per
[personal data in reports](personal-data-reports.md).

## Worked mini-example

Daleel lead table, week of 8 June: 14 of 212 form fills carry
"0500000000" or no phone. Missing phone is patterned (the form's phone
field is optional on mobile), so no fill. Flag the 14 as junk or
unreachable. Three more fills arrived in one minute from one device:
collective outlier, spam. With 17 of 212 out, cost per lead on AED
13,144 of spend moves from AED 62 to AED 67 (195 leads). Both counts
are reported.

## Failure modes

- Filling patterned gaps with averages and calling it clean.
- Cleaning the table and losing the raw rows; keep both.
- Deleting outliers that are the finding (a real viral day).

## Outliers: method, run 2026-12-14 [S14132]
NIST's handbook says an outlier may be bad data, to be corrected or
removed once shown to be an error, or random variation or something
real; in doubt one does not simply delete it, and robust techniques are
the alternative. It also warns of masking: an outlier hides itself when
the test allows too few of them or when the spread is inflated by the
outlier itself [S14132].

Run today on ten invented order values (AED 110, 95, 120, 130, 105, 98,
3,000, 115, 125, 102): mean 400, standard deviation 914, so the
AED 3,000 order has a z-score of only 2.85, which many rules would
pass. With the median (112.5) and the median absolute deviation (11.5)
the modified z-score is about 169, which no rule would pass. The
common 3.5 cut-off for the modified z-score is quoted from memory of the
literature and was not on the page read `[unverified]`.

## Decision rules
1. **Label first, then decide**: error, real extreme or unknown; write
   the label in the cleaning log.
2. **Error**: correct from the source or remove with the row id logged.
3. **Real extreme**: keep in totals; show the median and a trimmed view
   beside the mean, and say which is used for which question.
4. **Unknown**: keep, flag, and ask the owner of the source in the same
   note.
5. **Use robust measures** (median, MAD, trimmed mean) to find outliers;
   do not use the mean and standard deviation that the outlier distorts.
6. **Never clean silently**: each rule, count and date goes in the log,
   and raw stays untouched.

## Traps
- Deleting the corporate order that is real revenue.
- Detecting with z-scores on a small sample, where one value inflates
  the spread.
- Cleaning the same file twice with different rules.
- Imputing a missing value with the mean and shrinking the variance.
- Treating a duplicate lead as an outlier.

## Choosing
- Modified z (median and MAD): fits skewed order values and small
  samples; a plain z-score fits a large, symmetric series.
- IQR fences: fit a quick scan of a distribution; they miss context
  outliers.
- Weekday-baseline control limits: fit time series
  ([anomaly alerts](../playbooks/anomaly-alerts.md)).
- Keep and show both: fits any real extreme that the client must see.
Choose by sample size, skew and whether the value is a business fact.

Sources: [S14132].
