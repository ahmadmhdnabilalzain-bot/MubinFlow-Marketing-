# Example: Al Ain launch, independence test (invented)

Client: Nakheel Dates Co-op, a new Al Ain visitor shop. Launch on
Thursday 11 March 2027. Two paths join on the opening day.

- Creative path: film, statics and Arabic copy. Owner's chance of
  landing by Tuesday 2 March: 85 per cent.
- Website path: the new shop page and its domain access. Chance of
  landing by Tuesday 2 March: 70 per cent.

## Method, step by step

1. **Shared list.** Both paths wait on one approver: the shop
   manager, Mr Salem, who signs the Arabic copy and the static
   artwork. Nothing else is shared: domain access goes through the
   co-op's IT contact, the film through the studio.
   Done: shared list = one approver.
2. **Joint chance.** Apply by reading
   `scripts/joint-chance.mjs 0.85 0.7 --shared --buffer-days 2`:
   - product 59.5%; lower of the two 70%.
   - Shared approver, so the joint chance lies between 59.5% and 70%.
3. **Promise.** Promise Tuesday 2 March at 59.5% confidence, not at
   the 70% edge. Assumption written: "one approver, Mr Salem, signs
   both within the 48 hours". It changes if the shop names a second
   approver in writing before Friday 12 February (then the paths no
   longer share him and the product is the whole answer).
4. **Buffer.** Two days added: the promised date moves from Tuesday 2
   March to Thursday 4 March, and the opening date holds on Thursday
   11 March with a week of calendar buffer left.

## Finished line in the plan

"Both paths land by Thursday 4 March. This independence test shows
one shared approver, so the chance is 59.5% to 70%; we promise at
59.5%. Assumed: Mr Salem approves inside 48 hours. A second approver
in writing removes the shared link, and then 59.5% is the plain
product with nothing left to doubt."
