# Launch walk (rv W-LAUNCH-WALK), 2026-12-21

Run: `SHOTS=docs/verification/launch-walk npx vitest run
tests/e2e/launch-walk.test.ts` in apps/web. English, 390 px phone, the
real app (next dev) on the stub host: scripted e-mail proof, scripted
intake agent (`MARKETING_CHAT_STANDIN=1`, dev sign-in only), no paid
call, no real order. Result: 5 tests, all pass.

Each walk: sign-up, checkout (service and tier picked), the service's own
chat, first question, answer, brief read back ("We deliver ..."), approve,
confirm, send. Website also opens the build-progress page (six stages,
one current). Pictures: `<service>-<step>.png`.

Faults found and fixed:
1. The whole chat page crashed (no client line order-notes.owes):
   three Arabic groups were imported but never mapped
   (packages/contract marketing-client-groups.ts). Guard test added.
2. Picking any service at checkout landed in the website chat. Now it
   lands in the chat of the service picked (social content: its form).
3. Content (social) chat refused every message until its form was filed,
   with no way to the form. Chat now shows "Set up your content" link;
   the form's saved card links on to the chat.
4. The chat said "website" for every service (start card, "Website
   chat", "Reply in the website chat"). Now names the service.

Left: a base failure in packages/contract marketing-client-arabic.test.ts
("holds the group files", intake-website q.exports missing from the
store) also fails without these changes; named, not fixed.
Not walked: Arabic (out of this slice's brief), preview of a built site
(the stub builds none), edit by chat after delivery (4wd).
