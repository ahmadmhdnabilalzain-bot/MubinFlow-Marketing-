# UAE email, WhatsApp and SMS benchmarks: what to say instead

Verified: 2026-12-14

Read when a client or a proposal asks "what open rate, click rate or
reply rate is normal in the UAE?" The craft map lists a UAE benchmark
table as thin. This file says plainly why none is given and what to
hand over instead. The general rule is in
[measurement benchmarks](../../../measurement/benchmarks.md).

## When to use, and when not

Use when a number from outside is requested, or a vendor deck quotes
one. Do not use as an excuse to skip measurement: a baseline is
built in four weeks ([lifecycle report](../../playbooks/lifecycle-report.md)).

## 1. Why this pack gives no table

- No page read for this pack publishes a UAE email, WhatsApp or SMS
  rate with its definition, sample and date together. A figure
  without all three cannot be cited.
- Vendor reports average their own customers; the UAE share is not
  split out in what was read [unverified].
- Definitions drift: open rate was broken by mail-privacy fetches
  ([metrics after MPP](../../frameworks/metrics-after-mpp.md)); a
  WhatsApp "read" and an email "open" are not the same event.
- The UAE audience splits by language, sector and size; an average of
  a mixed list tells a bakery nothing.

State this to the client in one line, then offer the baseline.

## 2. The baseline you hand over instead

Build per client, per channel, per flow, in this order:

1. **Define each metric** in one line (numerator, denominator, window,
   bots excluded). Delivered, not sent, is the denominator.
2. **Use signals that survive**: clicks per delivered, orders or leads
   per delivered, replies and read receipts on WhatsApp, unsubscribe and
   complaint rates ([metrics after MPP](../../frameworks/metrics-after-mpp.md)).
3. **Collect four to eight sends or four weeks**, whichever is longer;
   write the range and the spread, not the average alone.
4. **Split by language** (`preferred_language`,
   [language preference](language-preference.md)) and by consent
   source: the split is the UAE-specific content.
5. **Date it and set a review**: replace the baseline at 90 days or
   after any list, template or sender change.
6. **Sanity bands** [judgment]: a click rate a tenth of the client's own
   baseline means a fault (link, render, spam folder); a 5 per cent gap
   means nothing on a small list
   ([small-list testing](../../frameworks/testing-small-lists.md)).

## 3. When a number from outside is unavoidable

- Cite the page, the definition, the sample, the date and the
  country (UAE or not). If any is missing, do not quote it.
- Never quote a figure for another country as the UAE's. Never use an
  outside figure as a target.
- Platform limits are facts and may be quoted with their source:
  bulk-sender spam-rate lines ([thresholds](../g6/bulk-sender-thresholds.md)),
  WhatsApp message limits, template limits [S10105].
- A client's competitor's numbers are not obtainable and are not
  invented.

## 4. The sheet

| Metric | Definition | Channel | Language | Window | Range | Date |
|--------|-----------|---------|----------|--------|-------|------|

One row per metric per channel per language; empty means not yet
measured. The sheet replaces the benchmark table in every proposal.

## Choosing

- **Own baseline** fits every client with at least four sends and a
  delivered count. Does not fit a launch with no history: use a stated
  range from the strategist's plan [judgment], with the date it is
  replaced.
- **Platform account averages** (the vendor's dashboard comparing you
  to its customers) fit a sense check only. Not for targets: the
  population is the vendor's.
- **Peer comparison inside the agency's own accounts** fits a
  structure question (does this flow type usually convert). It uses no
  client names in a pushed file and never a client's figure for another.
- **A purchased benchmark report** needs the managing-director agent and a UAE
  sample
  stated; skip when it does not state one.

## Quality gate

Pass when: the one-line explanation is in the proposal; each metric has a
definition; the sheet is filled for the first four sends; no outside
figure appears without page, definition, sample, date and country.

## Choosing

- Client asks "what is a good open rate?": give the definition problem
  and the baseline plan, not a figure.
- Proposal needs a target: set it as a range from the client's own
  first four sends, labelled [judgment]. Not a vendor average.
- Vendor deck quotes a UAE figure: ask for definition, sample and
  date; if any is missing, do not repeat it.
- New client with no history: run four weeks of baseline before
  promising any lift.

## Traps

- Using an open rate after mail-privacy fetches, or a WhatsApp read
  receipt, as if they were the same event.
- Averaging Arabic and English lists together.
- Quoting a benchmark and forgetting it was a global one.
