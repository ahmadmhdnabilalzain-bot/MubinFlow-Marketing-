ROLE: WORKER

Standards: docs/standards/judge-standards.md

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

# Unit: code-made social post, carousel and story templates (LEDGER 4nt, 4nm)

## Scope
There is no code-made picture template for social posts, carousels
or stories today. Build them: a template system that lays out a
client's brand kit, imagery and copy into feed posts (1:1, 4:5),
carousels (cover, inner, closing slides) and stories (9:16, 3
frames), EN and AR, several distinct families per sector so no two
clients look like recolours. Wire it into the existing piece-make
stills route (`packages/piece-make`) so the social chain uses it.
References: the social rivals' shown work in
`org/visual-evidence.json`.
Out of scope: package-plan, spec-cost, beat-gate logic (only call
them); app, kit, emails.

## Bar (LEDGER 4ns, 4nt, 4nu, 4nv)
Every output you touch must end at or above every reference of its
kind in `org/visual-evidence.json` (pictures in
`lab/w-visual-evidence/shots/`), on every aspect: copy, imagery,
type, colour, layout, motion, icons, texture, templates, menus,
interaction, forms, Arabic, speed, phone. Think as the senior art
director of the best reference, not as a beginner. Use the pictures
in `lab/w-visual-audit/shots/` as the before state and re-render with
the scripts in `lab/w-visual-audit/`. The lead sends you the audit
notes for your outputs by message. Pictures for samples: no cap
(4nv); make them through the metered image route (Nano Banana) in an
INT job folder of your own with {"capUsd": 100} as a runaway guard;
made-up people and businesses only. Produce side-by-side pictures
(before, after, best references) per output, phone and desktop where
it applies, English and Arabic; claim nothing, write "for lead
review". If the floor gate of w-floor-all is merged when you finish,
run it on your outputs and file the verdicts.
