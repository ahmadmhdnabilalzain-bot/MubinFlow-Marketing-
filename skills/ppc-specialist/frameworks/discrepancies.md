# Discrepancies between two counters

Verified: 2026-12-10

Use when a publisher's report, an ad server, a platform and the
client's analytics give different counts for the same campaign. Two
counters never agree exactly. The job is to find the direction, the
size and the origin, then decide whether it is inside the agreed
tolerance. Data-quality tolerances for analytics are in the
[measurement pack](../../measurement/SKILL.md).

## Step 1: make the comparison fair

Do these before anything else; most "discrepancies" end here.

1. Same date range, same time zone (set both to Gulf Standard Time),
   same line items or placements [S300][S301]. For an imported file,
   the data owner's statement of its time zone beats the column name
   ([file time zone](google-lead-signals.md)).
2. Compare generated reports, not the live screen: the last 48 to 72
   hours of a platform screen are preliminary and may lack full
   invalid-traffic filtering [S301].
3. Same metric: served, rendered, viewable, billed. Same filters.
4. Exclude unfilled impressions where the server counts them [S300].
5. Enough volume: under about 1,000 impressions, a few units swing the
   percentage; one source will not investigate under 1,000 [S302].
   A line delivering 100 a day shows a 30% gap from 30 impressions
   [S300].
6. Done when both reports are on one basis and the gap is recomputed.

## Step 2: direction, size, origin

- Direction: which counter is higher? The publisher's server counting
  more than the agency's third-party server is the usual pattern, because
  the first counts at request and the second at render.
- Size: (larger - smaller) / larger. State the denominator.
- Origin: pick the causes below by the pattern.

## Causes to test, in this order

1. **Counting point.** One server counts when it wins the auction and
   calls the ad; the other when the creative begins to render [S301].
   Begin-to-render is the common standard: the ad must load and start
   to render [S314]. One ad server moves display banners from count on
   download to begin to render on 17 February 2027, so the gap to a
   count-on-download publisher will move [S304].
2. **Cache-buster missing or wrong.** Without a random value in the
   tag, a browser may reuse a stored ad and no request is logged
   [S305]. It also shows as duplicate-tag or wrapped-tag trouble
   [S302].
3. **Tag set up wrongly.** A click tracker used as an impression
   tracker, or the reverse; clicks recorded with few impressions is the
   signature [S303][S302].
4. **Latency.** The user leaves between the first request and the
   creative loading [S300].
5. **Filtering.** Each system filters bots and invalid traffic with
   different methods and timing [S301][S306].
6. **Third-party day or time targeting or frequency cap** that stops a
   fill after the first server counted [S300].
7. **Chained servers (passbacks).** Each extra third-party server can add
   its own variance [S300].
8. **Location mapping.** Systems map IP addresses to geography
   differently; check UAE emirate and city splits [S300][S301].
9. **Ad blockers and brief outages** [S300].
10. **Creative reassigned or edited** during the period [S300].
11. **Time-zone cut-off.** A UTC cut-off against Gulf Standard Time
    moves four hours of delivery across the day boundary.

## Tolerance

- One major ad platform treats up to 20% between its server and a
  third-party count as normal; and a gap under 2% where its own
  tag type coordinates counting [S300][S302].
- A common agency rule is a 10% tolerance on billed units
  [judgment]. Write the tolerance and the tie-break on the IO
  ([order terms](insertion-order.md)): for example, bill on the
  agency's third-party ad server count if the gap is over 10%.
- Above tolerance: escalate while the campaign is live. Platform
  support will not investigate discrepancies after the campaign with
  little data [S300][S302].

## Evidence pack to send

1. Reports from both counters by date and placement.
2. Live page URL where the creative serves, or a test page.
3. For apps, a recorded proxy session of the call and click.
4. The final tag, including any publisher edits [S302].
5. Done when the publisher can reproduce the check unaided.

## Failure modes

- A reconcile report that mixes breaches with observations: split
  findings from a capped watch list
  ([rule design](api-automation.md)).
- Disputing a 6% gap on 5,000 units: the cost of argument is more than
  the value. Pay the billed count within tolerance and move on.
- Choosing the lower count when the contract names the publisher's.
  Read the IO first.
- Calling fraud when the cause is a missing cache-buster.
