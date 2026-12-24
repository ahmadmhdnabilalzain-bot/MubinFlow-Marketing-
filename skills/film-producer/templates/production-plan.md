# Template: production-plan

One per media piece, written before any paid call or render: a video, a
motion piece, a generated picture, a voice or sound track. It stays
inside the agency. Fill every field. Where something does not apply
write "Not applicable:" and why; where it is not yet known write "Not
known:" and how it will be found. A header line that cannot be filled
yet (the sign-off) is left out, and the matter is a row of Open items.
Playbook: [plan a media piece before money is
spent](../playbooks/write-the-production-plan.md). Examples follow this block
heading for heading.

```
# Production plan (`production-plan`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `film-producer`
- Status: draft | in review | changes requested | signed off | superseded
- Built from: `creative-brief` v<n> (required); `video-brief` v<n>
  (required when the piece is a video, signed off);
  `arabic-brand-sheet` v<n> (required when the piece carries Arabic,
  signed off); also `creative-direction`, `brand-guidelines` v<n> where
  used
- Sign-off: `creative-director`, YYYY-MM-DD

## Piece
- Piece id: the id of the piece's record in the product.
- Kind: video, motion, picture, voice or sound.
- Brief line: the line of the brief this piece answers.
- Leading piece: yes or no. Yes when the creative brief names it the
  campaign's leading piece; otherwise no. The pass mark is 90 either way.
- Ratios: a picture only: the ratios it is designed for (4:5, 9:16,
  1:1, 1.91:1), each with a layout of its own; never cropped to another.
- Declares: `piece-is-generated` when any route below is generated (it
  starts the generation plan); `piece-needs-compositing` when a real
  product or plate is laid into a generated scene (it starts the
  composite pass); none otherwise.

## Destinations
Markdown table, one row per file wanted: Destination id | Placement |
Language. Placement is the platform and the slot, then the seconds and
the shape ("Instagram Reels, vertical, 15 s, 9:16", 160 characters at
most); language is `en` or `ar`, one per row. A senior marks the master
row (the longest) and counts files, edits and new shots in the Piece
brief line. See [durations and
versions](../frameworks/durations-and-versions.md).

## Routes
One list item per part of the piece: Part, then its route, then the
reason. Route is one of drawn in code, filmed by a person, generated,
supplied by the client. Reason: one sentence that names the shot class,
the number of shots and the attempt budget when the route is generated
("5 hero shots, 2 calls each, because the product's face must hold").

## Edit and motion
Markdown table: Kind | Where | Rows. Kind is edit list or motion
specification; Where names the sheet; Rows says which rows hold this
piece. Or "Not applicable:" and why.

## Title sheet
Where the title sheet is and its rows, and the languages on it; or "Not
applicable:" and why.

## Mix sheet
Where the mix sheet is and its rows; or "Not applicable:" (no sound)
and why.

## Steps
- Piece estimate: US dollars in millionths (USD micros), whole number:
  the sum of the steps' estimates, the figure the product reserves.
- Steps: Markdown table, one row for every paid call the piece may need,
  edits, extends and repairs included: Step id | Kind |
  Provider | Estimate | Request sheet. Step id is lower case with
  hyphens; Kind is one of generate, edit, extend, upscale, repair,
  test-line, train-reference; Estimate is USD micros; Request sheet is
  the reference of the media-generation request sheet. No row is added
  after the first paid call. A piece with no paid call has no rows and
  an estimate of 0.

## Right size
One list item per destination id: the ceiling, then the size asked. Ceiling
is the pointer ("per platform-specs, delivery-ceilings, row: ..."), never
a figure copied; size asked is the smallest output that serves the
destination.

## Rights
One list item per right: the right, its kind, how it is met, its
reference. Kind is licence, consent, release, client-supplied or
own-work. Reference is the id, or "Not known:" and how it will be found.

## Who does what
Markdown table: Task | Done by | Owner. Done by is agent or person;
Owner is an agent id, `client` or a named person with their role.

## Shoots

We sell no shoot until talent signs up: write Not applicable.
The project manager fills it. Or "Not applicable:" and why, when no
shoot is booked. One row per shoot: Shooter | Date | Place | Items |
Price line | Permit. Shooter is an agent id or the name of an outside
supplier. Date is YYYY-MM-DD. Items says what is shot. Price line is the
line of the cost model the shoot is billed on. Permit is "Not
applicable:" and why, or authority, then reference (once issued), then
status: needed, applied or granted. A filming or location permit is
recorded here and nowhere else.

## Plan score
The sheet of the video-production pack (plan scoring).
- Gate 0: passed or returned, with the reason.
- Lines: one list item per line, in this order: hook, story, message,
  brand, platform, cost, risk. Each gives its score from 1 to 10, its
  evidence, and what would raise it.
- Average: the mean of the seven scores, to one decimal.
- Verdict: to sign-off (average 9 or more, no line under 8) or
  returned.

## Open items
| Item | Owner | Due |
|------|-------|-----|
Risks, held items and decisions still open, one row each; owner is an
agent id, `client` or a named person with their role; due is
YYYY-MM-DD or a dash.

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
One row per consumer: `social-media-manager`, `creative-director`,
`account-manager`, `compositor`, `colourist`, `generation-specialist`,
`film-editor`, `sound-designer`; by is YYYY-MM-DD or a dash.
```

## Choosing the depth of a plan

- **Full plan** fits a hero film, a trailer or any piece with a paid call;
  a **short plan** (piece, routes, steps, rights) fits a single bumper
  that reads existing lines, with the rest written "Not applicable:".
- **Every paid step is in the plan before the first call**; none is added
  after it, and extra work is a new order.
- **The score is the `creative-director`'s**, never the producer's.
