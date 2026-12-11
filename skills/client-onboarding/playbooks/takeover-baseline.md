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

## Step 2: reconcile the claim in four moves

Use the shop's own totals as the ceiling, because no ad platform can
credit more than the shop sold. Worked on November, ad spend AED
118,000, shop revenue AED 612,000 including VAT, returns 9 per cent,
claimed ROAS 6.1.

1. What the claim implies: 6.1 x 118,000 = AED 719,800 credited to
   ads, more than the whole shop took (AED 612,000). It cannot be
   true as stated.
2. VAT: revenue including VAT is not revenue. UAE standard rate is
   5 per cent (the managing-director pack, file uae.md; the Federal
   Tax Authority guides [S56]). Ex VAT:
   612,000 / 1.05 = AED 582,857. Whole shop over spend, including
   VAT: 612,000 / 118,000 = 5.19; excluding VAT: 582,857 / 118,000 =
   4.94.
3. Returns: net of 9 per cent returns, 582,857 x 0.91 = AED 530,400,
   and 530,400 / 118,000 = 4.49.
4. Ceiling: 4.49 assumes every sale came from ads. Organic, email
   and direct sales sit inside it, so the real ad figure is lower.
   Record 4.49 as a ceiling, never as the baseline.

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
- Log the claimed 6.1 as "stated by the previous agency, untested".

## Step 4: export this week, change nothing

Retention clocks run. Standard analytics properties keep event data 2
or 14 months; set it to 14 months now [S6]. Search
Console shows 16 months [S26]. A property set up 17 months ago with
2-month retention has lost event-level history already: export what
remains this week. Take: analytics reports and explorations as files,
Search Console performance, every ad account's campaign, ad set, ad
and audience history, and screenshots of live structure. Nothing is
restructured until the snapshot is dated.

## Step 5: judge the target against what the data can bear

A target of 7 on a ceiling of 4.49 is not reachable on the shop's own
totals: at AED 118,000 spend it needs AED 826,000 of net revenue
credited to ads, 1.56 times everything the shop kept after VAT and
returns. Do not accept or reject in the first message: say it is not
reachable on the shop's own totals, show the ceiling, and propose a
reset only after the baseline, labelled assumed with a replace-by
date. Changes to campaign structure wait for the dated baseline;
give the date they can start and one sentence why.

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
