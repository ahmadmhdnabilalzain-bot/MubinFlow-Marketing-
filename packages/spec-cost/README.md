# spec-cost

Steps 9 and 10 of the social workflow (LEDGER 4ez): from a
`PieceSpec` to a shot list, takes, a cost sheet and a price.

- `shots.ts`: one shot a beat of a reel, with class, size, angle, lens,
  move, seconds and the model, from media-gen's route table.
- `coverage.ts`: coverage ratio (hero and product 3:1, people 4:1,
  plates 2:1) over the first-pass rate (aim 0.9, or a measured rate
  from takes-rate). Takes are whole attempts, so 3:1 at 0.9 is four
  takes. A shot over 8 s is cut into clips first.
- `lines.ts`: video, voice, music, sound effects, pictures, edit
  hours. Edit hourly rate is an operator setting (`Settings`).
- `sheet.ts`: cost per piece and month; price = cost x 5, rounded up
  to the next AED 10, no minimum; USD to AED 3.6725. A Higgsfield
  "from" row is a floor and the price reads "from AED n".

Each piece is costed at the delivered size of its network (a
delivery-profiles id, LEDGER 4dc): 1080x1920 for a Reel. A 4K
ask (`clientAsked4k`) is refused: films are 1080p or 720p (5ay).

No paid call is made; every figure is from the dated price tables.
