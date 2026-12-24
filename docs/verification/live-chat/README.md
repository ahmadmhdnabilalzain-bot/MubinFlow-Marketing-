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

The day-later picture was taken in a second run over the same folder
with the server's clock moved on 24 hours.

Seen in the pictures and not yet right: after the answer, the client's
mid-turn "are you there?" and the status lines stay below it, out of
time order. A second order was not walked here (the sample client has
one order); the history it would open with is tested in
`packages/marketing/tests/intake-chat-history.test.ts`.

Real agent turn times (`apps/web/scripts/live-chat-measure.ts`): first
turn 19.0 s, replies 28.8 s and 25.7 s, one model call each; the
"are you there?" judge 4.2 to 4.5 s.
