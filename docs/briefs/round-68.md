ROLE: WORKER

# Round 68: packs that transfer, tests they have not seen

Owner direction: the live test only confirms what the build already
proves (`LEDGER.md` 4eu, 4ex, 4ey). A stretch scenario whose answer is
already worked in the pack measures recall, not craft. This round
makes each pack teach its method and builds a second set of tests the
pack writers never see. Base `claude/r68-base`. Two kinds of unit.

## Rules for every unit

Clients invented; no client names, figures or secrets; no third-party
franchise as subject. No claim of compliance, certification or
regulator acceptance; never say a person checked anything (4er); the
client releases (4a). Lines at most 80 characters, files about 300
lines, British spelling. No paid calls. Firecrawl has no credits: use
`node tools/web.mjs` for any page, one request a second, robots obeyed.
Time limit 2 hours. Report to the lead with send_message.

## F: fix and generalise packs (branch named in your start message)

Files: only `skills/<agent>/` and `evals/<agent>/` for the agents in
your start message. Your start message also lists the faults a fresh
reader found; it is part of this brief.
1. Fix every listed fault in the file named, or say why it is wrong.
2. Where a worked example reproduces a stretch scenario's client and
   figures, rewrite it for a different invented client, different
   figures and a different trap, keeping every step of the method, so
   the pack teaches how, not the answer. Keep a short "method" line at
   each step that a reader can apply to new numbers.
3. Where a rubric figure disagrees with the pack, work out which is
   right from the pack's method and the dated rate card, fix the wrong
   one, and say which in the report.
4. Do not edit `scenarios-stretch.md`. Do not add new scenarios.
Checks: `node tools/validate-pack.mjs skills/<agent>` for each agent,
`node tools/check-lines.mjs`, `node --test tools/*.test.mjs`, and
`npm run gen` with no diff left uncommitted. Push to your branch only.

## H: write held-out scenarios (nothing pushed)

For each agent in your start message, write five new scenarios H1 to
H5 at the level of that agent's `evals/<agent>/scenarios-stretch.md`
(read it for the level and form) and a rubric for them in the same
form as `rubric-stretch.md` (0 to 3, what a 3 contains, with figures
worked out by you). Each must use a different invented client, sector,
figures and trap from every stretch scenario and every example in the
pack; skim `skills/<agent>/examples/` and the stretch set to be sure.
Each tests the pack's method on inputs it has not seen: at least one
needs Arabic judgement, one money arithmetic, one a refusal, one a
deadline that does not fit. Do not read the rest of the pack.
Change no file, commit nothing, push nothing. Send the scenarios and
rubric for each agent to the lead in one send_message each (under
60 KB), headed with the agent name.
