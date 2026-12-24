# Worked example: the rule for the next read (invented client)

Method: [testing copy](../frameworks/testing-copy.md), "The rule for the
next read". Client: Bakhoor Lane, a small online fragrance shop in
Sharjah. All figures are invented.

## The plan, written before the test

Two headlines on search ads, same budget, same days.

- Control: "Premium Oud Perfumes". Variant: "Oud Delivered by Tomorrow".
- The one variable: the opening promise (quality or speed).
- Budget AED 4,000. Fixed cost AED 1,200 (the page edit). Cost per
  click AED 1.80. Profit per order AED 90, after goods and delivery.

## Step 1: break-even, two ways

- Per click: 1.80 / 90 = 2.0 per cent of clicks must order.
- Against the fixed budget: (4,000 + 1,200) / 90 = 57.8, so 58 orders.
  The budget buys 4,000 / 1.80 = 2,222 clicks. 58 / 2,222 = 2.61 per
  cent.
- They differ. The second decides, because it carries the AED 1,200.

## Step 2: the interval

The control already orders at 2.0 per cent, so the variant must add
2.61 - 2.0 = 0.61 points to pay for the change. After the test:

| Arm | Clicks | Orders | Rate |
|---|---|---|---|
| Control | 1,400 | 28 | 2.00% |
| Variant | 1,400 | 37 | 2.64% |

`node scripts/test-decision.mjs '{"control":[28,1400],
"variant":[37,1400],"minLift":0.61}'` prints: lift 0.64 points, 95%
interval -0.47 to 1.76, break-even 0.61: inside-noise.

## Step 3: the rule, as written in the plan

Ship the variant only if the lower bound is at or above 0.61 points.
Keep the control if the upper bound is under 0.61. Between the two is
"no evidence either way". The brief's tie-break: keep the control,
unless running longer costs less than the AED 1,200 the page edit saves.

## Step 4: mix effect

Orders by arm: control 28 orders, AED 7,840 (AED 280 each); variant 37
orders, AED 8,880 (AED 240 each). Revenue per click: 5.60 against 6.34.
The speed headline brought more, smaller orders; the gap rests on nine
orders and sits inside the same noise.

## Verdict

Inside the noise, keep control. Running longer: another 1,400 clicks an
arm costs 2 x 1,400 x 1.80 = AED 5,040, more than the AED 1,200 saved,
so it is not taken. Recorded as direction: speed may help; not shown.
