# Tools

> Parked (LEDGER 4qq, 4qs, 4qy): pricing is parked. Any price below is
> held data, never quoted to a client; the amount is set later by the
> owner, paid in full in advance with no deposit, and nobody sets or
> adjusts a price by hand.

Verified: 2026-12-14

What the Producer-Director reads, what it plans around, and what each
tool lets a program do. The producer orders no paid call: the
`generation-specialist` and the host run them after sign-off. This file
records what a plan must know of each tool so a shot row is possible.

## The generation interface (Higgsfield)

- Use: the main route for footage. The plan reads the model list for
  each shot's duration range, ratios and reference caps, then names a
  model per row. The facts and the date are in
  `generation-specialist`, `frameworks/model-facts.md` (a snapshot:
  re-read before you size a plan). The API, idempotency keys, limits
  and retention are in `generation-specialist`, `tools.md`.
- Settings that matter for a plan: a clip's length range (Muse Video 2.0
  runs 4 to 30 s at 720p; Happy Wan runs 2 to 45 s up to 1080p and
  takes a start or end frame), the resolution, the references
  allowed, and whether audio is made with the picture (model-facts,
  2026-12-10).
- Limits: one clip is one take. A frame is the model's own ratio. A
  Scope 2.39:1 frame is cut from a 16:9 frame: 1920 wide gives 803
  high, 74 per cent of the pixels [judgment], so plan the safe area
  in the shot row. A face, lettering and a logo are not held.
- Pitfall: planning to a model that has changed. A model's absence from
  the snapshot is not proof it is gone; the host's purpose line wins.

## Blender (previs and the finishing engine)

- Use: greybox previs: simple blocks, a camera set to a real focal
  length and a depth of field, and the move [S10]. The result is a
  frame or a short reference video the generation-specialist may use
  for camera and layout (`generation-specialist`,
  `frameworks/film-lessons.md`, section 1). Blender is also the
  finishing engine (`blender` pack; `film_finish`).
- Settings that matter: the camera's focal length in mm or its field
  of view, its focal point and aperture for depth of field, the
  render resolution matching the look block's ratio [S10].
- Limits: a greybox shows layout, never the look; do not send it as a
  look reference. A reference video copies bodies as well as the
  camera: use flat labelled stand-ins.
- Pitfall: setting focal length in the greybox that the model cannot
  honour; the prompt carries the lens as words
  (`generation-specialist`, `camera-and-motion-words.md`).

## FFmpeg and probes

- Use: free local checks on a made clip: size, rate, length, audio
  levels, and a quick animatic of the shot order (`xfade`, `scale`,
  `pad`) [S9]. The `loudnorm` and `ebur128` filters measure loudness
  by the ITU algorithm [S9][S8].
- Limits: FFmpeg is the edit suite's draft engine only (LEDGER 4av);
  the finished cut and grade are made in the finishing engine.
- Pitfall: reading a measure as a target. The target is the profile's
  or the exhibitor's, not the tool's default.

## The edit suite and the cost sheet

- `packages/edit`: the timeline as a document, shots, takes, beats,
  conform and mix, with a draft render and a final. Use: the plan's
  edit list and beat grid are written for it, so the Film Editor
  cuts to the plan.
- `packages/spec-cost`: from a spec to a shot list, takes and a cost
  sheet. Use: coverage ratios (hero and product 3:1, people 4:1,
  plates 2:1) over a first-pass aim of 0.9, and the cost beside the
  owner's price. A shot over 8 s is cut into clips first. The plan quotes
  these rules; it never invents a price (the host's estimate does).
- Worked sum (fictional client, Saffron Row): a generated line costs
  AED 18 a clip and the film needs 10 kept shots. At the 0.9 first-pass
  aim each kept shot costs 18 / 0.9 = AED 20, so the line is
  10 x 20 = AED 200 on the sheet; the price is the owner's. No
  discount. If the client asks for a cheaper variant after paying the
  first instalment: the payment is final, the variant is a new order
  costed the same way (sheet / 0.9), priced by the owner and paid
  first. A shoot is the shooter's price + 20% (4gc): see "A shoot"
  below.
- `packages/delivery-profiles`: each destination's size, rate and
  loudness as data, and the file checker. The plan names a profile
  id, never a copied figure.
- `packages/beat-gate`: the check that a piece beats the client's own
  and the rivals' work; it applies to the social workflow's pieces.

## A shoot

A booked shoot is real-world work. It is priced from the shooter's own
price lines, never from the cost sheet (4gc, 4fz).

1. Take the shooter's own price lines for the request: session length,
   per item, extras, travel, an added hour. Add them. Done when every
   line the shooter quoted is in the sum and none is invented.
2. The agency price is that sum plus 20% (4gc). Never cost times a
   number (4ml): our own work is the owner's fixed price. Done when the quote
   shows the sum, the 20% and the price.
3. A new order that adds hours adds the shooter's line plus 20%.
   It is paid first, like any new order.
4. Permits, location fees and licences are pass-through lines at what
   they cost, no margin (4ch). Ad spend is the client's own and is on
   no line.
5. A service with no set price takes the higher end of three dated UAE
   sources (4fz); write the three dates beside the three figures.
6. Run `scripts/price-lines.mjs <lines.json>`. Each line has a name, a
   kind (sheet, generated, shoot, pass-through), a cost and an optional
   qty. It returns the price per kind and the total. Done when the
   total on the quote equals its output.

Worked case (fictional, Bayt Rutab Dates, a Fujairah date farm): a
two-session product shoot, a mall display fee and a generated end card.

| Line | Kind | Shooter's cost, AED | Price, AED |
|---|---|---|---|
| Two sessions at 2,200 | shoot | 4,400 | 5,280 |
| 24 items at 45 | shoot | 1,080 | 1,296 |
| Prop stylist | shoot | 600 | 720 |
| Travel to Fujairah, two days at 350 | shoot | 700 | 840 |
| One added hour | shoot | 400 | 480 |
| Mall display fee | pass-through | 1,200 | 1,200 |
| End card, 3 kept shots at 18 / 0.9 = 20 | generated | 60 | 300 |

The shooter's own price lines add to 7,180; plus 20% is 8,616. The
fee passes through at 1,200. The end card is sheet 60, at the owner's price 300.
The total is 10,116. If the client later adds an hour, the new order is
400 x 1.2 = 480, paid first. Marking 7,180 up by a multiple is wrong for a
shoot.

## The finishing and mixing tools

- Grade and cinema master: the `colourist` pack (DaVinci Resolve where
  the host passes it; Blender by default). A cinema master is its own
  render (`cinema-and-hdr-finishing.md`).
- Sound: the `sound-designer` pack; `packages/audio-check` reads a
  voice back against its script and measures loudness against the
  profile's target. A DCP's picture is JPEG 2000 and its audio 24-bit
  PCM [S5]; the Film Editor builds the package.
- Pitfall: a plan that makes the cinema file first and the social
  versions from it: the social versions are made from the master at
  the destination's size.

## What no tool does for the plan

- It does not tell you what the audience should feel. That is the log
  line and the three acts.
- It does not make a model hold a face, lettering or a logo. Change
  the route to film or composite before sign-off.
- It does not clear a film, a track or a face. The rights table and
  the client's release do (LEDGER 4a).

## Choosing a route for a shot

- **Generate** fits scenery, mood, product-free moments and a shot the
  model's length range holds; **film** fits a real person, a real
  product label, lettering or a place that must be true.
- **A model by length and ratio** (a 3 to 30 s range against 4, 6 or 8 s
  and 16:9 or 9:16 only, from the snapshot of 2026-12-10) fits a plan
  that has read the snapshot this week; a model named from memory is
  rejected because the list changes.
- **A scope 2.39:1 frame cut from 16:9** fits a plan that has priced the
  loss of pixels (74 per cent kept) and set the safe area in the row.
- **Greybox previs in Blender** fits layout and lens; a look reference
  never comes from it.
- **FFmpeg** fits a free check and a draft; the delivered cut is made in
  the finishing engine.

## Traps

- Planning to a model that has since changed.
- Reading a loudness measure as a target.
- Sending a greybox as a look reference.
