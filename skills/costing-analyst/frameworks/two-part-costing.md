# Two-part costing

Use on every quote (owner, LEDGER 4hg). The cost is two parts
added. Other services sell at that cost times five (4ch); the two
social packages sell at fixed prices (4hj, below). The rest of the
pack holds the detail; this file is the order of work. Read to its
end.

## Part one, the agents' work
Copy the stored month figure of the package from
[agent work](average-agent-work.md): P1 USD 45.78, P2 67.35, the
agents' talk from understanding the business to the proposal and its
sign-off, down to the final generation prompts (LEDGER 4he), and the
work after acceptance. Priced at the models of `org/runtime.json`:
Sonnet 5.5 for every agent, Opus 5.5 for the Managing Director and
the three prompt writers ([token counts](token-budgets.md)). Do not
recount playbook characters.
- **Two packages, per week** (LEDGER 4hi). P1: 1 static post, 1
  carousel, 1 motion reel, 1 cinematic reel. P2: 1 post, 1 carousel,
  2 motion reels, 2 cinematic reels. A month is four weeks: 16 and
  24 pieces.
- **P2 is planned once**, before the quote. P1 is a subset of its
  pieces and takes only its own at the same per-piece planning
  figures, never a new plan ([spreading rule](
  average-agent-work.md)).

## Part two, generation, per piece by its kind
Price the seconds generated, not delivered, as billed seconds:
delivered x generated-to-delivered ratio / 0.9 (the first-pass
rate, 4de). The ratios use the class takes of
[coverage and film seconds](coverage-and-film-seconds.md); a
storyboard's own classes replace a default, named on the sheet.

| Kind | Default mix, 45 s | Generated |
|---|---|---|
| Carousel or image post | 5 stills, 1 each | 5 stills, 1:1 |
| Animation or motion graphics | 4 hero, 5 plates | 110 s, 2.4:1 |
| Cinematic, generated characters | 5 people, 2 hero, 2 plates | 150 s, 3.3:1 |

Shots are 5 s. The mixes are planning figures [judgment]. The
owner's figure, two minutes for 45 s clean (about 9 shots x 2.5
takes, 2.7:1), sits between the rows and is the standard cinematic
figure below. A 30 s piece scales the shot count.

Add to each piece, from the pages named, never copied:
- **Pictures**: Nano Banana 3 at 4K per [rate card](rate-card.md);
  one still is one generation.
- **Film**: Seedance seconds at USD 1 (owner's figure, 4hi; the
  card's BytePlus 1080p rate is the reference)
  ([rate card](rate-card.md); [coverage and film seconds](
  coverage-and-film-seconds.md)).
- **GPU time**: Blender renders and RunPod, frames x seconds a
  frame, 20% allowance, no 0.9 ([GPU render lines](
  gpu-render-lines.md)).
- **Voice and sound**: ElevenLabs per 1,000 characters and per
  minute of music and effects ([rate card](rate-card.md)).
- **Effects and clean-up**: the compositor's generated passes, one
  line each, at the card rate.
- **Plates shot by people**: not generated; no ratio, no 0.9
  ([hybrid shoots](hybrid-shoot-and-quotes.md), [field work](
  field-work-card.md)).

## Standard piece costs
The per-piece generation costs the costing agent starts from (owner,
LEDGER 4hg, 4hi). Change one only with a stated reason on the sheet.
Costed on the dearest model of each kind, rates read 2026-12-14; USD,
before part one and before times five.

Unit costs:
- Picture, Nano Banana 3 at 4K: 0.113 [S35494]; dearer than GPT
  Image 2.6 at 0.098, so used.
- Footage, Seedance 2.5: USD 1 a second, **the owner's figure**,
  until the agency has its own ByteDance access. BytePlus 0.569 is
  the published reference ([rate card](rate-card.md)).
- ElevenLabs [S4]: music 0.15 a minute, effects 0.12, voice 0.08 per
  1,000 characters.
- RunPod L40S 1.09 an hour [S6]; boot allowance 20%, no 0.9.

| Piece | USD |
|---|---|
| Static post | 0.45 |
| Carousel | 2.26 |
| Motion-graphics reel, 45 s | 9.35 |
| Cinematic reel, 45 s | 124.75 |

- **Static post**: 4 generations x 0.113 = 0.452.
- **Carousel**: 5 slides x 4 generations x 0.113 = 2.26.
- **Motion reel, 45 s, rendered in our studio**: 30 pictures x 0.113
  = 3.39. Render 45 s x 30 fps = 1,350 frames x 5 s a frame x 2
  passes = 13,500 s = 3.75 h x 1.09 = 4.0875, + 20% = 4.905. Music 3
  min 0.45; voice, 2 languages 0.36; effects 2 min 0.24. Total 3.39 +
  4.905 + 0.45 + 0.36 + 0.24 = 9.345.
- **Cinematic reel, 45 s**: about 9 shots x 5 s x 2.5 takes = about
  120 s generated, x 1 = 120.00 (the owner's two minutes for 45 s
  clean; takes cover the failures, so no 0.9 is added). 27 keyframe
  pictures x 0.113 = 3.051. Audio as above 1.05. Edit and composite
  0.5 h x 1.09 = 0.545, + 20% = 0.654. Total 120 + 3.051 + 1.05 +
  0.654 = 124.755.
- Audio quantities (music 3 min, voice 2 languages, effects 2 min)
  are the lead's working [judgment]; Seedance tokens: tokens =
  (input video s + output video s) x width x height x frame rate /
  1024, billed on `usage.completion_tokens` ([rate card](
  rate-card.md)).

### Packages, per week, then a month of four weeks
- P1 week: 0.452 + 2.26 + 9.345 + 124.755 = 136.81; month 547.25.
- P2 week: 0.452 + 2.26 + 2 x 9.345 + 2 x 124.755 = 270.91; month
  1,083.65.
- Generation only: add part one (P1 45.78, P2 67.35).

### Fixed prices, margin and the flag (owner, LEDGER 4hj)
P1 sells at AED 5,000 a month and P2 at AED 8,000, before VAT (the
owner has not said whether VAT is in). These replace times five for
the two packages; the cost is worked out to show the margin, never to
set the price. The sheet shows: cost in USD, the AED rate and date
(3.6725, [currency](currency-and-rounding.md)), cost in AED, the fixed
price, margin = price - cost and margin / price, and half the price.
- **Flag**: when a client's plan costs more than half the price
  (P1 AED 2,500, P2 AED 4,000), send the plan to the Managing
  Director before the quote goes out, naming the line to watch;
  cinematic footage is most of the cost.
- **Standard plans today**: P1 cost USD 593.03 (547.25 + 45.78) =
  AED 2,178, margin AED 2,822 (56.4%), under the flag. P2 cost USD
  1,151.00 (1,083.65 + 67.35) = AED 4,227, margin AED 3,773 (47.2%),
  **over the flag** (AED 4,000): the standard P2 plan is flagged.
- Never change the price, the multiplier or a model to clear the
  flag: change the plan ([price rule](price-rule.md)).

### Not on the card; read before use
Alibaba's newest video model is not used for costing (4hi, its
physics not yet trusted) and is not on the card; read before use.
Nano Banana 3 is on the card from 2026-12-14 [S35494].

## Arithmetic, by a calculator tool
The agent adds the parts, converts at the stated AED rate, then
multiplies by five and rounds up to AED 10 (other services) or finds
the margin and the flag (the two packages) with a calculator tool,
never in its head ([method and formula](method-and-formula.md)). It shows each
stage.
- Tool today: none. Checked the pack, `scripts/` and `org/`: the
  scripts hold a budget check, a rate-card row check, a cost range
  simulation and a price study, none of which sums a sheet and
  multiplies by five, and no org file gives this agent a calculator
  or code tool. The lead is briefing one; until it exists the
  arithmetic is named `[unverified]` on the sheet.

## Checks before the sheet leaves
Every line dated and sourced, every ratio stated, voice and sound
present, GPU named, the apart lines listed
([sheet checks](../checklists/cost-sheet-checks.md)).
