# Step 2: the last lists of a silent agent, shared out

Read `0-common.md` first. Base: the newest `claude/adoring-rubin-ijyjx6`;
branch `claude/w-z2-<your part>`. Push after each mend, not at the end;
merge the base before each push. Your message names your part.

The rule: a seat that gives no answer, a refused key and a held draft are no
answer and no try. The error goes on as thrown to the machine that keeps the
clock; nothing is counted, nobody is replaced, no default is made of it, the
client's words stay kept. The team has ONE row after the third silence (at
once for a refused key), closed by the answer. The pattern stands, never
write a second one: `isSilence`, `accountFault`, `noTry`, `unlessSilent` in
`tools/lib/seat-silence.mjs`; `quieted`, `quietDue`, `unanswered`, `refused`
in `packages/worker-service/src/search-quiet.ts`; `chat-silence.ts` in
packages/marketing for chats; `council-round.ts` for councils.

## Part catch-marketing

Every `catch` and `.catch(` on a road to a seat in `packages/marketing/src`
and `packages/runner/src`. One table: file:line, seat, what a silence, a
refused key and a hold do there; right or mended. Mend each true fault, test
first. No seat: file reads, ffmpeg, a platform's own answers.

## Part catch-hosts

The same for `packages/worker-service/src` and `packages/host-prod/src`,
without `social-script*.ts`, `social-order.ts` and `jobs.ts` (another worker
mends those now). Then the guard: extend
`tools/order-port-silence.test.mjs` (or one test beside
`packages/host-prod/tests/greedy-reader.test.ts`) so that a catch round a
seat call in the four packages that turns the error into a value is red
unless it stands in a list with its reason. Plant one of each: red.

## Part two-rules

1. Every row subject filed with `marketingHeldAlarm`, `marketingStandingRow`
   or `fileMatter` and closed with `marketingHeldOver` or `clearMatter`: a
   list of subject, filers, closers. Where two rules file or close the same
   subject, a row can close and open under its own feet and the clock that
   hands it up never reaches a person. Mend each, test first: a row closes
   only by the rule that filed it (the pattern is in `order-net.ts`).
2. `tests/journeys/ads-launch.test.ts`: a step slot slips by one. Find the
   cause to the line, and mend the program or the rig, whichever is wrong.
