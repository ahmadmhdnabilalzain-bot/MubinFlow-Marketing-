# Open talk: the walk through the real orchestrator

Unpaid: the real tool host and orchestrator, the in-memory store, the
agents played by a script (the runner's stand-in). No model was called,
so this shows the moves and the gates, not what a real agent would say.

Case: an agent opens one talk with two colleagues; one colleague asks on;
the one that colleague asks puts a question back to the first asker (a
ring); nobody is moved by hand.

Run: `TALK_PROOF=<file> npx vitest run tests/marketing/services/talk-walk`
in `packages/marketing`, 25 December 2026. Output:

```
client-onboarding -> creative-director [confirmed]: client-onboarding ask, 
creative-director answer, client-onboarding confirm
project-manager -> client-onboarding [confirmed]: project-manager ask, 
client-onboarding answer, project-manager confirm
client-onboarding -> marketing-strategist [confirmed]: client-onboarding ask, 
marketing-strategist answer, client-onboarding confirm
marketing-strategist -> project-manager [confirmed]: marketing-strategist 
ask, project-manager answer, marketing-strategist confirm
runs: 14
hold: null
```
