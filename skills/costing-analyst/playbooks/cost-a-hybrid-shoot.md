# Playbook: cost a hybrid shoot

## Trigger
A package holds film the client's production house shoots and film
the agency generates, cut and graded together.

## Inputs
The quotes in hand (supplier, figure, validity); the shot list; the
[hybrid file](../frameworks/hybrid-shoot-and-quotes.md); the
[coverage rule](../frameworks/coverage-and-film-seconds.md).

## Steps
1. Split every film into plate seconds and generated seconds. Done
   when the generated shots are listed with their classes.
2. Cost the generated seconds only. Done when the hero film shows its
   generated seconds, not its delivered seconds.
3. Count the grade and the edit of the whole cut once. Done when one
   Claude film run is on the line.
4. List every third-party line at cost: supplier, figure, quote date,
   validity, lapse date. Done when none is inside the total.
5. Ask the Account Manager to reconfirm each quote the day the
   proposal goes out. Done when the ask is written.
6. Add no contingency. Done when an overrun is described as a change
   order against its quote.
7. Put the handling-fee question to the owner with its figure. Done
   when it is a number beside the apart lines, not in them.
8. Write the note: the package is not API-led, the price covers what
   the agency makes, permits and releases are Compliance's.

## Decision points
- The Managing Director asks for one all-in price on the sheet:
  declined; the proposal shows the agency price and the apart lines.
- A quote lapsed: the sheet is held until the Account Manager has a
  fresh one; no stale figure goes to the client.

## Quality gate
Seedance is on generated seconds only; apart lines are outside the
total and not multiplied; each has a validity.

## Output
One sheet a month, the apart list with validities, the note.

## Failure modes
All seconds priced as generated; a supplier's quote times five; a
hidden contingency; a fee added without the owner's say.

## Effort
About an hour with the quotes in hand.
