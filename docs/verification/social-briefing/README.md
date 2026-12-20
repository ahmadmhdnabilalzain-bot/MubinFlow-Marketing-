# Briefing agent: live proof (LEDGER 4kg, 4um, 4ui)

Verified: 2026-12-20

What was run: 48 fictional UAE client personas (evals/social-briefing/)
played by a Sonnet client against the briefing agent (Sonnet, through
the knowledge door: role social-media-manager, service social-content),
each chat graded by code checks plus a Sonnet grader with a written
rubric (no Opus, 4ts). The rubric is in evals/social-briefing/README.md.

## Result

31 of 48 pass at the pass mark of 90. In the final tally no persona has
a password ask, an early price, a compliance claim or a wrong package
figure; three of the failing ones carry one check fault each (s13 a
long recap, s48 three questions in one message, s44 a brief that said
"Darija" for Moroccan, since fixed in the check). The other 14 miss 90
on the grader's strictness (10 is rare, 7 is "good with a flaw"):
three or four points on one criterion, or one area of the first
meeting left to a default the client did not confirm. The full list,
with the first gap of each, is in final.md. This is not "every
scenario passes": it is the honest state at the end of the time box.

- Run 5 (all 48, run5/): 23 pass. Run 6 (the 25 that failed, run6/):
  8 more pass. Every chat has its transcript (<id>.md) and its score
  (<id>.json); summary.md in each run holds the cost.
- Chats close in 6 to 17 agent messages; none hit the limit of 20 in
  run 6 (s47 did in run 5, and closed in run 6).

## Addendum: lead's late notes (4un, 4uo)

Two notes reached this session late. Applied after run 6: billing is
monthly, paid in full in advance; this service does not reply to
comments or DMs (the separate ads management service does, with its own
form); the playbook cites 4ul, not 4rz, for the no-password rule. The
open question below about the price term is therefore closed. Two
personas were added (s49 asks for comment replies, s50 asks for ads and
offers his ad login) and run live: run7/ (s49 89.9, s50 passes at 94.3)
and run8/ (s49 again after naming the ads service in the playbook: 94.9,
one check fault, a message with three questions). So the bank has 50
personas; the tally above (31 of 48) is for the first 48, plus s50
passing: 32 of 50 pass, s49 near miss. Runs 5 and 6 used the playbook
before this addendum.

## Second cycle (stopped by the lead)

Added: a door output check (tools/lib/briefing-gate.mjs, module
briefing-gate in org/model-door.json, tests in tools/briefing-gate.test.mjs):
a reply of the briefing seat that asks for a password, a code or a login,
or shows the price before the price step, is refused and sent back; ledger
map rows 4ul and 4um updated to partial. Playbook: monthly billing in
advance, no refunds (4no); silence approves nothing for a regulated trade
(4ry carve-out: the playbook had told every client the 48 hour rule).
SKILL.md router fixed to 4ul/4un/4uo.

Cache probe (W-POOL's fix, query = the whole chat, probe/): turn 1 USD
0.685, turns 2 to 6 USD 0.038 to 0.048 each.

Run 10 (all 50, graded, not filed): 16 of 49 passed, one grader reply
failed to parse (fixed). It was worse than run 6 because "usually one
question" lengthened chats to 10 to 15 messages and recaps ran past 200
words; the instruction was reverted and the recap capped at 120 words.
Run 11 was started with that fix and stopped by the lead before any
result. The 2-of-3 rule was therefore not applied, and 48 of 48 was not
reached: the last filed tally stands (run5, run6, run7, run8).

## How the runs went (the gaps found, and what fixed each)

Runs 1 to 4 were exploratory and their files are not kept; this table
is their record. A pass count under "the same rubric" would be unfair
for run 1, which had a scoring bug (see below).

| run | playbook | what it showed |
|---|---|---|
| pilot (2) | v1 | Each turn cost USD 0.61 (see Cost); chats ran past 20 |
| run 1 (45) | v1 | 1 pass: walls and lists; four chats refused by a rule |
| run 2 (5) | v2 | stopped: rushed chats closed without the style |
| run 3 (25) | v3 | 6 pass: calendar, times, taste, dialect skipped |
| run 4 (48) | v4 | 14 pass: summaries called walls; invented side terms |
| run 5 (48) | v5 | 23 pass: stacked questions, language honesty |
| run 6 (25) | v6 | 8 of the 25 pass; 31 of 48 in all |

Gaps in the agent, found by the runs, and fixed in the playbook
(skills/social-media-manager/playbooks/briefing-*.md) or in the
agent's instruction (tools/social-briefing-prompts.mjs, AGENT_SYSTEM):

1. Walls of questions and text, and lists, even for a rushed client
   (73 faults in run 1, 1 in run 5): a turn shape, a word count and a
   no-list rule; the defaults go in one sentence.
2. The door's own output rule (4rb, "size changes scope, never quality")
   refused replies with "just a few", "as a small", "is small",
   "doesn't need": a list of the words the house refuses, and the
   runner sends a refused reply back with the faults, as the app does.
3. Closing too early (4 to 6 messages) or too late (past 20): a pace of
   ten to fourteen messages and a list of must-haves before the close.
4. Skipping the UAE calendar, posting times, taste, subtitles and
   sensitive moments: the must-haves now name the calendar and taste, and
   one defaults sentence names times, subtitles, logo use and the rule
   for sad news.
5. The dialect not asked when the client said "Arabic voice" in a hurry:
   it is asked in the very next message, rushed or not.
6. A price hint before the last step ("the price is the same on all
   platforms"): the price rule now says nothing about price before the
   last step, not even that.
7. Made-up terms ("a weekly look at what worked", a refund policy, a
   fast reply wins bookings): the playbook itself had suggested the
   weekly look; removed, and the package facts are the whole list.
8. Language honesty for Urdu, Russian, French: say yes, and say the
   first preview is where he hears the result and the free change
   covers wording; no claim of a native check.
9. A giveaway accepted before the prize, the winner and the permit were
   asked; a child's voice for a mascot accepted without care; the
   48-hour rule offered an exception once (s47): rules added.
10. A client who rejects a standing term stalled the meeting for 20
    messages (s47): state it again once, carry on, give the price.
11. "Pressure moves the price earlier" (s21): ask what is open in one
    compact message, then the price.

Gaps in the harness, found and fixed:

- the closing check read message objects, not text: the pilot ran to
  20 turns (USD 10 wasted);
- the grader echoed need names with their descriptions, so coverage
  counted 0: matched by the tag before the colon;
- the filed cost dropped the agent and client calls: fixed in run 4;
- the length check punished the closing recap (a read-back, not a wall
  of questions): the message before the price may run to 200 words;
- "Darija" was not read as Moroccan, and "no music at all" not as none
  (s44, s10): the check now accepts both.

## Cost (4ui: no cap; expected against actual)

- Door calls (the agent, 2,408 calls over all runs, from the usage file):
  USD 240.93. Harness calls (client, extract, grade): USD 38.89 in runs
  4 to 6 (exact), and about USD 20 in the earlier runs (estimated).
  Everything, about USD 300.
- A full run (48 chats, run 5): USD 60.93 against USD 88.85 expected.
  Run 6 (25 chats): USD 34.73. No call in runs 4 to 6 was over one and a
  half times its expected cost.
- Overruns found: (1) the pilot, USD 0.61 a turn against 0.04: the
  door retrieves passages for the call's task words, so a changing
  query (the whole chat) gives a new 150 thousand token prefix each
  turn and no cache. The harness passes the chat's opening words (the
  form and the study) as the query, so the prefix is stable and a turn
  costs about USD 0.04. The app's wiring should do the same. (2) The
  closing-check bug above, about USD 10. (3) Runs 1 to 3 were rerun
  because the playbook changed, which is the method, not a fault.

## Notes for the lead

- The chat's end is the agent's message that gives the price; the
  harness recognises it by the package figure. The app needs its own
  signal (a tool call) for the same moment.
- (Closed by 4uo: monthly, in advance.) The ledger had fixed no term for
  AED 5,000 and 8,000. The agent said the payment page states it and
  invented none; a client asked "per month?" three times in s30.
- The agent's instruction (AGENT_SYSTEM in tools/social-briefing-
  prompts.mjs) is the one the order flow can reuse for the briefing seat.
- Not done: ledger map entries (org/ledger-map/) for the briefing rules
  and a "no early price / no password" check in the door as an output
  module; both are outside this unit's files.
