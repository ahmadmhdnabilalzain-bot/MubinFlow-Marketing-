# Playbook: the takeover baseline and the return claim

Verified: 2026-12-11. Trigger: a client moves from another agency and
quotes the old agency's return on ad spend (ROAS) as the number to
beat. Inputs: read-only access granted so far, the old reports, the
shop's own revenue and returns. Output: section 11 of the brief with
each number defined, a reconciliation of the claim in arithmetic, an
export list for this week and a hand-off to the analyst. The previous
agency is never blamed in any sentence: a claim is stated, then
tested.

## Step 1: define each number before pulling it

One row per number: value, definition, window, source, date taken,
tracking class (trusted, partial, broken), who re-pulls it. ROAS is
defined here as revenue credited to ads divided by ad spend, same
window, same currency, with the VAT basis written beside it. A number
with no source yet is "Not known:", who is asked, two dates, and what
the work does meanwhile.

## Step 2: reconcile the claim, one ceiling at a time

Use the shop's own totals as the ceiling, because no ad platform can
credit more than the shop sold. Write S for ad spend, R for shop
revenue including VAT, r for the returns rate, k for the share of
revenue no ad could touch (renewals, wholesale, walk-ins) and C for
the claimed ROAS. Method: run the moves in order and stop at none
until the last; a claim that passes one ceiling is judged on the next.
The numbers in the worked example are in the
[takeover example](../examples/takeover-worked.md).

1. What the claim implies: C x S credited to ads. If C x S is more
   than R, it cannot be true as stated. If it is less, go on.
2. VAT: revenue including VAT is not revenue. UAE standard rate is
   5 per cent (the managing-director pack, file uae.md; the Federal
   Tax Authority guides [S56]). Ex VAT: R / 1.05. Report both
   R / S and (R / 1.05) / S, and say which basis each is on.
3. Returns: net of the returns rate, (R / 1.05) x (1 - r), then
   divide by S.
4. Revenue no ad could touch: where the client states a share k
   (label it stated; where it is a count of orders and not revenue,
   say that using it for revenue is our working), take it
   out: (R / 1.05) x (1 - r) x (1 - k), then
   divide by S. If k is not given, ask once; meanwhile skip this move
   and say so.
5. Ceiling: the last figure assumes every remaining sale came from
   ads. Organic, email and direct sales sit inside it, so the real ad
   figure is lower. Record it as a ceiling, never as the baseline.

## Step 3: trace the double count, then test it

- Each platform (Meta, Google, TikTok) reports a purchase it touched
  at 100 per cent credit. Three platforms claiming the same order
  sum to up to three times the order. This is credit overlap, not
  fraud; name it plainly.
- A purchase event that fires twice (for example on a reloaded order
  confirmation page) doubles revenue inside the analytics property.
  Check with a real order: place one order, reload the page, count
  events once in the real-time view, then in the debug view. The test
  on a live order is the check, not the assumption [S29][S28].
- De-duplication rule: one transaction id per order; count an order
  once, then split credit by one stated rule (last non-direct click
  in the analytics property) and say which.
- Log the claimed ROAS as "stated by the previous agency, untested".

## Step 4: export this week, change nothing

Retention clocks run. Standard analytics properties keep event data 2
or 14 months; set it to 14 months now [S6]. Search
Console shows 16 months [S26]. A property older than 14 months with
2-month retention has lost event-level history already: export what
remains this week. Take: analytics reports and explorations as files,
Search Console performance, every ad account's campaign, ad set, ad
and audience history, and screenshots of live structure. Nothing is
restructured until the snapshot is dated.

## Step 5: judge the target against what the data can bear

A target T on a ceiling below T is not reachable on the shop's own
totals: it needs T x S credited to ads. Divide that by the net revenue
the shop kept (after VAT, returns and untouchable revenue) to get the
multiple, and state it (the example shows 6 against 3.76: 1.60 times
the ceiling revenue). Do not accept or reject in the first message:
say it is not reachable on the shop's own totals, show the ceiling,
and propose a reset only after the baseline, as our proposal for the client
to confirm. Changes to campaign structure wait for the dated baseline;
give the date they can start and one sentence why.

## Keep unmatched sources beside the baseline

The baseline comes from the system of record: the shop's orders, the
clinic's booking system, the CRM. Platform counts and the "how did you
hear" column are not added to it and not discarded. Park each one in a
row beside the baseline with its definition, window and the ratio to
the record (platform claims over record; over 1.3 needs two checks
first [judgment]). A row that cannot be matched is labelled "unmatched",
with the question that would match it and who is asked. Next step: the
analyst re-pulls the record on the dated window and tests the
platform windows; the client sees one baseline number and the rows
beside it.

## Step 6: seasonal and windows

Same month last year where history exists. Ramadan is an estimate
until announced; do not set a baseline window that straddles it
without saying so.

## Step 7: the hand-off to the analyst

In order: repair list (purchase event once, transaction id, retention
14 months, consent mode check), the definitions table, the dates the
shop backend and the missing ad accounts are due, and what is "Not
known:" meanwhile.

## The reply to the client (about 100 words)

Plain, kind, no new promise; names the ceiling, the exports this
week, the date changes begin.

## Failure modes

- Adopting the old number because it is the client's reference point.
- Netting VAT but not returns, or the reverse, without saying so.
- Restructuring before the export is dated.

Effort: 3 to 5 hours.

See the [worked example](../examples/takeover-worked.md).
