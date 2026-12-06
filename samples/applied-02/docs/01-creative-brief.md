# 01 Creative brief, concept routes, gate 0 and plan score

Client: Rimal Roastery (invented fixture client,
`docs/standards/fixture-clients.md`). Piece: one 15-second vertical
advert, motion graphics, no voice. Status: sample for review, not for
release. Written by the maker (worker, unit V1); the creative director
scores it for the record.

## Why this piece exists

The owner's test is the work (`docs/direction/2026-12-06-owner-direction-21.md`,
`-27-blueprint.md`; LEDGER 4t, 4x). A first piece was refused as a picture:
empty lower half, flat shapes, small type, abstract opening, no product,
a weak end card, two promises that contradicted each other. This piece is
made again from nothing, from the packs as they now stand.

## The brief

- Audience: coffee enthusiasts 25 to 44, home brewers; English-first with a
  strong Arabic-speaking segment (fixtures, section 3).
- Destinations: Instagram Reels, TikTok, YouTube Shorts, 9:16, 15 s
  (`platform-specs/delivery-ceilings.md`, worked table row 2).
- The one change: a viewer who has never heard of Rimal learns that Rimal
  roasts to a rule, roast-to-door within five days, and visits the shop.
  Measurable by click-through to `rimalroastery.example`; not measured
  here (no live run).
- The one promise: the client's own freshness rule as the fixtures state
  it, "roast-to-door within five days", in the brand's own line "Roasted
  this week. At your door in five days." (brand guidelines, positioning
  line). No price, no discount, no "free", no second claim.
- Action: one, the web address in a pill. No second action.
- Tone: knowledgeable, warm, precise; "quick, confident, no bounce" for
  motion; words to use "roasted, fresh, delivered"; none of "premium,
  artisan, best, world-class" (brand guidelines, voice and motion).
- Restraint level: 3 (lively), no overshoot, one curve family
  (`motion-design/restraint.md`, brand motion principle).

## Gate 0: should this be a video at all?

(`video-production/plan-scoring.md`, gate 0; `finding-the-idea.md`)
1. Business change: more visits from people who doubt delivered coffee is
   fresh. One promise they can check on the bag: the roast-date stamp.
2. What the viewer must see: the bag, the stamp, days passing, the
   door. Time and place cannot be shown by a still.
3. Cheaper asset: a still of the bag shows the product but not five days
   passing; the counting is the idea. A carousel would do for the claim,
   not for the proof. Video wins on the passing of days.
4. Claims the client can make: the five-day rule is the client's own
   (fixtures, constraints: "roast-to-door within five days"). Counting
   rules and holidays are open (claims log, 02).
5. The moment: weekdays; a dated stamp is not shown, so the piece does
   not go stale (`compliance/free-delivery-and-dated-claims.md`, 4).
Gate 0: pass.

## Two concept routes (`creative-director/frameworks/concept-routes.md`)

**Route A, "The five-day clock".** The bag stands large on a floor. The
roast-date stamp becomes a dial: Day 1 at the roastery, then the dial
fills one dot a day, a van crosses a strip of days, the bag lands on a
doorstep beside a steaming cup. Words: "Roasted this week." then
"At your door in five days." Product and counting are the picture; type
carries the promise in two steps.

**Route B, "Word swap".** A giant word is the whole picture: "ROASTED"
rolls to "DELIVERED" in place, with a bag ghosted behind it. Cheaper to
make and bolder as type, but the product is a ghost, the five days are
told not shown, and a muted viewer sees only two words.

**Chosen: A.** Reason: the product is large from frame 0 (rule in
`motion-design/product-and-hook-frame.md`), the proof is visible (the
counting dial and the stamp are Rimal's own lead asset, brand guidelines
"distinctive assets"), and the lower half of the frame can carry floor,
beans and road without words behind the interface. B scores lower on
the hook line (frame one has no product) and the story line (no change
of state a viewer sees).

## Decisions closed before the build, and the file behind each

| Decision | File |
|---|---|
| Vertical, 1080 x 1920, 30 fps, 450 frames | platform-specs delivery-ceilings, encoding-settings 3 |
| Safe zone x 65-1015, y 269-1248 | platform-specs quick-reference (14/35/6 per cent) |
| Whole frame used; floor to the bottom edge | motion-design vertical-composition |
| Layers, light, grain, parallax | motion-design depth-and-richness |
| Size bands, hook as share of height | motion-design type-led-pieces |
| Product and hook frame, drawn stand-in | motion-design product-and-hook-frame |
| Holds with ambient motion | motion-design holds-and-ambient-motion |
| End card hierarchy and arithmetic | motion-design end-cards |
| One file or two | video-editing arabic-titles (bilingual rule) |
| Reading time | video-editing rhythm-by-format |
| Fonts, colours, voice | creative-director rimal-brand-guidelines |
| Arabic names and register | arabic-editor rimal-arabic-brand-sheet |
| Arabic review of titles | arabic-editor playbook, mixed-direction-lines |
| Silent sound, loudness | video-editing music-led-and-synthesised-sound, loudness-standards |
| Dated stamp rule | compliance free-delivery-and-dated-claims |
| Final check, drawn piece | video-editing final-check |
| Scorecard | docs/standards/quality-bar |

## Assumed for the sample (not in the fixtures)

- The pouch: stand-up, orange body, cream label with the bilingual
  lockup, a one-way valve, the stamp ring on the label. The brand
  guidelines give the colours, the stamp and the lockup; the pouch shape,
  the valve and the label layout are drawn stand-ins.
- The wordmark and the Arabic logotype are set in the brand fonts as
  stand-ins; the supplied files do not exist in the repository.
- Five days are counted in calendar days from the day of roasting;
  working-day rules, cut-offs and holidays are not stated by the client.
- "UAE-wide" follows the fixture line "delivering across the UAE"; remote
  area exceptions are not stated.
- The web address `rimalroastery.example` is the fixture's reserved domain.

## Plan score (`video-production/plan-scoring.md`), maker's, 1 to 10

| Line | Score | Evidence | What would raise it |
|---|---|---|---|
| 1 Hook | 8 | Frame 0 shows the bag and "Roasted this week." as text; works muted | a second hook written (below) |
| 2 Story | 8 | State changes: day 1 to day 5, bag from stamp to door; turn at f150 | a person's read of pace |
| 3 One message | 8 | One sentence: roasted this week, at your door in five days; one action | stranger test (viewer or person) |
| 4 Brand | 8 | Stamp, orange, lockup, Al Quoz in frames 1 to 3; every claim traced | client's own packshot and files |
| 5 Platform | 8 | Shape, length, safe zones checked; two files by the language rule; sound-off works | live placement test |
| 6 Cost | 6 | All drawn in code, no paid step; return named (visits), no sum made | the client's click-through baseline |
| 7 Risk | 6 | Risks listed with fallbacks (08); no regulator step for this sector | counting rules from Rimal |

Second hook (written, not built): "Day 1. Roasted in Al Quoz." as the
first frame, stamp first, bag second. The built hook is "Roasted this
week." because it states the promise and shows the product at once.

Weakest line: 6 (cost and risk). Gate: every line at 5 or more and no
line at 3 or below: pass.
