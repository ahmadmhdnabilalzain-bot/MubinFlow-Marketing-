# Benchmarks, micro and macro conversions, lead quality

Verified: 2026-12-06.

Use when someone quotes "the average conversion rate", when you set a
target, or when volume and quality pull apart.

## What published benchmarks are

- Unbounce: median landing page conversion 6.6% across industries,
  from about 41,000 pages and 57 million conversions, Q4 2024 data
  and all Unbounce customers; the page itself notes that
  "conversion" differs by page and industry [S58]. Tier X.
- LocaliQ: a Google Ads conversion-rate study by industry (leads
  divided by clicks), priced in USD, sample "thousands" of campaigns
  with no UAE split; its figures are not carried here [S59]. Tier X.
- Littledata, 458 Shopify stores, 90 days to late November 2026:
  median 1.4%, mean 2.0%, top 10% above 4.1%; mobile median 1.7%,
  desktop 1.3%; stores had at least 1,000 sessions and 90 purchases
  [S60]. Tier X, limited to its own customers.
- The sources disagree with each other because each counts different
  things (leads per click, orders per session, visits per page).

## How to use a benchmark without fooling yourself

1. Check the definition: numerator, denominator, source of traffic.
   Match it to yours or discard it.
2. Check the sample: who is in it, how many, which region, what
   dates. No UAE-specific benchmark was found in the sources above;
   say so.
3. Use the median, not the mean; use a range, not a point.
4. Treat it as a smell test, never a target. A clinic with 4% on
   brand search traffic is not "below benchmark" because cold social
   traffic converts at 1% [judgment].
5. Compare the client with its own history, by source and device. The
   only benchmark that counts is last quarter's, same traffic mix.
6. When asked "is 2% good", answer with the client's own trend, the
   unit economics (what a 2% rate costs per customer), and what the
   benchmark's own caveats say.

## Micro and macro conversions

- Macro: the outcome the business is paid for (booked job, paid
  order, qualified lead).
- Micro: steps towards it (WhatsApp click, form start, add to
  basket, call tap).
- Rules: optimise to the macro when the page can reach a test sample
  on it. When it cannot, use the nearest micro that has been shown
  to predict the macro in this client's data: compare its rate among
  eventual customers and non-customers. A micro conversion with no
  link to revenue is a vanity metric [judgment].
- Always report both: "WhatsApp clicks +18%, booked consultations
  flat" means the extra clicks were low intent.

## Lead volume against lead quality

1. Define qualified: Tharwa = a company with at least AED 3 million
   turnover that has booked a discovery call; Sahaab = a booked
   consultation attended; Daleel = a job booked.
2. Track the lead from first touch to qualified and to revenue; if the
   CRM does not exist, a shared sheet with source, date and outcome
   is enough.
3. Evaluate any change by cost per qualified lead and qualified
   rate, not form completions.
4. Add qualifying questions when sales time is wasted: a question
   that cuts volume by 15% and removes 50% of unqualified leads is a
   gain [judgment]. Use the arithmetic: qualified leads per 100
   visitors before and after.
5. Beware of speed to lead: if replies take hours, lead quality
   looks poor for reasons the page did not cause.

## Metrics that mature late

Some outcomes settle days after the visit: a loan or card is approved
7 to 14 days after the application; a clinic lead shows up a week
later; a job is paid after completion. A completion event is then
only a step.

1. Decision metric: approved (or qualified) per visitor, not
   submitted per visitor. Looser forms bring in more weak applicants:
   that is the credit team's hypothesis; the cohort data tests it.
2. Maturity: a cohort is read when at least 90% of its eventual
   decisions are in [judgment]; take the lag from the last 8 weeks
   (for 14 days of traffic and a 14-day lag, read about day 28).
3. Interim reads during the lag are for validity (ratio, events) and
   harm only; a lift on submissions is not a result.
4. Guardrails: approval rate (approved over submitted), repayment or
   early default where the client shares it, complaints, time to
   decision.
5. Proxy: a submission metric may stand in for the real one only if
   the client's own history shows it predicts approval; compare the
   rate among approved and rejected people. Record the link as
   judgement.
6. Size on the mature metric. At 7.3% completed per visitor and 10%
   relative change, about 20,800 visitors per arm; an approved rate
   per visitor is lower, so the sample is larger: compute it from the
   approved rate.

## Claims and press for financial products

A lender, card or investment product falls under the regulator's
advertising rules for its licence, and ad platforms ask for
compliance with the law of each targeted country [S121].

- Any figure about the product (rate, approval speed, "x% faster",
  "approved in minutes", savings) goes to the client's named signer
  through the account manager. No claim of compliance is made by
  this pack.
- A test result is not a claim. No figure to the press, the board or
  an ad from an interim or void result; a result is quoted only after
  its read-out is signed off, with its interval and the date.
- Never promise an uplift, an approval chance or a return to a
  visitor or to the client.
- The press line is the client's: the agent drafts nothing for the
  press unless the signer asks for it.

## Choosing

- Client asks "is our rate good?": show the benchmark as a range with
  its tier and sample, never a target; compare with the client's own
  last 8 weeks first [judgment].
- Need a UAE benchmark: none is public from a neutral body; say so and
  build a baseline from the client's own data. The vendors' pages read
  today carry no UAE split: LocaliQ's search benchmarks page shows no
  UAE row [S18106]; Unbounce refused the read (403), so its figure keeps
  its earlier reading of 2026-12-06 [unverified] [S58].
- Lead quality: sales' accepted rate beats cost per lead; use the
  mature metric (the lag rule is above).
- Press or board asks for an industry figure: quote the source, tier,
  year and sample, or decline.

## Failure modes

- Celebrating cheaper cost per lead while sales say leads are worse.
- Using a benchmark as a client promise.
- Optimising a micro conversion that cannibalises the macro (a
  popular "download price list" that replaces enquiry).

## Check first when results are bad

Is the conversion definition the same as last period? Did the traffic
mix change (more Display or social, less search)?
