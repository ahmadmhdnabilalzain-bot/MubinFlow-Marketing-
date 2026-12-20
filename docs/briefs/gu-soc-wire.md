ROLE: WORKER

# gu-soc-wire: the social content pieces joined into the real order

Goal: the merged social units work in production, not only in their
own tests. Rulings: 4fq UAE only; 4ro no prices shown or stored; 4uo
no replies or ads in this service; 4sm model steps may be recorded
stand-ins in tests.

Join:
1. intake chat: the host passes the `social` port (packages/marketing
   services/intake-chat-social.ts, deps.social) for organic-social
   orders, reading and writing the form record's answers through the
   records door (packages/host-prod/src/social-form.ts).
2. profile study: host-prod gets the dependency on the ig-study
   package; a ports adapter around studyAccount/buildProfileReport
   for packages/host-prod/src/study-order.ts; the order step enqueued
   after the form is filed; apps/web/src/app/client/study/page.tsx
   linked from the client order page and showing the report when done.
3. the form: the once-only write gets a compare-and-set (two
   simultaneous submits: one wins, one gets already-filed); the start
   page picks the client's social order by service id (add the service
   id to OrderView where it is built, if missing).
4. tests/journeys/social-content.test.ts runs end to end with these.

Files: packages/host-prod/src/* and tests for the joins,
packages/host-prod/package.json, apps/web client pages and server data
for the study and start/social, the OrderView type and its builder,
tests/journeys/social-content.test.ts. Not: packages/marketing intake
chat itself, ig-study internals, any ads package, org/workflow-gaps.json.

Checks: vitest in host-prod and apps/web (the touched tests),
tests/journeys/social-content.test.ts, typecheck of host-prod and web,
node tools/check-lines.mjs.
Live proof (4kg): one paid social order from form to first set,
through the production records door (in-process PostgreSQL as
gu-social-form did), with the chat, form, study and first set; filed
at docs/verification/gu-soc-wire.txt.

Branch `claude/gu-soc-wire`, based on `claude/magical-wright-yhgtbn`;
push there only; no pull request. Time limit 90 minutes. Report by
send_message to the lead: files, tests, proof, and row edits.
