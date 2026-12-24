# Two-part costing

Use on every sheet (owner, LEDGER 4hg). The cost of making is two
parts added, in USD. Pricing is parked (4qq, 4qy): the sheet holds no
price, margin or flag, and the owner sets amounts once the actual cost
is known. The rest of the pack holds the detail; this file is the
order of work. Read to its end.

## Part one, the agents' work
Copy the stored month figure of the package from
[agent work](average-agent-work.md): P1 USD 45.10, P2 75.81, the
agents' talk from understanding the business to the proposal and its
sign-off, down to the final generation prompts (LEDGER 4he), and the
work after acceptance. The stored figures price the Managing Director
and the three prompt writers on Opus 5.6 and every other agent on
Sonnet 5.6; `org/runtime.json` now also puts the Account Manager,
Client Onboarding and the Creative Director on Opus (4lf, 4na), so
they are understated: say so on the sheet ([token counts](
token-budgets.md)). Do not recount playbook characters.
- **Two packages, per month** (LEDGER 4hi, 4wn). P1: 4 static
  posts, 4 carousels, 4 motion reels, 4 cinematic reels = 16 pieces.
  P2: 6 static posts, 8 carousels and 16 videos = 30 pieces; the
  client picks the videos, 8 motion and 8 cinematic by default.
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
- **Film**: Happy Wan 1080p seconds at USD 0.20, the dearer of the
  two allowed models (4hi, 4pa; Muse is USD 0.08 at 720p)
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
before part one.

Unit costs:
- Picture, Nano Banana 3 at 4K: 0.133 on fal, the only route (4pc);
  Google's own list, 0.113 [S35494], is what the examples below use.
- Footage, Happy Wan at 1080p: USD 0.20 a second, the dearer of the
  two allowed models (4pa), read from fal's page
  on 2026-12-18 ([rate card](rate-card.md)).
- ElevenLabs [S4]: music 0.15 a minute, effects 0.12, voice 0.08 per
  1,000 characters.
- RunPod L40S 1.09 an hour [S6]; boot allowance 20%, no 0.9.

| Piece | USD |
|---|---|
| Static post | 0.45 |
| Carousel | 2.26 |
| Motion-graphics reel, 45 s | 9.35 |
| Cinematic reel, 45 s | 28.76 |

- **Static post**: 4 generations x 0.113 = 0.452.
- **Carousel**: 5 slides x 4 generations x 0.113 = 2.26.
- **Motion reel, 45 s, rendered in our studio**: 30 pictures x 0.113
  = 3.39. Render 45 s x 30 fps = 1,350 frames x 5 s a frame x 2
  passes = 13,500 s = 3.75 h x 1.09 = 4.0875, + 20% = 4.905. Music 3
  min 0.45; voice, 2 languages 0.36; effects 2 min 0.24. Total 3.39 +
  4.905 + 0.45 + 0.36 + 0.24 = 9.345.
- **Cinematic reel, 45 s**: about 9 shots x 5 s x 2.5 takes = about
  120 s generated, x 0.20 = 24.00 (Happy Wan 1080p; the owner's two
  minutes for 45 s clean; takes cover the failures, so no 0.9 is
  added). 27 keyframe pictures x 0.113 = 3.051. Audio as above 1.05.
  Edit and composite 0.5 h x 1.09 = 0.545, + 20% = 0.654. Total 24 +
  3.051 + 1.05 + 0.654 = 28.755.
- Audio quantities (music 3 min, voice 2 languages, effects 2 min)
  are the lead's working [judgment]; film is billed by the second
  at the allowed models' rates ([rate card](rate-card.md)). No generated
  music goes into a client piece until the plan that covers agency use
  is in place; the music line stays as the cost once it is.

### Packages, a month
- P1: 4 x (0.452 + 2.26 + 9.345 + 28.755) = 4 x 40.812 = 163.25.
- P2, default 8 and 8: 6 x 0.452 + 8 x 2.26 + 8 x 9.345 + 8 x
  28.755 = 2.712 + 18.08 + 74.76 + 230.04 = 325.59.
- P2, other splits: each motion reel swapped for a cinematic one adds
  28.755 - 9.345 = 19.41. All 16 videos motion: 20.792 + 16 x 9.345
  = 170.31. All cinematic: 20.792 + 16 x 28.755 = 480.87. Part one
  also moves a little with the split (batch size); re-run it.
- Add part one (P1 45.10, P2 75.81).

### No price, no margin, no flag (LEDGER 4qq, 4qy)
The standard plans' cost today, in USD: P1 208.35 (163.25 + 45.10) and
P2 401.40 (325.59 + 75.81, the default video split). Cinematic footage
is still the largest line (230.04 of P2's generation) and the one to
watch. The sheet shows cost in USD, the rate
card date and the lines; the owner sets what the client pays. Never change a
model or a pass rate to bring a cost down: change the plan ([price
rule](price-rule.md)).

### Not on the card; read before use
Alibaba's newest video model is not used for costing (4hi, its
physics not yet trusted) and is not on the card; read before use.
Nano Banana 3 is on the card from 2026-12-14 [S35494].

## Arithmetic, by a calculator tool
The agent adds the parts with a calculator tool, never in its head ([method and
formula](method-and-formula.md)). It shows each
stage.
- Tool today: none. Checked the pack, `scripts/` and `org/`: the
  scripts hold a budget check, a rate-card row check and a cost range
  simulation, none of which sums a whole sheet, and no org file gives this agent
  a calculator
  or code tool. The lead is briefing one; until it exists the
  arithmetic is named `[unverified]` on the sheet.

## Checks before the sheet leaves
Every line dated and sourced, every ratio stated, voice and sound
present, GPU named, the apart lines listed
([sheet checks](../checklists/cost-sheet-checks.md)).
