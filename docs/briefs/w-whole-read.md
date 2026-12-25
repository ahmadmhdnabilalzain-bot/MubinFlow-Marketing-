# Every file has a reason, and every file is read whole

ROLE: WORKER

Branch: the one named in the message that started you. Report to the lead.

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

The owner, 25 December 2026 (LEDGER 5dr): "you can't tell me that, we did
this quick skim ... If skimming doesn't solve your problem, find a solution
to solve it"; "our code is extremely huge and it's full of mistakes and
wrong workflows"; "When we have a clean structure ... things will move
extremely quick."

## Part 1: the map (start now, on the join's head)

1. The real starting points only: the app's pages and routes, the worker's
   task kinds, scheduled runs, what an agent is given (its file, its packs,
   the tools it is told to run), the checks on GitHub. For each of the five
   services, plus sign-in, payment, the client's page and our team's page.
2. From them, everything reached, file by file: imports, files read by
   name, commands run, data loaded, pages an agent is sent to. Followed by
   a tool, not by eye; what it cannot follow is listed and read.
3. `org/file-map.json`, made by the tool: each file, which service or part
   uses it and from which starting point. A file only its own test uses is
   unused.
4. Unused: a list by folder with sizes and what each was for. Nothing is
   deleted by you before the lead has read the list. Knowledge pages, the
   Insurance Brokers and Projects screenshots and the 53-website study are
   never on it; `spend/`, LEDGER and chat history neither.
5. A test: a file with no user fails the build, so none gathers again.

## Part 2: the reading (after the list has gone, on the frozen version)

1. Each remaining file of code, prompt, agent file, setting and template is
   read from its first line to its last by one reader, against every point
   of `docs/owner-orders.md` and LEDGER 5db on: old ways, wrong roads,
   doubled things, limits, promises we do not keep.
2. `org/file-reads.json`: the file, its fingerprint, the reader, the day,
   what was found. A changed file counts as unread. A test fails while a
   file has no record for its present content.
3. A second reader reads again every file that carries a road (chat,
   payment, talks, orders, hand-over) and one in five of the others, not
   seeing the first one's notes. What only they found: the first reader's
   whole share is read again.
4. Findings go to the lead by share; a finding is mended with a test.

## Out

No service or model run, nothing paid. No rebuild of what works.

## Report

Part 1: files and size now, used and unused by folder, what the tool could
not follow. Part 2: files read, findings, unread zero.
