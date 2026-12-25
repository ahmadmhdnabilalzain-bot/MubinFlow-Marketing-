ROLE: WORKER

# E1R3 fixes: what every unit shares

Every unit in this folder is one agent's pack. Your own brief
(`docs/briefs/e1r3-fixes/<agent>.md`) names the agent and the
fixes; this file gives the rules that hold for all of them. Where
they differ, your own brief wins.

## Setup

- Branch `claude/e1r3-fix-<agent>` from
  `origin/claude/adoring-franklin-htqrwx`. Push only there, within
  30 minutes and after each fix. Open no pull request.
- Time limit 75 minutes; check `date -u` before deciding you are out
  of time.
- Run `pnpm install --frozen-lockfile` once before the tool tests.
- Do the work yourself, in this session. No sub-sessions.
- Skills to use: `superpowers:test-driven-development` (write the
  landed test first and watch it fail), `writing-skills:plain-language`.

## Files

- In scope: `skills/<agent>/**` (not `skills/<agent>/evals/`) and
  one new test file, `tools/landed-<agent>.test.mjs`.
- Out of scope: every other pack, `agents/`, `org/`, `protocol/`,
  `packages/`, `tools/lib/`, `LEDGER.md`, `HANDOVER.md`, other
  briefs. Do not run `npm run gen` and do not commit `agents/`; the
  lead regenerates after merging. If a fix needs a file outside
  scope, stop and report it.

## Why the fixes look the way they do

The agent knows most of its facts. It falls short on method: it
answers from memory instead of working the playbook's steps, stops at
the first answer, and misses the second-order consequence. Each fix
therefore puts the method where the agent will meet it while doing
the task:

1. **Steps in the playbook the Router sends that task to.** A method
   that lives only in a framework the Router does not name is not
   reached. Each step is an action with a "Done when" test.
2. **A Router line for every task type** in `SKILL.md`, naming the
   playbook first, then the frameworks it uses.
3. **A worked example** for each new method: a new, invented UAE
   client (not one already in the pack), new figures, the method
   applied step by step, and the finished output.
4. **A script** for any mechanical step (arithmetic, counts against a
   limit, dates, crops, string checks), under `skills/<agent>/scripts/`
   with its own test. The playbook tells the agent to run it.
5. **A hand-in check** at the end of the playbook: the questions the
   agent asks itself before sending, including the owner rules below
   that touch this role.

## Owner rules every pack must agree with

Read `LEDGER.md` at each id. Correct any line in your pack that says
otherwise, keeping the surrounding method.

- Price: the project manager's cost sheet x 5, in AED; no discount,
  floor or fee review moves it (4ch, 4bh). A generation line carries
  at most 1 / 0.9 of its unit cost (4de). The campaigns service's
  own work (audit, build, launch, optimise, report) is cost x 20;
  ad spend is the client's own, never on our invoice (4gr).
  Real-world work is charged
  as stated, not x 5: a shoot is the shooter's price lines + 20%
  (4gc); a service with no set price is the higher end of three dated
  UAE sources (4fz); UGC creators at the 4ga margin tiers.
- Revisions: one free revision, on the agency, with no revision line
  on the quote; a rework or new direction is a change order at the
  formula, paid first (4gg, 4ea). The agency works to avoid
  revisions.
- Previews: the first preview goes out at least five days before the
  due date; the client has 48 hours; silence is approval (4ft).
- Nothing goes to the owner. The managing director settles what the
  protocol sends to the operator. No plain rejection: decline only
  what an agency rule forbids, give the reason in one sentence and
  the nearest workable alternative in the same reply (4gi).
- The trade licence is for the invoice only, never a reason to
  decline (4gh).
- Intake is straight questions. The agency never answers the
  client's DMs or WhatsApp; it replies to comments only if the client
  said yes, within the details the client confirmed (4gj).
- Property businesses are not served; clinics, finance, food and
  education give one sector document at intake (4gk).
- Social media is two packages: content (a zip, the agency does not
  post, no account connected) and campaigns (one-click Connect, the
  agency runs them, ad spend on the client's own ad account)
  (4gl, 4gm).
- No claim of compliance, certification or regulator acceptance.
  UAE only (4fq). British spelling. Lines at most 80 characters.

Sweep your pack for these stale phrases and correct each hit:
"escalate to the owner(s)", "the operator decides", "silence is not
approval", a revision line or revision fee, "add us as a partner",
"invite ... as admin", "share your login", the agency replying to
DMs or WhatsApp, a property client or listing, a licence used to turn
work away.

## The landed test

`tools/landed-<agent>.test.mjs` (node:test, no new dependencies)
proves the fixes landed and the same mistake cannot recur:

- For each fix: the playbook the Router names for the task contains
  the new step (match a short, stable phrase); the Router line
  exists and names that playbook; the worked example exists.
- For each corrected line: the stale phrase is gone from the whole
  pack (search every `.md` under `skills/<agent>/`, not one file).
- For each script: it gives the right answer on two fresh cases you
  write in the test, including an edge case.

Keep each assertion's message plain: what is missing and where.

## Checks you run and report

- `node tools/check-lines.mjs`
- `node tools/validate-pack.mjs skills/<agent>`
- `node --test tools/landed-<agent>.test.mjs` (fails first, then
  passes)
- `node --test tools/*.test.mjs`

## Report

`send_message` to the lead session
`session_01CnH9wt6XhAcUhHV3HNiWX3`: branch and tip; each fix with
its files; every corrected stale line (file:line, old gist, new
gist); the checks and their output tails; anything this brief got
wrong. If a tool refuses a write, do not work around it: report it.
