ROLE: WORKER

# CAP-SCENE-CHAT: the client can talk to a 3D scene from the job page

Read docs/briefs/w-cap-build.md first; its rules and its done-when
apply. Your unit is row cap12 rv-scene-chat (website). cap-web-bake
wired the host route: act sceneSay on jobAct, the server action, the
change guard first, turns kept in the scene-chat collection, and a
confirmed request counts as one of the two rounds
(apps/web/tests/scene-say.test.ts). What is missing:

1. A form on the job page (and the client thread entry) that calls
   sceneSay, in English and Arabic. Arabic lines come from the
   client-arabic store (org/client-arabic, clientLine()), never typed
   into code (LEDGER 4me); until the group passes the gate, English
   shows.
2. The agent behind it is a real seat through the door (the same pool
   prefix as the maker, 4vc), not the recorded stand-in, when the
   session can make the call. Keep the stand-in for tests only.
3. Walk it on a 390 px phone, in English and Arabic, with Playwright:
   ask a change, confirm it, see the round count go down, and see a
   signed-out user redirected.

Close the row with proof only if all three hold. Branch
`claude/cap-scene-chat`. Time limit 120 minutes.

Report to the lead with send_message as the kickoff says: rows
closed or open with the failing condition, proof files, checks run
with results, and spend.
