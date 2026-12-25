# Closed loop, share A (hand-over): live walk

26 December 2026, unpaid. Real host on PostgreSQL (in process), the real
orchestrator, tool host and runner; only the model is a scripted
stand-in. One order from a signed-off brief, client approvals given,
walked until nothing more runs.

`agents/` was regenerated (`npm run gen:agents`) for this walk and not
committed. With the committed `agents/` files the runner refuses
`talk_close` ("not one of your tools") and nothing is confirmed: they
must be regenerated at integration.

`withhold`: the copywriter never confirms. `ask-back`: the first
receiver asks a question, the maker answers, the receiver confirms.

```
## confirm
documents: 22; tasks: 69; runs: 69; failed runs: 0
hand-overs: 81; confirmed: 81; short hand-over tasks: 19 (19 done)
tasks not done: none
receivers given a short task: 19
delivery hold: none, delivery may go
## ask-back
social-media-manager talk_close
{"client":"demo-bakery","talk":"9a5318b8-e59c-4c9b-8742-97259b33784c","s
ettled":false,"words":"Which version do I build from?"} -> accepted
client-onboarding consult_answer
{"client":"demo-bakery","consult":"9a5318b8-e59c-4c9b-8742-97259b33784c"
,"answer":"Version 1 as signed."} -> accepted
documents: 22; tasks: 70; runs: 71; failed runs: 0
hand-overs: 81; confirmed: 81; short hand-over tasks: 19 (19 done)
tasks not done: none
receivers given a short task: 19
asked-back talk (confirmed): social-media-manager ask "Is
client-brief@1 received and usable?" | client-onboarding answer
"client-onboarding hands you client-brief@1." | social-media-manager
again "Which version do I build from?" | client-onboarding answer
"Version 1 as signed." | social-media-manag
delivery hold: none, delivery may go
## withhold
documents: 16; tasks: 53; runs: 53; failed runs: 0
hand-overs: 67; confirmed: 60; short hand-over tasks: 19 (18 done)
tasks not done: copywriter/assessment-copy/blocked/no-progress,
copywriter/consult/blocked/no-progress
receivers given a short task: 19
delivery hold: not delivered: 7 talk(s) not confirmed:
235e719e-a3b3-4c16-8202-9791054cac82 (copywriter with
marketing-strategist, waits for copywriter);
31f831f4-6b2d-48e4-8134-f231825a830c (copywriter with
creative-director, waits for copywriter);
4d959229-0a11-45d5-8064-898d1e662995 (copywriter w
```
