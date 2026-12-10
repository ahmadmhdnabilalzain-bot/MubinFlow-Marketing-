# Playbook: programmatic and display

Verified: 2026-12-10

## Trigger

A plan or client asks for display, video reach outside YouTube, or a
demand-side platform buy.

## Inputs

`paid-media-plan`, `design-deliverable`, audience lists, brand-safety
requirements.

## Steps

1. Decide whether it earns a place. It does when: reach is the goal and
   search and social are saturated for the audience; a retargeting
   pool above 5,000 people exists; or a premium publisher deal is
   needed. It does not when monthly media is under AED 30,000, there is
   no measurement of reach or lift, or conversion tracking is weak
   [judgment].
2. Start where the account already is: Google Display Network (very
   wide reach across sites and apps) or Demand Gen before a separate
   demand-side platform [S89]. A separate platform adds fees,
   supply-path risk and reporting work.
3. Viewability: Google counts a display ad viewable at 50% of pixels
   for 1 second, large ads (242,500 pixels or more) at 30%, and
   video at 50% for 2 seconds [S87][S103]. Buy on viewable
   impressions. The viewable-impression definition and its warning level
   (below about 50% signals a quality problem) are in the
   [measurement pack](../../measurement/SKILL.md); the agency's own
   buying floor is 60% viewable [judgment].
4. Supply path: buy only publishers with `ads.txt` and `sellers.json`
   entries that name the seller; check the file on the publisher's
   domain [S90]. The current `ads.txt` version also declares the
   owner and manager domains, which lets you match the seller [S310].
   `sellers.json` lets a buyer see who sold or resold a bid request
   [S311]. No primary source lists UAE publishers; build a vetted
   list by checking each domain [unverified]. Prefer the shortest
   path: direct to the publisher, then one platform.
5. Direct deals: a private deal through a platform (guaranteed or
   preferred, by deal ID) sits between direct and open-auction buys.
   Treat a guaranteed deal as a booking: units, rate, flight, and a
   delivery check ([pacing](../frameworks/delivery-pacing.md)); a
   preferred deal gives first look at an agreed price with no
   guarantee [S307]. Bookings sold straight by the publisher use
   [direct publisher buys](direct-publisher-buys.md).
6. Brand safety: the industry body GARM ended in August 2024, so use
   the client's own written exclusion list and platform controls
   [S91].
7. Frequency: cap per campaign; DV360 caps allow at most 30 days
   [S88].
8. Invalid traffic: set a placement review at day 7; exclude the
   worst ([invalid traffic](../frameworks/invalid-traffic.md),
   [fraud ladder](../frameworks/fraud-response-ladder.md)). Platforms
   filter general and sophisticated invalid traffic before and after
   serving and credit the later finds [S306].
9. Connected TV and video: check the player and app support the VAST
   version and the Open Measurement SDK, so viewability and
   invalid-traffic vendors can measure [S312][S313]. Ask whether the
   buy is on the publisher's ad server or a server-side insertion,
   which changes tag testing and counts
   ([trafficking](trafficking-and-tag-qa.md)).
10. Counts: two systems will differ; set the tolerance and the billing
   count before spend ([discrepancies](../frameworks/discrepancies.md)).
11. Measure with a holdout or geo test
   ([incrementality](../frameworks/incrementality.md)); report
   viewable reach, frequency and view-through separately from clicks.

## Decision points

- Retargeting display under AED 150 a day: use Demand Gen or Meta
  retargeting instead.
- Arabic publishers: confirm right-to-left creative renders; ask for
  placement reports.

## Quality gate

Viewability floor, frequency cap, exclusion list and test design are in
the plan before spend.

## Output

`campaign-build` block; line in `paid-media-plan`.

## Failure modes

- Cheap cost per thousand impressions with 30% invalid traffic.
- Claiming view-through conversions as sales.
- Apps and made-for-advertising sites eating the budget.

## Spend guardrail

Test budget of at most 10% of media; no scaling without a lift result.

## Effort

Half a day to plan; weekly placement review.
