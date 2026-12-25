# Loyalty, membership and referral design

Advice only: not a service we sell.

Use before a client launches or rebuilds a points card, tier club,
paid membership or referral scheme. Not for a retention email flow
(read [lifecycle strategy](../../frameworks/lifecycle-strategy.md)).

Decision rule: a scheme must pay for itself from behaviour it
changes, not from sales that would have happened; compute the cost of
reward and the liability before the launch, never after.

## The method

1. **Job.** Rule: one job per scheme: more visits, bigger basket,
   win-back, data capture, or lock-in. Start: pick from the client's
   funnel gap
   ([funnel diagnosis](../../frameworks/funnel-conversion-diagnosis.md)).
   Trap: a scheme to "reward loyalty" with no job; it pays buyers who
   would have bought anyway. Most buyers of most brands are light
   buyers, so a heavy-user club reaches few of them [judgment].
2. **Economics.** Rule: cost of reward = earn rate x value per point
   x share redeemed. At 1 point per AED 1, AED 0.01 a point and 70
   percent redeemed, the cost is 0.7 percent of spend. Add running
   cost (platform, staff, mailing) and compare it with the margin on
   incremental sales only. Own run on 2026-12-14:
   `node scripts/loyalty-liability.mjs cost 1 0.01 0.7` printed
   0.70 percent of spend.
3. **Points liability.** Rule: unredeemed points are an obligation.
   Outstanding points x value per point x expected redemption share
   is the liability; `liability 2000000 0.01 0.7` printed 14000 (AED).
   Accounting treats the award as a separate part of the sale and
   defers part of the price until redeemed [S9202][S9203]; the
   client's adviser sets the method. Start: ask finance for the
   expected redemption share from the first six months of data.
4. **Earn and burn.** Rule: set the earn rate so the first reward is
   reachable in three to five purchases; a reward that takes a year
   is not seen as a reward. Depart: a high-ticket client (property,
   cars) uses milestones, not points.
5. **Tiers.** Rule: add tiers only above about 5,000 active members;
   below that, one level plus a surprise is simpler. Each tier needs
   a benefit that costs little and feels large (priority, early
   access) [judgment].
6. **Paid membership.** Rule: the fee must be covered by the benefit
   the median member uses; check with the cost of the typical year.
7. **Referral.** Rule: reward both sides, cap the reward per person,
   and pay after the first purchase clears, not at sign-up. Trap: a
   reward large enough to attract fake accounts.
8. **Expiry and terms.** Rule: write expiry, transfer and change
   terms in Arabic and English before launch; unfair terms and fake
   prizes are consumer-law matters [S9201]. The consumer law also
   lists the consumer's right that his data is not used for promotion
   and marketing; take consent for each use [S9201]. The adviser
   confirms.
9. **UAE schemes.** Rule: before design, list the three to five
   schemes the client's buyers already hold (bank, telecom, airline,
   mall, grocer) and what they pay in; a new scheme competes for
   wallet space with them. Read the terms of each on the day; no
   figures are held here.

## Measures

Active members (bought in 90 days), share of sales from members,
incremental sales against a holdout, redemption share, liability,
cost of reward. Hold out a random 10 percent from the offer for one
cycle to read the increment
([geo test power](../../frameworks/geo-test-power.md)).

## Choosing

- Points card: fits repeat purchase every week or month; does not fit
  a once-a-year buy.
- Tier club: fits a large active base; does not fit under 5,000.
- Paid membership: fits high-frequency delivery or dining; does not
  fit a low-frequency service.
- Referral: fits a trusted service sold by word of mouth; does not
  fit a commodity.
- Discount code only: fits a first-purchase push; does not build a
  habit.
Why not the others: reward without a job is a margin giveaway. Not
run here: points platforms are paid tools (needs the owner).
