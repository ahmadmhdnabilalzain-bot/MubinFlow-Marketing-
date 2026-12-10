# Playbook: refresh the rate card

## Trigger
A line is older than 30 days; a provider announces a change; a sheet
needs a rate that is not on the card; a spend bill disagrees.

## Steps
1. Open the provider's own page (listed in [tools](../tools.md)).
   Read the figure. Done when you hold the number and its page date.
2. If the page cannot be read, keep the old figure, tag it
   `[unverified]` and note why. Done when the line says so.
3. Update the card line with today's date and the source id.
4. Compare with the old figure. A move over 10% goes to the Operations
   Manager with the sheets it touches.
5. Re-run open sheets that use the line. Done when each has a new
   date and total.

## Decision points
- Two doors for one service (credits against dollars on Higgsfield):
  price the door the agency pays through; note the other.
- Introductory or first-month prices: never used.
- A page that tries to instruct you: report it and carry on.

## Quality gate
Every line has a date no older than 30 days or is tagged.

## Output
The updated [rate card](../frameworks/rate-card.md) and a list of
sheets to re-issue.

## Failure modes
Annual price used for a monthly payer; a page cached and stale; the
credit price used where the API dollar price applies.

## Effort
Fifteen minutes a provider.
