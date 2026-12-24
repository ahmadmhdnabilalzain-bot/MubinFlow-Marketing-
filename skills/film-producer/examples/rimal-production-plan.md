# Production plan (`production-plan`)

- Client: Rimal Roastery (fictional)
- Version: v1, 2027-02-02
- Author: `film-producer`
- Status: signed off
- Built from: `creative-brief` v1, `video-brief` v1 (signed off),
  `arabic-brand-sheet` v1 (signed off), `brand-guidelines` v1
- Sign-off: `creative-director`, 2027-02-04

## Piece
- Piece id: c0142
- Kind: video
- Brief line: Show one batch going from green bean to the cup in 22
  seconds, so a new visitor sees the roast before the offer.
- Leading piece: no
- Declares: `piece-is-generated`, `piece-needs-compositing`

## Destinations

| Destination id | Placement | Language |
|---|---|---|
| D1 | Instagram Reels, vertical short | ar |
| D2 | Landing page hero, landscape web | en |
| D3 | Internal file for repurposing, no platform | ar |

## Routes

- Roaster, pour and cup shots: filmed by a person. The product and the
  hands are the proof; a model must not invent them.
- Titles, price line and end card: drawn in code. Arabic lettering and
  the price are set by the renderer, never asked of a model.
- Music bed: one licensed library track. No generated music until the
  music plan covers client work.
- Steam over the cup: generated. One plate laid over filmed footage; the
  cup itself stays real.

## Edit and motion

| Kind | Where | Rows |
|---|---|---|
| edit list | edit decision list of c0142 | n 1 to 24 |

## Title sheet

Title sheet of c0142, rows T1 to T4, languages ar and en.

## Mix sheet

Mix sheet of c0142, rows M1 to M3.

## Steps

- Piece estimate: 400000
- Steps:

| Step id | Kind | Provider | Estimate | Request sheet |
|---|---|---|---|---|
| steam-plate | generate | image-provider-a | 400000 | RS-c0142-steam |

## Right size

- D1: per platform-specs, delivery-ceilings (row: vertical short); asked
  1080 x 1920, cut from the master, no upscale.
- D2: per platform-specs, delivery-ceilings (row: landscape); asked
  1920 x 1080, cut from the master.
- D3: none, internal file; asked 1080 x 1920 clean, no text or logo.

## Rights

- Omar, head roaster, on camera: consent. Signed consent for paid use,
  kept in the account folder. Reference: CONSENT-omar-2027.
- The Al Quoz roastery as location: release. Layla signs the location
  release before filming. Reference: Not known: Layla signs on
  2027-02-06.
- Library music bed: licence. The provider's commercial licence covers
  paid use; the plan holds its terms. Reference: LIC-music-a-2027.
- Brand typeface in the titles: licence. Desktop and web licence held by
  the client. Reference: LIC-font-rimal.

## Who does what

| Task | Done by | Owner |
|---|---|---|
| Film the roaster, pour and cup shots | person | Layla, founder |
| Cut, titles and mix | agent | `film-editor` |
| Read the Arabic titles for lettering | agent | `arabic-editor` |
| Release the finished file | person | Layla, founder |

## Shoots

Not applicable: the founder films the shots; no shoot is booked.

## Plan score

- Gate 0: passed. One change is named: more first-time visitors reach
  the subscription page, and a film beats a still because the roast is
  the proof.
- History: first scored 7.6 and returned. The lines below are the score
  after the changes they quote.
- Lines:
  - hook, 9. Evidence: three hooks: A beans pouring, "Green to cup in 22
    seconds" (chosen: the number promises an end); B the roaster door; C
    "Meet your roaster". B is tested on D2 by 3-second hold.
  - story, 9. Evidence: second 0 green beans; 6 the turn, beans darken in
    the roaster; 11 cooling tray; 15 pour; 19 cup; 21 end card. First
    frame: green beans; pay-off: the full cup from the same height.
  - message, 9. Evidence: "Try your first bag" is the pay-off line in
    both languages; titles and caption add no second offer.
  - brand, 9. Evidence: Omar and the Al Quoz roastery in frames 1 to 3 of
    D1 and D2; the roast claim is the line in `brand-guidelines` v1.
  - platform, 9. Evidence: D1 9:16 Arabic for the Reels audience, D2 16:9
    English for the landing page, D3 clean internal file; titles inside
    the safe zone, readable with sound off.
  - cost, 9. Evidence: the one step line is the estimate of 400000; each
    AED 1,000 of production needs 1,000 / 53.59, about 19 extra orders; a
    still was cheaper and cannot show the roast.
  - risk, 9. Evidence, each with owner, signal, fallback and date: rain
    on the loading bay (Layla; forecast the evening before; film the pour
    indoors, same day); release unsigned (Layla; none on 02-06; frame
    tight on the roaster and hands, no premises shown). Minimum cut:
    pour, cup and end card.
- Average: 9.0
- Verdict: to sign-off

## Open items

| Item | Owner | Due |
|---|---|---|
| Layla signs the location release | Layla, founder | 2027-02-06 |

## Hand-off

| To | What they do next | By |
|---|---|---|
| `social-media-manager` | Hold the Reel slot for 02-14 | 2027-02-05 |
| `account-manager` | Tell Layla the filming day | 2027-02-05 |
