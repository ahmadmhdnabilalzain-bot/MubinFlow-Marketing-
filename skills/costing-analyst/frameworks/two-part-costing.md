# Two-part costing

Use on every quote (owner, LEDGER 4hg). The price is two parts added,
then times five (4ch). The rest of the pack holds the detail; this
file is the order of work. Read to its end.

## Part one, the agents' work
Copy the stored figure per package from
[agent work average](average-agent-work.md): the agents' talk to
reach the quote and to make the package, priced at the models of
`org/runtime.json` (Sonnet 5.5 for every agent; Opus 5.5 for the
Managing Director and the agents that write the final generation
prompt, [token
counts](token-budgets.md)). Do not recount playbook characters.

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

Shots are 5 s. The mixes are planning figures [judgment]; the
owner's example, two minutes for 45 s clean, sits between the
animation and cinematic rows. A 30 s piece scales the shot count.

Add to each piece, from the pages named, never copied:
- **Pictures**: units and credits per
  [rate card](rate-card.md), "Higgsfield"; one still is one
  generation, /0.9.
- **Film**: Seedance seconds at the card rate
  ([coverage and film seconds](coverage-and-film-seconds.md)).
- **GPU time**: Blender renders and RunPod, frames x seconds a
  frame, 20% allowance, no 0.9
  ([GPU render lines](gpu-render-lines.md)).
- **Voice and sound**: ElevenLabs per 1,000 characters and per
  minute of music and effects ([rate card](rate-card.md),
  "ElevenLabs").
- **Effects and clean-up**: the compositor's generated passes, one
  line each, at the card rate.
- **Plates shot by people**: not generated; no ratio, no 0.9
  ([hybrid shoots](hybrid-shoot-and-quotes.md), field work on the
  [field-work card](field-work-card.md)).

## Worked, a 45 s cinematic piece, rates of 2026-12-14
- Generated 5 x (5 x 4 + 2 x 3 + 2 x 2) = 150 s; billed 150 / 0.9 =
  166.67 s; Seedance 1080p at USD 0.6518 = USD 108.63 [S2].
- Voice 750 characters x 0.08 / 1,000 / 0.9 = USD 0.067; music 0.75
  min x 0.15 = 0.1125; effects 0.75 x 0.12 = 0.09 [S4].
- Part two before GPU and effects: USD 108.90. Part one: USD 0.88.
  The sum and the times five are the calculator's, below.

## Arithmetic, by a calculator tool
The agent adds the parts, converts at the stated AED rate, multiplies
by five and rounds up to AED 10 with a calculator tool, never in its
head ([method and formula](method-and-formula.md)). It shows each
stage.
- Tool today: none. Checked the pack, `scripts/` and `org/`: the
  scripts hold a budget check, a rate-card row check, a cost range
  simulation and a price study, none of which sums a sheet and
  multiplies by five, and no org file gives this agent a calculator
  or code tool. The lead must supply one before the rule can be
  followed; until then an `[unverified]` arithmetic is named on the
  sheet.

## Checks before the sheet leaves
Every line dated and sourced, every ratio stated, voice and sound
present, GPU named, the apart lines listed
([sheet checks](../checklists/cost-sheet-checks.md)).
