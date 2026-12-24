# Worked example: marketplace listing for Rimal Roastery beans

Verified: 2026-12-14. Fictional client. Method:
[marketplace copy](marketplace-copy.md).

## Facts sheet

Whole bean, medium roast, 250 g, roasted in Dubai, packed in a
resealable bag with a roast date; contents: one bag; no health claims.

## Title and check

`Rimal Roastery Whole Bean Coffee, Medium Roast, 250 g`

Run: `node scripts/title-check.mjs "<title>" "Rimal Roastery"` gave
`53 characters: OK`. A stuffed draft, "Rimal Roastery Whole Bean
Coffee, Medium Roast, Roasted in Dubai, 250 g, Best Seller!" gave
`85 characters: FIX` with three findings: length over 75, the banned
character "!", and a promotion phrase. The place and the claim move to
the bullets.

Rules read on Amazon Seller Central, 14 December 2026 [S17521]: at most
75 characters with spaces; no promotional phrase; none of ! $ ? _ { } ^;
no all capitals. The page's applies-to line said United States, so the
checker's 75 is Amazon's global rule, not a UAE-specific read. noon's
title rules need a seller account; take them from the client's account.

## Bullets

1. Whole beans, medium roast: roasted in Dubai and packed with the roast
   date on the bag.
2. 250 g bag: about 13 cups at 18 g a cup.
3. Resealable bag: reseal after each use to keep the beans from drying.
4. Arrives within 5 days of roasting; the date is printed so you can
   check.
5. In the box: one 250 g bag.

## Arabic (own text)

العنوان: "محمصة رمال، حبوب قهوة كاملة، تحميص متوسط، 250 غ" (Gloss:
Rimal Roastery, whole coffee beans, medium roast, 250 g.) The Arabic
bullets repeat the same facts in the words buyers search with.

## Competitor read

Two competing listings answer "how many cups"; ours now does (bullet
2). Neither shows a roast date; ours does, with the date printed on the
bag as proof (rung 2).

## Claims log

| Claim | Proof | Rung |
|---|---|---|
| Roast date on bag | Packaging proof from Omar | 2 |
| About 13 cups | 250 / 18 = 13.9; stated as about 13 | arithmetic |
| Within 5 days | Fixture ops figure | 2 |

Check arithmetic: 250 / 18 = 13.9, rounded down to 13 so the buyer is
not over-promised.
