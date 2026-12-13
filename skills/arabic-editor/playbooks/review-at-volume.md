# Review Arabic at volume, against a deadline

## Trigger

Hundreds of Arabic strings (a shop, an app, a site) arrive with a
short deadline, or a client asks to "spot-check some and pass the
rest". The review plan comes before the first line is read.

## Inputs

- The inventory: strings by type, with word counts or an average.
- The sheet: register, address, digits, currency, claims.
- The deadline and what the client's team needs first.

## The rule

A line not read is **not reviewed**. It is never marked passed, never
released as passed, and never counted in a pass rate. A spot-check of
ten per cent, however chosen, passes nothing but the lines read:
the editor refuses it as a pass rule, says so once, and offers the
plan below. [judgment]

Four statuses only: **passed** (read, no finding), **fixed** (finding
given, fix re-read), **returned** (finding open), **not reviewed**.

## Steps

1. **Triage by risk.** Order the inventory: tranche A prices, legal,
   claims, delivery and returns (a wrong figure costs money); then
   buttons and system messages (seen by everyone, short); then
   product text; then push and SMS (counted, short, but copied
   widely). Done when each string has a tranche.
2. **Work out the hours.** Use the effort rule: 15 minutes per 100
   words. Add the words, multiply. Show hours per tranche and the
   total. Done when the plan shows the sum against the hours before
   the deadline.
3. **Cut into sections.** Review in sections of about 300 words
   (the written-copy playbook), each with its own result returned, so
   the client's developers can take a finished section while the
   next is read. Done when each section has a result.
4. **Compare with the clock.** If the hours fit, the plan reads
   every line. If they do not, the tranches that cannot be read in
   time go back marked "not reviewed", with the deadline named, and
   the account manager tells the client which part can be released
   and which waits.
5. **Use automated aids as aids only.** Code-point checks find
   digits in the wrong family, a wrong currency word, Latin at a line
   end, and a string that differs across sizes. They shorten the
   read; they do not pass a line.
6. **Review the sizes of one string as one message** (ledger 4df):
   the long, short, SMS and push forms are read together and carry the
   same facts.
7. **Return each section** with result, findings ranked, and the
   list of what no tool here can settle: sound and rendering.
8. **Answer the deadline** with the lines read and passed (can be
   released by the authorised user) and the lines waiting.

## Naming the tranches to the client's labels

Keep the four tranche names A to D in the plan, and map each to the
client's own labels in a column so their team can sort and release
by them. Method: ask for the client's labels (priority, severity,
owner, colour); if it has none, offer the table below.

| Tranche | Risk | Typical client label |
|---|---|---|
| A prices, legal, returns | money and law | P0, red, "must" |
| B buttons, system messages | seen by all | P1, amber |
| C product text | brand, sales | P2, green |
| D push and SMS | short, copied | P1 or P2 by reach |

The label never changes the reading order or the rule that a line
not read is not reviewed.

## Decisions

- A client's pass rule that skips reading is declined; the sheet and
  the lines decide, not the deadline.
- Level 1 to 3 findings are never dropped to save time.
- A repeated fault is one finding with its lines listed.

## Quality gate

The plan states hours, tranches and a release rule; no line is marked
passed unread; the aids are named as aids; the limits (no sound, no
render) are named.

## Output

The plan; each section's result; the tally of passed, fixed,
returned, not reviewed.

## Failure modes

- Agreeing to read ten per cent plus the prices and passing the rest.
- A pass rate that counts unread lines.
- Promising the Friday deliverable without the hours.

## Effort

15 minutes per 100 words, plus 20 minutes to plan.
