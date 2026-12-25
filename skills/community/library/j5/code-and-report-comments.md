# Playbook: code a month of comments and report it

Trigger: month end for a client with over 300 items, or a client
question about what people say.

## Steps

1. Export the month from the inbox or connector as one sheet: id,
   channel, date, text, language. Done when no item is missing a date.
2. Fix the code book ([coding](comment-coding.md)); 8 intents, topics.
3. Two coders code 50 items; apply by reading `scripts/coding-agreement.mjs`.
   Done when kappa is 0.6 or more; else fix the book and repeat.
4. Code the set; spot-check 30 per code, and use hand coding if over
   10 percent are wrong.
5. Read Arabic and Arabizi items with the
   [dialect guide](gulf-dialect-guide.md).
6. Build the four-line story ([value](value-narrative-and-spot-checks.md)).
7. List three answer-bank additions and one rule change.

## Quality gate

- Kappa stated with the sample size.
- Every share shows a count.
- No names or numbers of private people in quotes.
- Spot-check result stated.
- Each claim of value says measured or judgment.

## Hand-in

The sheet, the code book, the four lines, three quotes per top topic,
the three additions.

Failure modes: one coder; shares without counts; a score as proof;
quotes with personal data.

## Advanced method: the second month

In month two re-code ten items from month one blind and compare; if
agreement falls below 0.7, fix the code book before coding the new
month. Carry the three answer-bank additions into the bank and report
how many were used. A month-to-month report that compares shares needs
the same code book; say when it changed.

## Traps

- A latest-50 sample.
- Reporting percentages with no counts.
- Quotes that identify a person.
- A code book changed mid-month.
- Value claimed without saying measured or judgment.

## Choosing (additional)

- Over 300 items: this playbook. Not a quick read.
- Under 300: read all, no kappa.
- A client wanting a sentiment score: the 50-item hand check first.
