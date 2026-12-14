# Worked example: the ad promise check (invented client)

Method: [landing pages](../playbooks/landing-page-copy.md), step 3a.
Client: Iron Tide Gym, Sharjah. All figures are invented.

## 1. The ad's promises against the client's terms

Ad: "All included, no surprises. Join from AED 299 a month. Ends 31
December." The price list says: towel AED 10 a visit, locker AED 25 a
month, classes AED 40 each. The joining fee is waived until 31 December.

## 2. The decision

"All included" and "no surprises" sit beside a page that lists priced
extras. Do not repeat a promise the facts do not carry.

- True promise: "AED 299 a month covers the gym floor and showers.
  Towel, locker and classes cost extra; prices below."
- Flag the ad for change in the change log; ask for the old ad to be
  withdrawn from the platform.
- Date the end of the seasonal offer: "Joining fee waived until 31
  December 2026."

## 3. The script, over both language pages

`node scripts/promise-check.mjs page-en.md page-ar.md` prints:

- page-en.md:3: "All included" in: All included, no surprises
- page-ar.md:3: "كل شيء مشمول" in: كل شيء مشمول، بلا مفاجآت

Each is answered: rewritten to the true promise on both pages. The
second run prints nothing.

## First screen, after

H1: "A gym floor and showers, AED 299 a month". Arabic: "صالة رياضية
ودشات بـ 299 درهماً شهرياً". Beside the CTA, the extras in the same
size.
