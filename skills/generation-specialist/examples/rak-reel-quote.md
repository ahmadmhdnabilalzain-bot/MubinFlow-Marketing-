# Example: pricing a resort reel (fictional)

Verified: 2026-12-13

Client: Wadi Shams Retreat, an invented resort in Ras Al Khaimah.
A 14-shot reel, all generated, no real person in frame. Figures are
invented.

## Method, step by step

1. Reserve. Cost sheet unit: AED 8.40 a shot at one attempt. Two
   attempts: 14 x 2 x 8.40 = AED 235.20. This is the worst case the
   plan may spend. It is not the quote.
2. Cost. One line per kept shot: 8.40 / 0.9 = AED 9.33. 14 kept
   shots: AED 130.62 of cost, shown with the margin against the
   owner's price. No line for a spare attempt.
3. Observed rate. The audit shows 0.6 accepted per shot on this look.
   Cost per accepted shot: 8.40 / 0.6 = 14.00. The rule allows 9.33.
   Gap: 4.67 a shot, 65.33 across 14, the agency's. The quote does
   not move. The job is ready (0.6 is above 0.5), with the weak shots
   redesigned first.
4. No shoot and no stock plate, so no pass-through line.
5. Run: `node skills/generation-specialist/scripts/price-line.mjs 8.4
   14 0.6` gives line 46.67, total 653.38, gap 65.33.

## The finished output

Quote: Wadi Shams reel, 14 kept shots at AED 46.67 = AED 653.38. One
free revision, on the agency, no revision line.

Note to the Creative Director, for the managing director: observed cost
per accepted shot is AED 14.00 against the rule's AED 9.33; the gap of
AED 65.33 is ours. The shots to redesign are 3, 7 and 11 (water and hands).
