ROLE: WORKER

# Brief: element library units (LEDGER 4tl)

From the lead session session_01CnH9worjd2ZkRvrkfhLwFb. One brief
for LIB-1 to LIB-10 and LIB-12; your start message names your unit.

## Goal

Our own element library, broader than HorizonX's shelf and of a
higher finish. The makers draw on it to tailor each client's design.
It is never sold or offered as a pack or template (4tj, 4tl).

## Read first

- `docs/plan/element-library.md`: sections 4 (made-by path), 5 (the
  six checks), 6 (your unit's file set) and 8 (decisions).
- `org/element-library.json` and `tools/lib/element-library.mjs`
  (LIB-0): the catalogue, its records and the status command.
- `LEDGER.md` 4sd to 4tl, chiefly 4sf, 4sg, 4sh, 4sz, 4tj, 4tk, 4tl.

## Done when

1. A first batch of 10 elements made through the made-by path, each
   with a catalogue record in `org/element-library/<kind>.json`,
   checks run, reported to the lead before you go on (proves the
   path). Then continue to the unit target.
2. Every element passes ui-bans, record, not-copied, responsive and
   arabic; quality stands at "ready to judge" (judging is held,
   4sm). An element that fails is fixed or dropped, never counted.
3. `node tools/element-library.mjs status` shows your kind's count.
4. `node tools/check-ui-bans.mjs` reports 0 new breaches;
   `node tools/check-lines.mjs` passes; `node --test
   tools/element-library.test.mjs` and your package's tests pass.
5. A live proof filed in `docs/verification/w-<unit>.txt`: the
   commands run, the outputs, the gateway spend from usage.jsonl.

## In scope / out of scope

In: only your unit's files from plan section 6 and your own record
file `org/element-library/<kind>.json`. Out: every other file. If you
need a change elsewhere, stop and report it.

## Decisions already made

- Pictures (orbs, glass, chrome, textures) only from Nano Banana 3
  through the usage gateway (`runFalOp`); never a raw fal or Gemini
  call, never a stock photo. No Arabic in images or prompts (4mn).
- No code-drawn decorative 3D; no hand-drawn SVG art over 28 px.
- WebGL: pause off screen, DPR cap 2, reduced-motion fallback.
- No input from a rival capture; HorizonX is a bar, never a source.
- No game assets, courses, newsletter or labs (4tk). No Figma or
  ChatGPT plug-ins (4ti).
- Sound: code-made synthesis or the gateway sound model only.
- Finish is never traded for count.
- Lines at most 80 characters; files under about 300 lines;
  functions under about 30. British spelling. UAE only.

## Guideline checklist (4tn)

Your report answers each line with the file or test that proves it.
A batch that breaks one is not counted.

- Made-by path is the approved one for your kind (plan section 4);
  3D models: gateway picture, image-to-3D through the gateway,
  Blender clean-up. Never code-drawn primitive shapes.
- Finish at the HorizonX bar: real materials, bevels, light, depth;
  nothing reads as a toy or a placeholder.
- Every object touches its base (ground-contact test).
- ui-bans (4sh, `docs/standards/ui-bans*.md`), artwork rules (4sf),
  Nano Banana 3 only (4sg), no Arabic in pictures or prompts (4mn).
- Logo, card and SEO bans where your kind touches them (4ta, 4tb,
  4tc).
- A screenshot sheet of the batch is sent to the lead with the
  report; the lead looks before you continue.

## Spend and time

Gateway spend cap: USD 3 per unit unless your start message says
otherwise; estimate before each paid run. Report at the first batch
and then every 10 elements or every hour, whichever comes first.

## Branch and report

Push only to `claude/w-<unit>` (for example `claude/w-lib-3a`),
merged with `claude/keen-hawking-l3f8cw` first. Open no pull request.
Send the report to the lead session with send_message: commit, checks
run and their output, count passed, spend, gaps named.
