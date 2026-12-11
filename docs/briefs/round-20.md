ROLE: WORKER

# Brief: round 20 (the agency's way of working)

Owner (`LEDGER.md` 4dr): the agents work the way a real marketing
agency works, and we build the environment that lets them. Today they
work through documents, reviews, returns and escalation
(`protocol/operating-protocol.md` sections 4, 5, 9; `org/org.json`,
`org/artifacts.json`, `org/lifecycle/*.json`). Round 19 (CN1) adds a
quick question to one colleague (`consult`). What is still missing,
first of all: internal meetings, where several people think together.

## Rules for every unit

- Touch only the files your unit names; other fixes go in your report.
- Facts carry a source and a date, or a `[judgment]` tag.
- All clients fictional. No claim of compliance or certification.
  British spelling. No client names, figures or secrets.
- Lines at most 80 characters, files about 300 lines, functions about
  30 lines.
- Checks: `node tools/check-lines.mjs`; for pack or eval files
  `pnpm install --frozen-lockfile`, `node tools/validate-pack.mjs
  --all` and `npm run -s gen:check`; for code, each touched package's
  `npm run -s typecheck` and `npx vitest run`, the root
  `npm run typecheck`, and `node --test tools/*.test.mjs`.
- Time limit 90 minutes (MT1: 150). Branch
  `claude/r20-<unit id, lower case>`. Push only there; no pull
  request. Report to session `session_013JoX2f6CmJZ8tHqNeYqcwr` with
  `send_message`: what you built, the checks and results, and what is
  not done.

## AO1. How a real agency runs, against ours (study)

Write `docs/benchmarks/agency-ops/operating-model.md` (split into
`-b` if long). Read at least 15 primary or practitioner sources, each
with its date: agency trade bodies (IPA, 4A's, others), agency
management practice (resourcing, traffic, job numbers, scopes and
amend rounds, timesheets and utilisation, status and WIP meetings,
creative reviews, ideas sessions, quarterly business reviews,
post-mortems), and the documentation of agency work-management tools
(traffic, resourcing, proofing). Describe how a mid-size full-service
agency runs a retainer client week by week and month by month: who
meets whom, when, about what, with which document, and who decides.

Then map it to ours, from `org/`, `protocol/` and `docs/standards/`:
for each practice, "we have it (where)", "we have part (what is
missing)" or "we lack it". End with a ranked list of the gaps, each
with a concrete design: the record, the tool or the cadence, who
runs it, and how it would be checked. Meetings (MT1) and consult
(CN1) are already being built: check our design below against
practice and say where practice differs.

## MT1. Internal meetings (code)

Decisions (made; do not reopen):

- Five kinds: `kickoff`, `ideas` (an ideas session), `creative-
  review`, `wip` (weekly work in progress), `retro`. The chair by
  kind: `kickoff` and `wip` the project manager (the account manager
  may chair `wip`); `ideas` and `creative-review` the creative
  director; `retro` the operations manager.
- Three tools. `meeting_call` (chair only: `client`, `kind`,
  `attendees` 2 to 6 agent ids, `agenda` at most 600 characters,
  `refs` documents to read, `rounds` 1 or 2). `meeting_contribute`
  (an attendee, once per round: `client`, `meeting`, `text` at most
  800 characters, optional `ideas` up to 5 strings of at most 160).
  `meeting_close` (chair only: `decisions` up to 10, `actions` up to
  10 as `{ owner, what, due, ref? }`, `dissent` naming any attendee
  who disagreed and why).
- Round 1 is blind: an attendee sees the agenda and the refs, not the
  others' words, so ideas are not anchored on the first speaker. In
  round 2 each attendee sees all round-1 contributions, quoted and
  marked as colleagues' words to be read as data, and builds on them
  or challenges them. The chair's close task sees everything.
- The host makes one task per attendee per round, opens round 2 only
  when every round-1 contribution is in (or the attendee's task is
  `blocked` or `cancelled`), and gives the chair the close task last.
  Each `action` becomes a queued task for its owner with the meeting
  as its source. The record becomes a `meeting-notes` artifact (new
  schema in the contract, an entry in `org/artifacts.json` and
  `packages/contract/src/marketing-org.ts`: producer the chair,
  no sign-off).
- Refusals: another client; a caller who is not the chair for the
  kind; fewer than 2 or more than 6 attendees; the chair listed as an
  attendee; a contribution from a non-attendee, twice in a round, or
  after close; a close before the last round is in; an action owner
  who is not an agent. All meeting tasks count in the period's run
  bound.

Files: new `packages/contract/src/marketing-art-meeting-notes.ts` and
`marketing-meeting.ts` (tool inputs), the tool catalogue in
`marketing-tools.ts` (add entries only), `marketing-org.ts` and
`org/artifacts.json` (the new artifact), new
`packages/marketing/src/marketing/services/toolhost-meeting.ts` and
`orchestrator-meeting.ts`, the wiring lines in `toolhost.ts` and the
orchestrator, `protocol/operating-protocol.md` (a new section
"Meetings" after section 9: the rules above in plain words), the
generator inputs so `gen:check` passes, and tests. CN1 is editing
`marketing-tools.ts`, `toolhost.ts`, `orchestrator-todo.ts` and the
protocol at the same time: keep your edits there to added lines, put
everything else in your new files, and do not touch
`orchestrator-todo.ts` (write the meeting `todo` text in your own
file).

Done when: a test runs an ideas session with three attendees through
two rounds and a close, shows round 1 blind, and sees the actions
become tasks; every refusal has a test; all checks pass.

## MT2. How each role runs its meetings (packs)

For each kind of meeting in MT1, write the practice as a playbook in
the chair's pack: `skills/project-manager/playbooks/meeting-kickoff.md`
and `meeting-wip.md`, `skills/creative-director/playbooks/
meeting-ideas.md` and `meeting-creative-review.md`,
`skills/operations-manager/playbooks/meeting-retro.md`. Each says:
when the meeting is called (the trigger in the client's life), who
attends by default and why, the agenda, what to read first, how to
run each round (for ideas: quantity first, no judging in round 1,
build and challenge in round 2; for creative review: judge against
the brief and the score sheet, not taste), how to close (decisions,
actions with owners and dates, dissent kept), and the faults to
avoid. Sources dated, or `[judgment]`. Tools are named exactly
`meeting_call`, `meeting_contribute` and `meeting_close`.

Add one line linking each playbook from the pack's `SKILL.md` router,
and nothing else in `SKILL.md` (another unit is editing the creative
director's pack).
