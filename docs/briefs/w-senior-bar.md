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

Time limit: 6 hours.

# Unit: agents think and check as seniors, not beginners (LEDGER 4nt)

## Why
The owner: our agents think like beginners. Our sample card page was
a plain list with default buttons. Every agent that makes or reviews
visual work must think as the senior practitioners the owner's
reference list shows, and reject beginner-level work, its own first.

## Do
1. In `skills/taste`, add a reference-first routine (one file, linked
   from `SKILL.md` and `routine.md`): before making, name the
   references of the piece's kind from `org/reference-floor.json`
   (another worker, w-floor-all, is creating it; if absent, read the
   rival files in `org/*-rivals.json`) and what makes each look
   premium; before hand-off, put the draft beside them and list where
   it falls short; never hand off while any point is below. Add a
   "beginner tells" list for visual work: plain stacked lists, default
   type and buttons, no imagery or art direction, centred everything,
   weak hierarchy, a big QR or form as the hero, stock layouts, lack
   of motion where the references have it. British spelling, UAE only.
2. Link it from every pack of an agent that makes or reviews visual
   work: graphic-designer, logo-designer, business-kit-designer,
   creative-director, web-developer, social-media-manager,
   quality-reviewer, motion-design, compositor, colourist, cro-
   specialist, generation-specialist. Edit the source packs in
   `skills/`, then `npm run gen` (agents are generated; never edit
   `agents/*/agent.md` by hand).
3. Evals in `evals/<pack>/` for at least graphic-designer,
   business-kit-designer, creative-director and quality-reviewer:
   cases where a beginner-level draft (describe it in words, such as
   our old card: name, title, outlined text buttons, a plain contact
   list, a big QR) must be refused with the tells named, and a case
   where the agent must name its references before starting.
4. `node tools/validate-pack.mjs skills/<pack>` passes for each pack
   you change; a test fails if a visual agent's pack does not link
   the routine.
5. Live run: run the quality-reviewer and graphic-designer agents
   (Claude only, through the existing runner or
   `tools/lib/claude-ask.mjs`) on our old card page picture
   `lab/w-brand-beat/shots/card-en-390.png`; file their answers; they
   must refuse it with reasons.

Out of scope: the floor gate code and `org/reference-floor.json`
(w-floor-all), card design (w-card-redesign).
