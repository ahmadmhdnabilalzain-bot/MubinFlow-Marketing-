ROLE: WORKER

Report to the lead: session_013JoX2eddMELLGbc2YcgGe7 (send_message).
Branch from `claude/keen-hawking-l3f8cw`; push only to the branch in
your start message. No pull request. No sub-sessions.

Lines at most 80 chars, files about 300 lines, functions about 30.
British spelling, UAE only, no compliance or regulator claims, no
client names. Exports in packages start with marketing/Marketing/
MARKETING_. Paid model calls only through `tools/lib/claude-ask.mjs`
or `tools/lib/usage.mjs`, Claude only (LEDGER 4na), no Gemini text.
Every rule you add has a test that fails when the rule breaks: plant
the fault, see it fail, remove it, see it pass, and say so in the
report. File a live run (real tool, realistic case, today) in
`lab/<your-branch-name>/` (LEDGER 4kg).

Checks: `pnpm install --frozen-lockfile`, `pnpm -r typecheck`,
`npx vitest run` in each package changed, `node --test
tools/*.test.mjs`, `npm run -s check:a`, `npm run -s gen:check` (fix:
`npm run gen`), `node tools/check-lines.mjs`.

If the brief is wrong or a needed file is out of scope, stop that
part and say so in the report. Do not ask the owner.
Report: branch and commit, what now works, checks and planted
faults, live run output path, cost, what is left.

Time limit: 3 hours.

# Unit: the floor run converges (LEDGER 4mr, 4mw, 4mq)

## Why
Run 7 of the floor guidelines (lab/lead-floor-guide, run.json,
console7.txt) was held: after 2 rounds back the Opus checker still
refused 132 guidelines (153 in round 1). Read run.json "why" lines.
Most refusals say one cited site does not back the sentence, or its
study did not measure the point ("not checked"). A guideline is now
good only when every site it cites backs it
(`packages/marketing/src/marketing/services/floor-guide-check.ts`),
so one weak citation sinks a sound rule, and the writer cannot fix
a gap in the study by rewording.

## Decisions (made by the lead)
1. Prune in code. After a check, drop from each guideline the sites
   the checker said do not back it. The guideline is good when what
   is left still meets its minimum (general: the contract's
   MARKETING_FLOOR_GENERAL_SITES_MIN; sector: at least 1, and at
   least 2 when the sector has 2 or more sites that could back it,
   as the contract allows). Only guidelines below the minimum after
   pruning go back to the writer. The pruned list is what is filed;
   record each dropped site and the checker's reason in run.json.
2. A refusal about a threshold ("asks for less than the study shows",
   "too loose") is not pruned away: it goes back to the writer with
   the measured numbers, because 4mw says the references are the
   floor and our rule must meet or exceed them.
3. Rounds back: raise MARKETING_FLOOR_ROUNDS_BACK_MAX from 2 to 4
   (Claude runs uncapped, 4nd); keep the guard and rehearsal in step.
4. Kept answers (--parts-dir) must still be reused: pruning is
   deterministic code over kept checker answers, so a resumed run
   asks nothing again.
5. The writer's round-back prompt lists, per refused guideline, the
   sites left and the reasons, and says it may drop the guideline if
   the study cannot back it at the minimum.

## Do
Build 1 to 5 with tests that fail on planted faults (a guideline
with one non-backing site of three is filed with two; one below the
minimum goes back; a threshold refusal goes back; the rehearsal has
a step for pruning). Then rehearse and run offline against the kept
answers of run 7: copy lab/lead-floor-guide to
lab/w-floor-converge/ and run with MF_JOBS_ROOT and --parts-dir
there, so kept answers replay at no cost and only new calls are
paid. Run it live to the end (Claude, uncapped). File console and
run.json. Do not touch lab/lead-floor-guide itself.

## Out of scope
Guide, chart, rules-unit files, packages/domain-connect.

## Done when
The run on your copy files a guideline set (status filed), or is held
with a reason that pruning and 4 rounds could not fix, stated in the
report; checks pass.
