# Worked case: Farha Bakery, a sample of hidden comments

> Part of the ads management service (LEDGER 4uo), not content creation.

Invented client, a bakery chain in Ras Al Khaimah. The client hides
comments with a filter and asks: "How many criticism comments did the
filter hide yesterday? I read 40 and only 6 were complaints."
Method: [measuring answers](../frameworks/measuring-answers.md),
"Reading a sample against the population".

## Reading a sample against the population

Hidden yesterday: 600 comments. Sample read: 40. Complaints in the
sample: 6. One of the six said a child was ill after a cake.

1. The share is the share: 6 in 40 is 15 per cent. Not "perhaps lower
   if the agency counted differently".
2. Apply it: `node scripts/rates.mjs sample --hit 6 --of 40 --volume
   600` gives share 0.15, estimate 90, range about 42 to 174 complaints
   among the 600 hidden. Written: "about 90 hidden comments were
   complaints, between 42 and 174 at 95 per cent".
3. The safety line: the child comment is level 3 whatever the share.
   One in 40 is still level 3; it goes up now, with the screenshot.
4. What the sample could not see: the 560 unread hidden comments; the
   Arabic-only comments if the sample drew from English; days other
   than yesterday.

## Finished output

- "15 per cent of the 40 read were complaints; about 90 of 600 hidden
  comments, range 42 to 174."
- Level 3 hand-up for the child-health comment, logged.
- One line: "This sample did not read 560 hidden comments or other days."
