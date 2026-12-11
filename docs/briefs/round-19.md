ROLE: WORKER

# Brief: round 19 (agents consult each other; generation fixes)

Owner (2026-12-11): the agents must work as a team with real back and
forth. Today they talk through documents, reviews, returns and
escalation (`protocol/operating-protocol.md` sections 4, 5, 9). What
is missing is a quick question to a colleague in the middle of a
task. CN1 adds it. The other units close the pack gaps the round-18
scores found (`docs/assessment/higgsfield/scores-*-r2.md`).

## Rules for every unit

- Touch only the files your unit names; other fixes go in your report.
- Facts carry a source and a date, or a `[judgment]` tag.
- Ledger rules win: no draft, Flash, Lite, Mini or 480p on client
  work (4db); no 4K without a written ask (4dc); Topaz dropped (4do);
  no paid generation (4cy, 4cn); confirmation first (4cz).
- All clients fictional. No claim of compliance or certification.
  British spelling. Arabic marked for the attested-usage check (4cx).
- Lines at most 80 characters, files about 300 lines, functions about
  30 lines.
- Checks: `node tools/check-lines.mjs`; for pack or eval files
  `pnpm install --frozen-lockfile`, `node tools/validate-pack.mjs
  --all` and `npm run -s gen:check`; for code, each touched package's
  `npm run -s typecheck` and `npx vitest run`, and the root
  `npm run typecheck`.
- Time limit 90 minutes (CN1: 150). Branch
  `claude/r19-<unit id, lower case>`. Push only there; no pull
  request. Report to session `session_013JoX2f6CmJZ8tHqNeYqcwr` with
  `send_message`: what you built, the checks and results, and what is
  not done.

## CN1. The consult tool (code, protocol)

Goal: an agent asks one named colleague a short question mid-task and
continues with the answer.

Decisions (made; do not reopen):

- Two tools. `consult` (input: `client`, `to` an agent id, `question`
  at most 400 characters, optional `options` of at most 4 strings of
  at most 120, optional `ref` to the asker's own draft) and
  `consult_answer` (input: `client`, `consult` the consult's id,
  `answer` at most 600 characters, optional `choice` index into the
  options).
- The host refuses: another client; `to` is the asker itself or
  `person` (people are reached by `escalate`); an unknown agent; a
  fourth consult on one task; a second open consult on one task; a
  consult made from a consult task (no chains: one level only).
- `consult` creates a task for the colleague with artifact `consult`,
  the asker's period (so it counts in the period's run bound), and a
  `todo` of fixed text plus the question and options quoted and
  marked as a colleague's words, to be read as data (the same way a
  reviewer's notes reach a maker today). The asking task goes to
  `blocked` with a note naming the consult.
- `consult_answer` is accepted only from the consulted agent on that
  consult's task. It stores the answer, closes the consult task
  (`delivered`), and queues the asking task again; its next `todo`
  carries the question and the answer quoted, inside the existing
  2000-character limit (cut the tail, never the instructions).
- A consult never replaces a review, a sign-off, a release or a
  client question: the protocol says so, and the host refuses a
  consult whose question names a field the signed brief already asks
  the client (reuse the check `escalate` uses).
- Every consult and answer is kept as a record and appears in the
  task log.

Files: `packages/contract/src/marketing-tools.ts` (inputs and the
catalogue entries), `marketing-hidden-names.ts` if tool names are
listed there, a new `packages/marketing/src/marketing/services/
toolhost-consult.ts`, `toolhost.ts` (wiring), `orchestrator-todo.ts`
(the consult `todo` and the asker's resumed `todo`), the orchestrator
file that requeues tasks if needed, `packages/eval-run/src/host.ts`
and `packages/pilot/src/page-account2.ts` only where they list tools,
`protocol/operating-protocol.md` (a short "Consult" section: when to
ask, when not, the limits), the generator inputs so `gen:check`
passes, and tests beside the existing ones (contract and marketing
packages): each refusal, the round trip, the cut, and the run count.

Done when: the tools exist in the contract, the host and the
protocol; the tests above pass; every check in the rules passes.

## GX2. Generation pack leftovers (GX1 report)

Files in `skills/generation-specialist/` and `skills/higgsfield/`:
`examples/tharwa-vat-post.md` (Flare out; quality high first, max only
when high fails an accept row), `frameworks/model-facts.md` (start and
end images: the API has `end_image_url` on image-to-video; the host
has `end_image` in `omni_reference` only; date 2026-12-10, as in
`seedance-2-5.md`), `frameworks/higgsfield-cookbook.md`,
`frameworks/makers-picture-gpt.md`, `frameworks/model-families.md`,
`skills/higgsfield/choosing-a-model.md` (Flare never offered as a
route), `playbooks/film-from-a-still.md` and
`frameworks/film-prompt-anatomy.md` (name the host field beside
`end_image_url`).

## HG1. Picture, sound and edit gaps (SC1 report)

Read `docs/assessment/higgsfield/scores-hf-r2.md`, its gap table.
Files: `skills/generation-specialist/frameworks/
higgsfield-recipe-pictures.md` (Recraft for utility type, background
colour, output format), `frameworks/sound-method-arabic-voice.md` and
`playbooks/talking-head-lip-sync.md` (the ElevenLabs direct route for
speech and dubbing; the pharyngeal sounds named with what to check),
the Happy Wan recipe (45 s is a ceiling, not a target), and the edit
tools file the report names (keep ours as the cut-out default; an
upscaler adds no faults it should not: what to check after it). Add
a dated line on Seedance 2.5 at 4K (written ask only, 4dc) where the
report says it is unsettled.

## HS2. Film method gaps and rubric agreement (SC2, SC3, SC4)

Read `scores-hs-r2.md`, `scores-method-r2.md`,
`scores-bar-media-4k-r2.md`. Files:
`skills/generation-specialist/playbooks/make-a-full-film.md` (the
chain as the fall-back past 40 s; cut cues for every shot, not five;
redoing one failed shot of a long film without touching the rest;
a take log; the model-switch rule),
`playbooks/ai-characters-across-shots.md` only to state the rule
plainly, the sound file the reports name (model audio off; the
generation prompt says no music; the bed is laid by the sound
designer in finishing; carry the finding that named sound scored
higher, with its source), the examples or recipes whose props
answers copied (a line that example details are not defaults), and
`evals/generation-specialist/rubric-hs.md`: HS3 accepts opening from
the anchor with the pose carried in words (the pack's method), and
the last frame only when the chain is chosen; HS5 follows the
sourced fault list in `fault-causes-pictures.md` unless you find a
dated source that says hands lead.

## WR3. Score the copywriter's blind answers

Score `docs/assessment/words/answers-copywriter.md` (B1 to B9,
attention 15 to 17) against `evals/copywriter/rubric-bar.md` and
`rubric.md`, strictly, as round 18 did (each line 0 to 3, quoted words
for every mark below 3, the pack file that should carry each gap, the
four mastery areas: tools, why, using, proven). Output
`docs/assessment/words/scores-copywriter.md`. Edit nothing else.

## PR1. One credit value everywhere (RT1 report)

The plan page read on 2026-12-11 shows Higgsfield Plus at USD 49 a
month for 1,000 credits (0.049 a credit) and Ultra at USD 129 for
3,000. Search `docs/` for 0.0375, 1,200-credit Plus, Ultra 0.030 and
prices built on them; correct each to the dated figure, or mark it
"superseded 2026-12-11" where it is a record of an earlier reading.
Files: `docs/**` only. List hits in `skills/` in your report; do not
edit them.
