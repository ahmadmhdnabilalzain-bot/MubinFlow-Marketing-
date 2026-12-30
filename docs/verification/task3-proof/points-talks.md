# Owner's orders, sections 2, 3 and 4: points read in the code

Head read: 33bc8ff01. 30 December 2026. No model was reachable. No
product code changed. `skills/` and knowledge work not read (LATER).

## Counts

28 points: 9 DONE, 16 GAP, 2 OWNER, 1 LATER.

Short names: `E` packages/engine/src/marketing, `C`
packages/contract/src, `M` packages/marketing/src/marketing/services,
`R` packages/runner/src, `W` packages/worker-service/src, `H`
packages/host-prod/src, `T` tools/lib.

| Point | Verdict | In one line                               |
|-------|---------|-------------------------------------------|
| 2.1   | OWNER   | one-way readings listed as no talk        |
| 2.2   | GAP     | talks held unconfirmed; old ones released |
| 2.3   | DONE    | the asker's approval closes the talk      |
| 2.4   | GAP     | the client chat cannot open a talk        |
| 2.5   | GAP     | allowance for old one-way records stays   |
| 2.6   | GAP     | step 2's proof on main is not filed       |
| 2.7   | DONE    | merged in two steps, pulls 70 and 71      |
| 3.1   | DONE    | a silent talk comes back by the clock     |
| 3.2   | GAP     | 3 noes to a ruling stop the talk          |
| 3.3   | GAP     | some managers see no brief                |
| 3.4   | GAP     | some rulings go out on Sonnet             |
| 3.5   | DONE    | no payment link while the list is open    |
| 3.6   | OWNER   | reviewer's "later" list never blocks      |
| 3.7   | GAP     | dead study-fee texts remain               |
| 3.8   | DONE    | "later" keeps the line open               |
| 3.9   | DONE    | "does not stand" goes back to the maker   |
| 3.10  | DONE    | maker redoes, asker reads                 |
| 3.11  | DONE    | no shared ask cuts or shortens            |
| 3.12  | GAP     | the list of points is never enforced      |
| 3.13  | GAP     | round counts still end talks              |
| 3.14  | LATER   | knowledge pool, by the owner's word       |
| 3.15  | GAP     | counts that hold a talk for good          |
| 4.1   | DONE    | one list, org/talk-content.json           |
| 4.2   | GAP     | no product code calls its check           |
| 4.3   | GAP     | a matter goes up without its points       |
| 4.4   | GAP     | parts enforced on review points only      |
| 4.5   | GAP     | "more luxurious" is accepted (run)        |
| 4.6   | GAP     | by kind, no trade named, but not wired    |

## Runs

| Set                                   | Result                  |
|---------------------------------------|-------------------------|
| tools talk-*, loops, words, limits    | 1252 pass, 2 fail       |
| marketing talk set, 90 s timeout      | 1087 of 1087            |
| engine, contract                      | 119 of 119, 127 of 127  |
| host-prod, worker-service             | 115 of 115, 179 of 179  |
| runner, arabic-gate, reader-panel     | 42, 26, 7, all pass     |
| signup list doors                     | 26 of 26                |

Two tools tests are red on this head, also when run alone:

- tools/talk-floor-clock.test.mjs:131, rows 0 where 1 is expected.
- tools/talk-ruling-arrives.test.mjs:58, site-return, ENOENT.

At the 5 s default timeout some app talk tests time out under load.

## Proof that a test turns red

Done in a throwaway worktree, one change at a time, then restored.

| Point | Change made                   | Test run          | Red    |
|-------|-------------------------------|-------------------|--------|
| 2.3   | approval no longer confirms   | engine talk set   | 3/119  |
| 3.1   | silent talk never due         | host talks-wake   | 1/2    |
| 3.5   | list reports nothing missing* | signup door-list, |        |
|       |                               | pay-first         | 7/21   |
| 3.8   | "later" accepted as answer    | intake-every-     |        |
|       |                               | service           | 8/24   |
| 3.9   | ruling never due to the maker | talk-stands       | 7/14   |
| 3.10  | the same change as 3.9        | talk-stands       | 7/14   |
| 3.11  | shared ask says "In one line" | talk-full-words   | 1/6    |
| 4.1   | the check returns no holes    | marketing-talk-   |        |
|       |                               | content           | 3/6    |

*`marketingListMissing` returns an empty list at once.

## Each point

### 2.1 Every talk is a loop, never one way (5df)

- Code: org/talk-channels.json, 68 rows (23 app, 45 tools), each with a
  `confirm`; E/talks.ts.
- Test: tools/talk-channels.test.mjs, green in the tools run.
- Against: its `noTalk` list has one-way readings: the second seat
  before a ruling lifts (T/lift-ask.mjs, T/lift-seat.mjs), the second
  reader of a client's words (M/consent-*.ts), yes or no file checks.
- OWNER: may a one-reading check go without a confirmation?

### 2.2 No talk ends without a final confirmation (5df)

- Code: E/talks.ts `marketingTalkConfirm`; M/talks.ts
  `marketingTalkHold`.
- Test: engine and marketing talk sets, green.
- Against: GAP-2 and GAP-7 (held for ever, never confirmed); GAP-3
  (M/talks-before.ts releases old talks by `settledBy`).
- GAP: mend GAP-2, GAP-3, GAP-7.

### 2.3 The asker's approval is the confirmation (5dg)

- Code: E/talk-verdict.ts:245; T/talks.mjs.
- Test: engine talk set; red without it (table above).
- Against: nothing found that asks a further message after a yes.
- DONE.

### 2.4 Talks are open, like a real company (5dg)

- Code: R/tool-rules.ts `consult` on every step; M/toolhost-consult.ts
  refuses only oneself, a person or no agent.
- Test: none says every agent loop may consult.
- Against: R/tool-rules.ts:117 `intake-chat` has no consult.
- GAP-4: add consult, talk_read, talk_close to that loop; test it.

### 2.5 The old way is removed or replaced fully (5dg)

- Code: tools refuse an unnamed call (T/call-name.mjs).
- Test: tools/talk-channels.test.mjs, green.
- Against: E/talks.ts:25, M/talks-before.ts, ports/stored-upgrade.ts:44,
  ports/talk-rule.ts:29, `was`/`settledBy` in C/marketing-consult.ts.
- GAP-3: delete them with their tests. Whether old records live
  anywhere was not checked; deleting live data is the owner's call.

### 2.6 Proof before the merge and again on main

- Against: HANDOVER.md says step 2's proof on main "is running"; no
  filed result was found under docs/verification/.
- GAP: run it on main and file it.

### 2.7 Merge 2 in two steps (5ea)

- Proof: origin/main holds step 1 (pull 70) and step 2 (pull 71,
  97cef1d34). A matter of history: no test.
- DONE.

### 3.1 No "no usable answer" (5dp)

- Code: silence or unreadable: asked again, held, woken by the clock
  (M/talks-wake.ts, H/talks-wake-step.ts, T/talk-manager.mjs).
- Test: host talks-wake; red without it.
- Against: counted holds are GAP-2 and GAP-7 (points 3.2, 3.15).
- DONE.

### 3.2 An agent does not disagree with its manager (5dp)

- Code: C/marketing-rounds.ts "you do not refuse it".
- Test: none for this; a run on E/talks.ts showed the fault: after
  the third "no", a fourth ruling is refused "no ruling is due".
- Against: E/talks.ts:112 `marketingTalkNoDue`; "after a decision,
  disagree becomes a question" lives only in unused `holes()`.
- GAP-2: every question gets an answer; counts only alarm.

### 3.3 The manager has the whole brief and chat history (5dp)

- Code: M/talk-ruler-view.ts (app tasks), T/ruling-case.mjs (tools).
- Test: none for the roads below.
- Against: W/ads-cap-talk.ts:126, W/ads-signature.ts:112,
  H/team-talk.ts:58 give no brief and no client words.
- GAP-5: send brief, client words and work on each; test each.

### 3.4 Managers decide on the higher model (5dh)

- Code: C/ruling.ts; T/ruling-model.mjs.
- Test: tools/talk-ruling-model, runner ruling-door: green, but
  neither covers the two roads below.
- Against: an app consult ruling runs as a task never marked as a
  ruling; H/model-ask.ts:184 sends the seat's own model.
- GAP-6: mark the ruler's task; `marketingModelNow` in `decideOf`.

### 3.5 The chat cannot end with something missing (5dp)

- Code: M/list-missing.ts:28, M/billing.ts:82,
  packages/signup/src/list-door.ts.
- Test: signup door-list and pay-first; red without it.
- Against: section 6 (payment roads) is another worker's to read.
- DONE.

### 3.6 Nothing assumed, nothing left for later (5dp, 5dv)

- Code: M/intake-lines.ts:171 keeps guesses and unsaid answers open.
- Test: marketing intake-every-service, green.
- Against: R/intake-stages.ts:264, nice-to-haves go to `later`,
  "which never blocks".
- OWNER: may the chat keep wishes beyond the list for later?

### 3.7 Missing: no payment, no link, order on hold (5dp, 5dq)

- Code: as 3.5.
- Test: as 3.5.
- Against: study-fee texts with no caller: client_invoice.json:65 in
  org/client-arabic/records, messages_ar_signup.checkout.json:131,
  and the comment at H/operator.ts:3.
- GAP-8: delete them and remake the Arabic records.

### 3.8 "Later": saved, on hold, told to come back (5dp)

- Code: M/intake-lines.ts:64; R/intake-stages.ts:186.
- Test: intake-every-service; red without it.
- Against: nothing found.
- DONE.

### 3.9 A manager's change reaches the maker as a task (5dp)

- Code: E/talk-acts.ts, a line for each app channel.
- Test: marketing talk-stands; red without it.
- Against: nothing found.
- DONE.

### 3.10 The maker does it, the manager checks it (5dg)

- Code: E/talks.ts `marketingTalkFile`, `marketingTalkRead`.
- Test: talk-stands; red without it.
- DONE.

### 3.11 Words arrive whole (5dp)

- Code: C/marketing-consult.ts `said`, only a runaway is refused.
- Test: tools/talk-full-words; red without it.
- Against: searched cuts and "be brief" in talk files: none found. The
  cuts in M/worker-answer.ts are platform answers, not agent talk.
- DONE.

### 3.12 Both sides say all the other needs (5dp)

- Code: org/talk-content.json; see 4.2.
- Test: none sends a thin message through a real road.
- GAP-1.

### 3.13 Three rounds only as an alarm (5dp)

- Code: C/marketing-rounds.ts; E/talks.ts.
- Against: GAP-2, GAP-7. Three unconfirmed answers then the manager is
  5df's own rule. chat-reply goes up after 2, picture-judge and
  intake-watch after 1 (org/talk-channels.json `roundsWhy`).
- GAP: mend GAP-2 and GAP-7. Asked of the owner with 3.15.

### 3.14 Every skill and tool is there

- LATER: knowledge pool, by the owner's word (5dp).

### 3.15 No limit ends or shortens a talk (5ds)

- Code: many-turns mark only alarms (C/marketing-consult.ts:16).
- Test: tools/no-small-limits, green; it does not see the three below.
- Against: E/talks.ts:112 (GAP-2); arabic-gate/src/talks.ts:152, 13
  asks then held (GAP-7); T/talk-ruling.mjs:151, a second question is
  not put to the manager (GAP-7).
- GAP. OWNER: keep the shorter rounds of 3.13 (live chat, two paid
  pictures, intake watch)?

### 4.1 One list of what every message must hold (5dp)

- Code: org/talk-content.json, read by C/marketing-talk-content.ts and
  T/talk-content.mjs.
- Test: contract marketing-talk-content; red without it.
- Against: C/marketing-points.ts:41 repeats the "change" points.
- DONE (the list itself; its use is 4.2).

### 4.2 No conversation goes in without it (5dp)

- Code: T/talk-content.mjs `holes`, `lineHoles`, `fullAsk`;
  C/marketing-talk-content.ts `marketingHoles`.
- Test: only tests call them, so none fails for a real road.
- Against: T/talk-say.mjs `holds()` only writes the points in a prompt.
- GAP-1: one door for every turn on both roads; re-ask with reasons.

### 4.3 An agent tells its manager all needed to decide (5dp)

- Code: kind `matter` in the list; nothing checks it.
- Test: none.
- GAP: GAP-1 and GAP-5.

### 4.4 A manager says exactly what changes, and how (5dp)

- Code: C/marketing-points.ts:41 requires five parts on review points.
- Test: none on a ruling; the point tests were not run for this.
- Against: a ruling is free words.
- GAP-1.

### 4.5 A vague wish is not accepted (5dp)

- Code: `wishes` in the list, read by T/talk-content.mjs only.
- Test: none on a real road. Run: becomes "more luxurious" passes
  `MarketingChange` and `marketingHoles("change")`.
- GAP-1: the wish check in both, and in the schema.

### 4.6 It holds for every craft and case (5dp)

- Code: the list is by kind of message and names no trade.
- Test: as 4.2.
- GAP-1: not wired.
