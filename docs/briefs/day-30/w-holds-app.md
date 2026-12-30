ROLE: WORKER

You work in the repository ahmadmhdnabilalzain-bot/MubinFlow-Marketing-
(public). Read CLAUDE.md "Worker" and "Everyone", then this brief only. Do the
work yourself, no sub-sessions, no owner questions. Start: `git fetch origin
claude/w-closed-loop` and branch claude/w-holds-app from it.

THE OWNER'S ORDER (their words): "you need to come up with a list of
requirements that need to be in every conversation, so that no single
conversation goes in without those"; a manager "has to mention exactly what
needs to be changed and how the agent will need to do it"; "You have to
generalize how conversations move between agents"; a manager's reply "has to
be delivered as it is. It cannot be just summarized or limited".

STATE. The list is org/talk-content.json (kinds of message, the points of
each). The asks already name the points in prose (tools/lib/talk-say.mjs
`holds`; marketingAskOf). What is missing is THE REFUSAL: a turn whose points
are missing is filed all the same. Checks exist: tools/lib/talk-content.mjs
(holes, lineHoles, fullAsk) and
packages/contract/src/marketing-talk-content.ts (marketingHoles,
marketingFullAsk). Two concept kinds already use a door; read how first.

GOAL: every turn one AGENT files to another AGENT is refused at the model door
when a point of its kind is missing or is a bare wish; the reasons go back to
the same seat whole, it is asked again, and where it never holds them nothing
is filed: the talk stays open and one team row says who left what out (as for
a silent seat; it spends no round and closes nothing).

DESIGN, decided:
1. The points come as FIELDS beside the words, never as labels inside the
words: the seat answers {"words": "...", <verdict fields it already has>,
"points": {<id>: "..."}}. `words` is delivered as today, uncut. The turn
stores `points` (an optional field on the turn's shape in the contract and
engine; an old turn without it still reads; only the lead's step 1 below adds
it).
2. NOT covered: text addressed to a CLIENT (chat replies, support replies to
the client, notices), a person's words (client, team member), and words of a
stand-in for a person. The rule is for agent to agent. Say in the code, once,
in one line, which roads are the client's.
3. One door per side, used by the shared seat callers, so no channel calls a
model round it. Kinds by move: opening = report; answer = change/answer kind
the channel is about; ruling = decision (with the change list where the work
does not stand); "has it" = the have kind. Take the kinds and routes from the
json; if a move has no kind, add one there with its points and say so.
4. No limit on length, no cutting, no summing up. The number of askings is
ASKINGS/MARKETING_TALK_ASKS as now.
5. A guard test walks org/talk-channels.json: a channel whose seat calls do
not pass the door is red. Plant one to prove it goes red.
6. Stand-ins in tests: teach the shared test kits to give the points
(tools/lib/had-testkit.mjs, talk-probes, packages' kits), so that most tests
change nowhere. A test that hands a turn with no points and expects it filed
is an old way: change its stand-in, never loosen the door or an assertion.

YOUR HALF: THE APP: packages/contract, engine, marketing, worker-service,
runner, arabic-gate, reader-panel, host-prod, domain-connect. FIRST (within 20
minutes) add the optional `points` on the turn in the contract/engine shape
and push it, because the tools half merges it. Two small things on the way:
(a) the arabic-approve talk carries the reviewer's action (what must be
changed, where, to what, how), not only a verdict; (b) a refused card record
files one team row, and a record cites the version it read.

Also running now: claude/w-talk-noend (no limit ends a talk; talk-ruling.mjs,
talks.mjs) and claude/w-ruler-case (rulings see the whole case; ruling asks).
Merge their pushed heads when they appear and settle conflicts by keeping both
behaviours. Never edit files of signup, checkout or the recommendation
document.

RULES: lines at most 80 characters, files about 300; British spelling; what is
replaced is deleted; no skipped or loosened test; no real model or paid call:
run with ANTHROPIC_BASE_URL=http://127.0.0.1:9 HTTPS_PROXY=http://127.0.0.1:9
NO_PROXY=127.0.0.1,localhost for tests (not for git). NEVER run
packages/host-prod/tests/six-orders.test.ts. Never commit lines a test
appended under spend/ or files under jobs/. No client names or secrets in
pushed files. At most 80 characters also in json.
CHECKS before you say done: the whole suites of contract, engine, marketing,
worker-service, arabic-gate, reader-panel and the talk tests of host-prod and
runner; tools tests that read talks; `npm run check:a2`, `check:size`,
`gen:check`; `node tools/check-lines.mjs`; tsc in each touched package; a live
walk with stand-in seats of one real talk where the first answer lacks a
point, is sent back, and the second is filed (put its output in
docs/verification/task3-proof/talk-holds-app.md).
PUSH to claude/w-holds-app only, often, whenever green, each commit's first
line ending [skip ci]. Open no pull request. TIME: 150 minutes; push what is
whole by then. REPORT to the session that made you (send_message, session_id
"@parent"): head, what every road now does, what is not covered and why, test
counts, anything not run. Short.
