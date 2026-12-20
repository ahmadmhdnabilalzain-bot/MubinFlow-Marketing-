# Example: Ras Al Khaimah launch, a date that cannot hold (invented)

Client: Qasr Al Bahr Seafood, a new restaurant in Ras Al Khaimah. The
brief: kick-off Monday 26 April 2027, campaign window opens Thursday
13 May 2027. The hero film needs 12 working days before its first
preview. The creative lead is on leave Monday 3 and Tuesday 4 May.

## Step 1: back-plan and compare

`node scripts/back-plan.mjs --due 2027-05-13 --days 12 --holidays
2027-05-03,2027-05-04 --brief-start 2027-04-26` gives: preview send
date Thursday 6 May; latest start Friday 16 April. The brief starts
Monday 26 April: ten days after the latest start (six working days).
The brief contradicts itself: its kick-off cannot reach its window.

## Step 2: preview rule

The first preview goes out at least five working days before
the due date, so Thursday 6 May. The client has 48 hours, to Saturday
8 May (silence is approval, as the client is
not regulated); revisions come back in 24. Splitting the
film into two cuts to run in parallel is allowed; the finished film
still gets its five-day preview. The preview is not shortened.

## Step 3: options, priced

1. Second editor on the cut: saves 4 days. Decider: Operations
   Manager, answer by 28 April. Price: the owner's, AED 18,000 (cost sheet AED
   3,600).
2. Corrected render by the generation agents for the stills: saves 2
   days. Decider: Operations Manager, 28 April. Not priced: cost sheet
   from the costing analyst.
3. Staged opening, 15-second cut and stills on 13 May, hero film 20
   May: saves 6 days. Decider: Account Manager with the client's
   authorised user, 28 April. Not priced: cost sheet from the costing
   analyst.

## Verdict first

"Date that cannot hold: the film does not hold for Thursday 13 May.
Gap: six working days. The two internal options save six days only
together, with no buffer; the staged opening holds. The brief's
kick-off date moves or the opening is staged: decision needed by
Wednesday 28 April."
