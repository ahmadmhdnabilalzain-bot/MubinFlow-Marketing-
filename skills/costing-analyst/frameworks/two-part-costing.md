# Two-part costing

Use on every quote (owner, LEDGER 4hg). The price is two parts added,
then times five (4ch). The rest of the pack holds the detail; this
file is the order of work. Read to its end.

## Part one, the agents' work
Copy the stored figures from
[agent work](average-agent-work.md): the agents' talk from
understanding the business to the proposal and its sign-off, down to
the final generation prompts (LEDGER 4he). They are priced at the
models of `org/runtime.json`: Sonnet 5.5 for every agent, Opus 5.5
for the Managing Director and the agents that write the final
generation prompt ([token counts](token-budgets.md)). Do not
recount playbook characters.
- Agent work of a package = base + each piece x its planning
  figure (video, carousel; a static post takes the carousel's).
- **The largest package is planned once.** The smaller packages are
  subsets of its pieces: a smaller package takes the base and only
  its own pieces at the same figures, never a new plan.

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
owner's example, two minutes for 45 s clean (120 s, 2.7:1), sits
between the rows and is the standard cinematic figure below. A 30 s
piece scales the shot count.

Add to each piece, from the pages named, never copied:
- **Pictures**: units and credits per [rate card](rate-card.md),
  "Higgsfield"; one still is one generation.
- **Film**: Seedance seconds at the card rate, BytePlus 1080p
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
LEDGER 4hg). Change one only with a stated reason on the sheet.
Rates are the card's, read 2026-12-14; USD, before part one and
before times five.

Shared unit costs:
- Picture, GPT Image 2.6, 2 credits at USD 0.0492 = 0.098 on Plus
  monthly [S3]. The 2 credits are `[unverified]` for today
  ([rate card](rate-card.md)).
- Music 0.15 a minute, effects 0.12, voice 0.08 per 1,000
  characters, about a minute [S4]: voice 0.75 min = 0.06; music 0.75
  min = 0.1125; effects 0.5 min = 0.06; the three = 0.2325.
- One Gemini film read, 45 s: 0.042 [S5][S8].
- RunPod L40S 1.09 an hour [S6].

| Piece | Lines | USD |
|---|---|---|
| Static post | 4 x 0.098 | 0.39 |
| Carousel | 5 slides x 3 x 0.098 | 1.47 |
| Motion-graphics reel, 45 s | see below | 2.53 |
| Cinematic reel, 45 s | see below | 77.27 |

**Motion-graphics reel, 45 s, rendered in our studio.** GPU: 45 s x
30 fps = 1,350 frames x 2 s = 2,700 s = 0.75 h x 1.09 = 0.8175, +
20% boot = 0.981, two passes = 1.962 [S6]. Three supporting
pictures 0.294. Voice, music, effects 0.2325. One read 0.042.
Total 1.962 + 0.294 + 0.2325 + 0.042 = 2.53 (about 2.5).

**Cinematic reel, 45 s.** Seedance 2.5 at 1080p, 120 generated s
x 0.569 / 0.9 = 75.87 [S35493]. Six character or reference
pictures 0.588. Voice, music, effects 0.2325. Edit and composite
0.5 h of L40S 0.545. One read 0.042. Total 75.87 + 0.588 + 0.2325 +
0.545 + 0.042 = 77.27 (about 77.3). Seedance is billed by tokens:
tokens = (input video s + output video s) x width x height x frame
rate / 1024; the response's `usage.completion_tokens` governs the
actual bill.

### Packages, per week; a month is 4.33 weeks
- P1: 1 post, 1 carousel, 1 reel. P2: 1 post, 1 carousel, 2 reels.
  P3: 1 post, 2 carousels, 2 reels.
- The reel kind is the plan's. Generation only; add part one, then
  times five.

| Package | Motion reels, week / month | Cinematic, week / month |
|---|---|---|
| P1 | 4.39 / 19.01 | 79.13 / 342.65 |
| P2 | 6.92 / 29.97 | 156.41 / 677.25 |
| P3 | 8.39 / 36.33 | 157.88 / 683.61 |

Week = post 0.39 + carousels x 1.47 + reels x the reel; month = week
x 4.33.

### Not on the card; read before use
Alibaba's newest video model and Nano Banana 3 are not on the rate
card. Read their price pages and date the lines before either
enters a sheet.

## Arithmetic, by a calculator tool
The agent adds the parts, converts at the stated AED rate, multiplies
by five and rounds up to AED 10 with a calculator tool, never in its
head ([method and formula](method-and-formula.md)). It shows each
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
