ROLE: WORKER

# w-talk-tools: the website and social tools' talks end on a confirmation

Read `docs/briefs/attachments/lean-rules.md` first and follow it, then
`docs/briefs/w-closed-loop.md` (goal, rule and decisions 1 to 15: they
bind you too). Your message names your share and branch. Start from
`claude/w-closed-loop` at 6e533d8a75. Push only your branch, no pull
request, `[skip ci]`. No paid call. No new sub-session.

## Goal

The owner, 25 December 2026: "there shouldnt be a single case where they
dont finish their conversation without a final confirmation on any matter
they talk to each other with". The shared part is built, with
`loop-review` as the worked pattern. Bring your channels under it. The
channels and their code places: `org/talk-channels.json`.

- **E** `claude/w-talks-e`: `approval-return`, `approval-consult`,
  `rule-read`, `second-read`.
- **F** `claude/w-talks-f`: `copy-review`, `page-review`, `arabic-pass`.
- **G** `claude/w-talks-g`: `concept-judge`, `cards-review`,
  `picture-judge`, `people-judge`, `app-look`.
- **H** `claude/w-talks-h`: `film-seats`, `film-bar`, `stranger-buyer`,
  `direction`, `guide-research`.
- **I** `claude/w-talks-i`: `comment-reading`, `document-sheet`,
  `read-back`, `screen-choice`, `wish-check`.
- **J** `claude/w-talks-j`: `site-return`, `site-legal`, `build-compare`.

## Decisions made

1. Use `settle` and `talkProblems` of `tools/lib/talks.mjs`. Its worker
   is still changing it: do not rewrite it. What you must add there, add
   small and name in your report.
2. The opener confirms with a real act of its own seat; no code writes a
   confirmation. An act the seat performs anyway counts: a judge or
   reviewer that reads the mended work again and passes it has confirmed.
   So reuse the calls that exist; add a call only where the opener never
   looks again, and then one short call for all points of the step.
3. A seat that only answers (it reads, judges, and nothing goes back to
   it) was asked by someone: that one is the opener, and confirms by a
   recorded act on the answer (takes it, or asks again with why). Never
   mark a channel as "no talk" to be rid of it; think one is none, then
   ask the lead with the reason.
4. After three rounds the ruling comes from the manager above both by
   `org/org.json`, by its own seat and its own instructions, never from
   one of the two sides. Openers and answerers are real ids of the
   agents that stay, not words such as "reviewer".
5. The record is saved after every move, where the flow keeps a record on
   disk, so a run that fails goes on where it stopped.
6. The gate is in the flow's real path: while a talk is not confirmed the
   step is not done and nothing of it is delivered. Old records read.
7. Per channel one probe, `tools/talk-probes/<channel>.mjs`, that runs
   the channel's real function, failing first; then `built: true` on your
   row only. Recorded stand-ins of a model answer only what the real seat
   could say.
8. `w-org-23` changes the agents' names in the same tools: touch only the
   lines you need, and write no name of an agent that goes.
9. What you replace, you delete in the same commit. No test is skipped or
   loosened, no size limit raised.

## Checks

The tests of every file you touch and of those that import it,
`node --import tsx --test tools/talk-channels.test.mjs
tools/talks.test.mjs`, `node tools/check-lines.mjs`. Side by side, each
command under ten minutes. Compare any red with the base and say which
is yours. Commit and push at least every 20 minutes.

## If something stops you

If a command is refused by a permission check, do not try it by another
road: report it to the lead and go on with what does not need it.

## Report

To the lead, by `send_message` to `session_013JoX2gufpA9B8Vif9hnGGA`: the
head, each channel with its probe, any model call added to a real run
(which seat, how often), what was deleted, and what is not done.
