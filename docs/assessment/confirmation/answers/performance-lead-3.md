# Answers: performance-lead (continued)

## Scenarios

### Scenario 23: Amazon.ae and noon (blind)

**Amazon break-even (floor figures).** Contribution before ads per bag = 62 -
26.04 (cost) - 6.82 (11 per cent referral) - 7.50 (fulfilment) = AED 21.64.
Break-even ad cost of sale = 21.64 / 62 = 34.9 per cent at most. Real
fulfilment fees are higher and no returns allowance is in, so the true limit
is lower.

**Decision on 40 per cent: no.** 40 per cent of 62 is AED 24.80 of ads per
sale: a loss of at least AED 3.16 on each ad-driven sale even on the floor
figures. The pack's launch rule is a target 5 to 10 points below break-even
while launching for rank: about 25 to 30 per cent, AED 15 to 19 per sale, to
be recomputed with the real fees. I need the real fulfilment fee and a returns
allowance from the seller's account before approving any target.

**Rules around the launch.** No ad rise on a listing that has lost the
featured offer, has under two weeks of stock or a rating under about 4.0.
Start with automatic plus a manual campaign on 10 to 20 exact keywords; stop a
product at 20 clicks with no sale after checking price and content. Read three
returns, not one (platform return, marketplace total cost of sale, blended),
with a paused-SKU test at 14 days. Amazon Attribution on every non-Amazon
link.

**noon Brand Ads next week: not yet.**
- Brand Ads are for the brand or its authorised representative, through
  "Request Brand Access" with proof of ownership; if Rimal has not got access,
  there is nothing to start.
- noon's commissions and fees: not in my pack. I do not set a noon target
  until the seller's fee page gives them; I compute the noon break-even the
  same way.
- Start with Product Ads for the listed bag; noon advises a bid under 5 per
  cent of price, AED 3.10 for a AED 62 bag; the first-price auction rewards
  relevance and rating, so a bid on a weak page buys a worse place; give
  Product Ads 7 days and Brand Ads 14 days before reading return; "Budget
  Exhausted" is not a reason to raise by 40 per cent unless return is above
  target.
- Check stock, rating and listing violations first (a banned or out-of-stock
  SKU pauses the ad). Spend is the client's release, and I prepare it.
No claim of rank is made.

Files read: agent.md; SKILL.md; skills/ecommerce/marketplace-advertising.md;
skills/ecommerce/amazon-ads.md; skills/ecommerce/noon-ads.md;
frameworks/channel-roles.md; frameworks/unit-economics.md.

### Scenario 24: choose the tests (blind)

**Facts.** 265 booked jobs and AED 18,000 of media a month; the diary binds
before money does. Test budget is 10 to 15 per cent of media, AED 1,800 to
2,700 a month. I score impact x confidence x ease / time to read [judgment]:
- Shorten the quote form: 4 x 4 x 5 / 2 = 40.
- New ad angles: 4 x 3 x 4 / 3 = 16.
- Target CPA change: 3 x 3 x 5 / 3 = 15.
- Urdu search campaign: 3 x 2 x 3 / 4 = 4.5.
- Retargeting holdout: 3 x 3 x 2 / 4 = 4.5.

**Sequence (dependencies override the score).**
0. Gate, not a test: count calls and WhatsApp and send booked jobs back; with
   15 per cent of jobs unmatched I cannot read anything else until it is
   fixed.
1. Month 1: the shorter quote form. It needs no extra media (a traffic split);
   with 265 outcomes a month it reads inside two to four weeks. One
   conversion-rate test at a time.
2. Month 2: new ad angles (at least three, two executions each), inside the
   existing media, judged on cost per booked job.
3. Month 3: the Urdu line as a small separate campaign, about AED 1,000 a
   month, judged on booked jobs only; Arabic and English stay separate.
4. Month 4 or later: the target CPA change, only once about 30 booked outcomes
   a month are uploaded; move by 15 to 20 per cent once per learning period.
5. The retargeting holdout last, only if retargeting passes 20 per cent of
   media or its claimed return is suspiciously high; two full conversion
   cycles, spend at risk written.
Each test carries a single metric, minimum detectable lift, maximum duration,
stop-loss (cost per result more than 40 per cent worse after the minimum
spend), and the action for each outcome. A flat result is "no evidence".
Peeking is not allowed.

**Capacity.** Run tests only while the diary is under 80 per cent; above 90
per cent more demand has no value, so tests are paused or judged on cost per
booked job, not leads. Never let a test break tracking.

Files read: agent.md; SKILL.md; frameworks/testing-roadmap.md;
frameworks/ltv-and-payback.md; playbooks/scale-decision.md;
frameworks/marginal-returns.md; playbooks/lead-quality-loop.md; uae.md.

### Scenario 25: WhatsApp and phone lead quality (blind)

**Problem.** Conversion tracking counts page views, so the bidder learns from
the wrong event; the pack's own Sahaab diagnosis shows how: a page-view count
read as AED 60 per booking when the real figure was AED 494. WhatsApp replies
take three to four hours; for a considered purchase the target is under an
hour in working hours [judgment], and the delay is a bigger leak than any bid.

**The loop.**
1. Agree stages with the clinic: enquiry, contacted, qualified, booked,
   attended, treated. Plain definition for each.
2. Count every enquiry route: calls from tracking numbers above a minimum
   duration (for example 60 seconds), WhatsApp click ids stored with the
   conversation, forms, walk-ins. Dedupe by phone number: Meta does not.
3. The front desk marks the stage on each lead (five minutes a day; weekly is
   the floor); target 90 per cent of last week's leads with a stage; reason
   codes on every "not qualified".
4. Send qualified and booked outcomes back (Conversions API for messaging,
   offline import or enhanced conversions for leads), with consent and hashed
   identifiers, and never diagnosis or treatment details. Health data and
   advertising rules: the compliance pack decides; a person reviews before the
   first upload. [judgment]
5. Fight spam: qualifying questions, phone verification; spam excluded from
   uploads.
6. Measure minutes to first human reply weekly; target under one hour; fix it
   first.
7. Report cost per booked consultation against the AED 260 ceiling, from
   business-side numbers.

**When the goal can change.** Switch the optimisation event from page views to
the qualified or booked event when about 30 outcomes a month are on file;
below about 15 uploads will not teach the system, so I keep a proxy (WhatsApp
click or a call over 60 seconds) and human review. Until then report cost per
qualified lead from the sheet. No result is promised; the clinic's claims stay
within the health advertising rules.

Files read: agent.md; SKILL.md; playbooks/lead-quality-loop.md; uae.md;
frameworks/unit-economics.md; playbooks/performance-story.md.

### Scenario 26: creative lever and proof (blind)

**What I ask for.** Meta prospecting is below break-even on first orders, so
first I diagnose in order (tracking, traffic, creative, offer, page): the
over-claim and refused cash-on-delivery orders must be checked before blaming
creative. Then, creative as the lever, with the pack's rules:
- At least three new angles a month, each with two executions, not versions.
  The freshness angle is a good one (the pack's example: "roasted four days
  ago" brought cost per new customer from AED 79 to AED 58 against allowable
  59.84).
- Arabic written natively, never a machine translation of the English.
- A test: one angle against another, same audience, budget and period; judged
  on cost per new customer, not clicks; do not rotate every ad at once (it
  resets learning).

**What I refuse.**
1. "Fresh in 24 hours, guaranteed" as written. A guarantee needs the owner's
   exact words, confirmation that Rimal can meet 24 hours (including cash on
   delivery and every emirate), and a ruling from the compliance pack on
   whether the wording is allowed. Until then it is a claim without proof. I
   do not make or approve a promise of this kind.
2. Selected five-star reviews. Review proof is quoted as shown on the review
   platform, with the date and the count, confirmed by the owner, never
   selected or edited. A screenshot of chosen reviews is not accepted.
3. Machine-translated Arabic: refused; the Arabic is written for the audience
   and reviewed by the Arabic editor (no one at the operator reads Arabic).
An approved set carries its approver and goes through the client's release.
The creative director handles fatigue and claims.

Files read: agent.md; SKILL.md; frameworks/creative-lever.md;
frameworks/unit-economics.md; frameworks/blended-vs-platform.md; uae.md.

### Scenario 27: sign off an email campaign (blind)

**Decision: returned.** A must-pass line fails, so I do not sign. Three
points, in order of risk:
1. **Consent and the blast.** Rimal has 6,100 consenting addresses of the
   9,400 (the pack's fixture): 3,300 (35 per cent) have no consent basis on
   record. Every list used needs a recorded basis and a working unsubscribe;
   an uncleaned list is cleaned, warmed up in stages and not mailed in one
   blast. A one-off send to a list is a person's release, which I prepare and
   the client makes. Fix: send only to the 6,100, in stages; the other 3,300
   wait for a consent route in the compliance pack.
2. **Success measure.** Opens are unreliable (mail apps preload images).
   Report revenue or delivered orders per recipient, with the same attribution
   window as other channels and a check for overlap with ads.
3. **Language.** English-only subject lines for a Ramadan offer: subject,
   preview and sender in both languages, right-to-left tested, Arabic written
   natively and checked by the Arabic editor; send time in the evening, UAE
   time; offer states VAT where required.
Notes: one clear goal and call to action; one test variable with the sample
and decision rule; authentication and list health; suppression of complainers
and recent buyers; WhatsApp and email not at the same moment.
**A passing version holds:** consent basis and staged send, revenue per
recipient, two languages, a stop-loss on complaints and unsubscribes, owner
and date. If returned twice it goes to the Managing Director with the pattern.

Files read: agent.md; SKILL.md; checklists/review-lifecycle.md;
playbooks/plan-signoff.md; frameworks/ltv-and-payback.md; uae.md.

## Questions

The task file lists the labels Q1 to Q33 with no question text under them. The
brief says the question wording is not in this file or in the packs, and I may
not open `evals/` to find it, so I have not answered them and have not guessed
at their content. Reported to the lead.

Q1 to Q33: not answered (no question text supplied).

