ROLE: WORKER

Report to the lead: session_013JoX2eddMELLGbc2YcgGe7 (send_message).
Branch from `claude/keen-hawking-l3f8cw`; push only to the branch in
your start message. No pull request. Time limit: 4 hours.

Read LEDGER 4lm, 4lo, 4lc, 4kg, 4fq, 4kl first. The ledger is what
the owner wants; your job is to make the code do it. Agents decide
content; code enforces order and gates. Every rule you add has a
test that fails when the rule breaks: plant the fault, record the
failure, remove it, see it pass. File proofs and a live run (real
tool, realistic case, same day) in `lab/<branch-name>/`. Paid calls
only through `tools/lib/usage.mjs`, internal job, cap given below.
Lines at most 80 chars, files about 300 lines, functions about 30.
British spelling, UAE only, no compliance or regulator claims, no
client names. Exports in packages start with marketing/Marketing/
MARKETING_.

Checks: `pnpm install --frozen-lockfile`, `pnpm -r typecheck`,
`npx vitest run` in each package changed (apps/web: add
`--exclude "tests/e2e/**"`), `node --test tools/*.test.mjs`,
`npm run -s check:a`, `npm run -s gen:check` (fix: `npm run gen`),
`node tools/check-lines.mjs`, validate-pack for any pack changed.

If the brief is wrong or a needed file is out of scope, stop that
part and say so in the report. Do not ask the owner.
Report: branch and commit, what now works, tests and planted
faults, live run output path, cost, what is left.


# Unit: one shared website knowledge pack, core chosen by code (4lp)

## Why
Read LEDGER 4lp in full. The master web guide (4jg, 4jh), avoid
lists, minimum bar and premium checklist live only inside
`skills/web-developer/checklists/` (master-guide*.md,
anti-patterns*.md, minimum-bar.md and others). The creative director,
copywriter, account manager and every council member on another vendor
never get them. `docs/flow-map/flow.json` shows websiteGuide false for
every role.

## Do
1. Create pack `skills/website-guide` to the pack standard
   (`docs/standards/`, `tools/validate-pack.mjs`): the master guide,
   avoid lists, minimum bar, premium-site checklist, the concept
   lessons (`lab/concept-breadth/lessons.json` and the concept-breadth
   rules), the owner's benchmark. MOVE the shared files from
   web-developer into it (do not copy; one source); web-developer keeps
   build-only craft and lists website-guide. Fix every link and index.
   Register it in `org/packs.json`; add evals in `evals/website-guide`.
2. List website-guide for every role on the website path (read the
   lifecycle rows for website-* artifacts and the council roles: at
   least creative-director, copywriter, web-developer, graphic-designer,
   generation-specialist, account-manager, client-onboarding,
   marketing-strategist). `npm run gen` regenerates agents/*.
3. Core chosen by code: `marketingWebsiteCore({ sector, stage,
   scenario })` (exported from packages/runner, `MARKETING_` naming)
   returns the text of the never/avoid list always, plus the sections
   whose front-matter tags match sector, stage (concepts, pictures,
   build, review) and scenario (new, upgrade). Tags live in the pack
   files' front matter; the function reads them, no hard-coded file
   list. Size ceiling in a test (pick it, say why). It must work for a
   member on any vendor: it returns plain text plus the list of file
   ids it used.
4. `marketingWebsiteCoreProblems(run)`: given a run record (prompt
   text and/or packFilesRead), refuses a website-path run that did not
   carry the core's never list. Test it.
5. Do NOT edit the council code (`packages/marketing/**council*`,
   contract council files): w-council wires your function into every
   member and adds the refusal. Say in your report the exact import.

## Proofs
Planted faults: drop the never list from the core; untag a section;
remove website-guide from creative-director's list; a run with no core.

## Live run
Through the real runner (`packages/runner` createRunner/sdkSession,
no API key needed), ask the creative-director and the copywriter one
question each that only a moved guide file answers (e.g. a minimum-bar
item and an avoid-list item, worded differently from the file). Both
must answer right and cite a website-guide file. Then call
marketingWebsiteCore for a law-firm upgrade at the concept stage and
file its output. Output in `lab/w-website-guide/`. Cap 1.00 USD.
