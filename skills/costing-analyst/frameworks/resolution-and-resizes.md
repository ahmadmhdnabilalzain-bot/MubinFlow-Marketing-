# Resolution, 4K and resizes

Use when a sheet has a size line the card does not carry: a 4K
ask, a landscape version of a vertical master, a wall screen.

## The rule (owner, LEDGER 4dc)
Every piece is made at the best upload size of the network it goes
to, from `packages/delivery-profiles`: no lower and no higher. 4K is
priced only when the client asks for it in writing for a network
that keeps it, which in practice is YouTube. LinkedIn, Instagram,
TikTok and the rest compress an upload back down, so 4K there is
money spent for nothing.

## Best upload size, read 2026-12-11 from the profiles
- YouTube long film: deliver 1920 x 1080 by default; the site takes
  up to 7680 x 4320 and keeps 4K playback [S22].
- YouTube Short and vertical reels: 1080 x 1920.
- LinkedIn video: 1080p landscape; vertical fits the ratio; the
  maximum is 4096 x 2304 but it compresses.
- A wall, mall or cinema screen: the operator's own pixel size, asked
  for in writing; the profile row says "confirm with the operator".

## What counts as a written request
A line in the signed brief, an email or a message the client sent,
quoted on the sheet with its date and sender role: "4K for the
YouTube channel". A phone call, "perfect on the big wall" and "make
it look premium" are not a spec. The Account Manager asks the client
for the line; until it arrives the film is costed at 1080p and the
sheet says so.

## The 4K line
- No 4K Seedance 2.5 rate is on the card: its tiers are 480p, 720p
  and 1080p [S2][S12]. The 2.0 and Kling 3 families list 4K but only
  from-prices [S2].
- The provider publishes no rate for this tier, so the line is an
  estimate, not a reading: four times the 1080p rate (a 4K frame has
  four times the pixels), USD 2.6072, tagged `[unverified]` and
  named as an estimate on the sheet. This is not the unreadable-page
  case ([refresh](../playbooks/refresh-rate-card.md)).
- The host's estimate endpoint is authoritative [S11]; the sheet
  carries the tag until someone with the account reads it.
- 4K applies to the pieces for the network that keeps it, not to the
  month; the coverage ratios and the 0.9 apply as on any film.

Worked, a 30-second film for YouTube at 4K (storyboard: three hero,
one people, two plates shots): generated 5 x (3 x 3 + 4 + 2 x 2)
= 85 s; billed 85 / 0.9 = 94.44 s. At 1080p: x 0.6518 = USD 61.56.
At 4K: x 2.6072 = USD 246.24 `[unverified]`. A film is USD 70.23 at
1080p and 254.90 at 4K, all lines in.

## A landscape version of a vertical master
One piece, one generation (LEDGER 4df). A 16:9 cut from a 9:16
master needs a model to extend the picture sideways.
- Seedance 2.5's edit and extend endpoints keep the source framing
  [S19], so they do not make the landscape cut.
- No video outpaint rate is published. Estimate it per output
  second at the 1080p rate, USD 0.6518, divided by 0.9, tagged
  `[unverified]` and named as an estimate.
- Seconds are the output seconds of the landscape cut, one line a
  piece. A cut of 45 seconds: 45 x 0.6518 / 0.9 = USD 32.59.
- A plain crop or re-trim by the agency's tools is a zero line:
  "resizes: none paid".
- Coverage ratios do not apply: an outpaint is a pass on a made
  film, not new shots.
- Tell the Managing Director when the line passes 10% of a total
  and name the Account Manager who will confirm the host's price.

## Still pictures
A 2K still is the card's picture (2 credits). A 4K still is not on
the card for GPT Image 2.6; price a still the client asks for at 4K
by the same rule, tagged, and ask the account for its estimate.

## Failure modes
- Pricing 4K from a phone call, then discovering no written line.
- Pricing 4K for a network that compresses it.
- Pricing a landscape cut as a second generation with coverage.
- Leaving the landscape cut free because it "is only a resize".

## Choosing
- 1080p (default): every piece for every network. 4K: only on the
  client's written line for a network that keeps it, in practice
  YouTube long film. Near alternative, upscaling a 1080p master: not
  priced as generation; an agency-tool step, zero line, and the
  sheet says it is an upscale, not a 4K generation.
- Landscape cut: a plain crop or re-trim when the subject fits the
  frame (zero); a model outpaint when the sides must be invented (the
  tagged estimate). A second generation is never chosen.
- Trap: pricing the tagged estimate as a reading. It stays
  `[unverified]` until the account's estimate is read.
