# Live chat: browser walk (LEDGER 5bz)

Run: `cd apps/web && npx tsx scripts/live-chat-walk.ts <folder>`.
The real application, an invented bakery, a stand-in agent slowed to
135 seconds; no model call. Times in `walk.txt`.

- 2: seen and writing, at once
- 4: "are you there?" answered mid-turn from the true step
- 6: the same talk on a phone, Arabic page
- 7: server killed mid-turn
- 9, 10: after the restart the turn finishes and is shown
- 11: the same talk a simulated day later, phone

- 10: the status lines are gone and "are you there?" sits where it
  was said
- 10b: a second order of the same client, its own talk, told what was
  said before

The day-later step moves the server's clock on 24 hours.

A hung agent: `npx tsx scripts/live-chat-hang.ts <folder>`; the
stand-in never answers three times. Times in `hang.txt`.

- 12: three turns stopped after three silent minutes each, then the one
  honest line (668 s)
- 13: the next try answers (795 s); the waiting lines are gone

Picture 12 also shows the waiting sign still on between tries; that was
fixed afterwards (`apps/web/tests/chat-desk-turns.test.ts`).

The server gone: `npx tsx scripts/live-chat-offline.ts <folder>`.
Times in `offline.txt`.

- 14: the screen says there is no connection, keeps what was sent and
  what is half typed
- 15: back, signed in again, sent by itself and answered
- 16: the team's question and a file kept with the server gone
- 17: the server killed mid-turn: the turn is taken up again
- 18, 19: the confirming word kept, then confirmed with no second press

Real agents in the browser, one made-up client to an approved list:
`NODE_USE_ENV_PROXY=1 tsx scripts/live-chat-proof.ts <folder>`. The
release gate is opened by `MARKETING_TEST_OPEN_RELEASE=1`, which a
production server will not start with. Talk in `real-browser-talk.txt`.

- 20 to 22: the agent opens, "are you there?", a change of mind mid-turn
- 23, 23b: a day later, phone and laptop
- 24 to 26: the list, approved, phone and laptop

`real-desk-talk.txt` is the same desk outside the web app.

Real agent turn times (`apps/web/scripts/live-chat-measure.ts`): first
turn 19.0 s, replies 28.8 s and 25.7 s, one model call each; the
"are you there?" judge 4.2 to 4.5 s.
