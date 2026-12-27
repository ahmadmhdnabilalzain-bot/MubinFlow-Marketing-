ROLE: WORKER

# w-step2-wrap: close step 2 of the closed loops (LEDGER 5ef)

Your message names your share, branch, start head and list. This file
holds what every share has in common. Read
`docs/briefs/attachments/lean-rules.md` first and follow it.

## Goal

Every talk between agents comes back by itself, ends confirmed, tells
the Account Manager when it is held, buys nothing twice, and a manager's
change reaches the maker. The scope is FROZEN: close your list, stop. A
new find goes in your report. It is mended now only when it is money, a
wrong thing reaching a client, or a talk that ends silently; tell the
lead before you widen anything.

## Rules of the talks (decided; do not reopen)

- Work goes on only when the talk is confirmed AND no ruling says no:
  `goesOn()` in `tools/lib/talk-state.mjs`. A confirmation is in the
  agent's own words; code never fills it in. An answer with no letter
  or digit is no answer.
- Three rounds, then the manager; two in a live client chat. A silent
  side, or an answer that breaks or throws, is an unanswered ask: asked
  again at 10 minutes, 1, 6 and 12 hours, then every 6. The Account
  Manager is told once. Only that order waits.
- "Does not stand" is lifted only by the manager's own words taking it
  back; never by silence, a release or a late yes. No manager lifts a
  hard rule.
- After "does not stand" the maker gets the manager's words whole AND
  the refused work. One more make of a page or text; a second only on
  the manager's own no having seen it. With two repairs spent, a ruling
  still gives that one (2+1+1). Pictures and films: two paid makes, ever.
- Unchanged work never passes as changed. Files differ but the look
  does not = "cannot say" = held, manager told.
- A late confirmation buys nothing. Accepted answers are kept per order
  by a print of the whole request; refused, empty or broken ones never.
- A client's yes counts for the version they were shown.
- Nothing about a piece leaves while a talk about that piece is open; a
  notice of a delay goes at once; other matters go on.
- One door files a held row (`tools/lib/talk-row.mjs`), one clock wakes
  it: no second of either. No home for a row = it fails aloud.
- An agent is addressed only as the seat that is really asked.
- No test is loosened, skipped or put aside. What is replaced is
  deleted in the same commit.

## Working rules

- Set up: fetch your branch by name, check it out, `pnpm install
  --frozen-lockfile`. Never fetch with a depth.
- Push only your branch; no pull request; `[skip ci]` in each message;
  commit and push at least every 30 minutes. No force-push.
- No paid call, no real model, no picture. Tools tests:
  `ANTHROPIC_BASE_URL=http://127.0.0.1:9 NO_PROXY=127.0.0.1 node
  tools/tmp.mjs --tsx node --test <files>`; silent rows also with
  `TALK_CLOCK=1`. Never run `packages/host-prod/tests/six-orders.test.ts`
  on a head without commit 7eaf52c2.
- Split a long suite into parts and run them side by side, without
  overloading the machine. A red counts as "old" only when you ran it
  on the base and it is red there too.
- Tests rewrite tracked files (`jobs/`, `spend/`, `org/monitor/`,
  `docs/verification/w-s-silence-run.txt`): restore them, never commit
  them, and never delete by wildcard.
- Old work is shut: no branch, commit or session from before 25 December
  2026, 00:45 UTC that is not on `main` is read, merged or picked from.
- The repository is public: no notes on weaknesses in files or commit
  messages. Those go in your report.
- Only the branches your message names are merged into yours.

## Report

By `send_message` to `session_01PsTmpzu15od9Xm98LvY44S`: first when the
branch stands and the first test has run; then at each pushed head worth
reading; last when the list is closed. Each says the head, what is
proven by which test with its numbers, reds by name with cause, what is
not done. Say "not checked" where it is so.
