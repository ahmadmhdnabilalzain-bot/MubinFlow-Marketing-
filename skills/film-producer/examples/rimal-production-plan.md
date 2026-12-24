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
- Music bed: generated. One licensed-for-commercial-use track at a
  fraction of the cost of a library track.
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

- Piece estimate: 1500000
- Steps:

| Step id | Kind | Provider | Estimate | Request sheet |
|---|---|---|---|---|
| music-bed | generate | music-provider-a | 800000 | RS-c0142-music |
| steam-plate | generate | image-provider-a | 400000 | RS-c0142-steam |
| steam-upscale | upscale | image-provider-a | 300000 | RS-c0142-steam |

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
  release before the shoot. Reference: Not known: Layla signs on
  2027-02-06.
- Library music bed: licence. The provider's commercial licence covers
  paid use; the plan holds its terms. Reference: LIC-music-a-2027.
  No generated music until our music plan covers client work.
- Brand typeface in the titles: licence. Desktop and web licence held by
  the client. Reference: LIC-font-rimal.

## Who does what

| Task | Done by | Owner |
|---|---|---|
| Film the roaster, pour and cup shots | person | Layla, founder |
| Cut, titles and mix | agent | `film-editor` |
| Read the Arabic titles for lettering | person | Layla, founder |
| Release the finished file | person | Layla, founder |

## Shoots

Not applicable: the founder films the shots; no shoot is booked.

## Plan score

- Gate 0: passed. One change is named: more first-time visitors reach
  the subscription page, and a film beats a still because the roast is
  the proof.
- Lines:
  - hook, 8. Evidence: frame one shows the roasted beans pouring; the
    first line names the 22-second journey. Raise it: write a second hook
    for the landscape cut.
  - story, 7. Evidence: the last frame (the cup) differs from the first
    (green beans); the turn sits at the roast. Raise it: mark the turn
    on the storyboard.
  - message, 8. Evidence: one message and one call to action, try the
    first bag. Raise it: none.
  - brand, 8. Evidence: the Al Quoz roastery and the head roaster appear
    in frames 1 to 3. Raise it: none.
  - platform, 8. Evidence: shape and length checked against the delivery
    ceilings; captions planned. Raise it: none.
  - cost, 7. Evidence: estimate by line; each AED 1,000 of production
    needs 19 extra orders to pay back, at AED 53.59 an order. Raise it:
    get the quote for the shoot day.
  - risk, 7. Evidence: consent, release and a second shoot date listed
    with fallbacks. Raise it: name the fallback for rain on the loading
    bay.
- Average: 7.6
- Verdict: to sign-off

## Open items

| Item | Owner | Due |
|---|---|---|
| Layla signs the location release | Layla, founder | 2027-02-06 |
| Re-score the cost line on the quote | `creative-director` | 2027-02-05 |

## Hand-off

| To | What they do next | By |
|---|---|---|
| `social-media-manager` | Hold the Reel slot for 02-14 | 2027-02-05 |
| `creative-director` | Re-score the cost line | 2027-02-05 |
| `account-manager` | Tell Layla the shoot day | 2027-02-05 |
