# Live run and proofs: the intake chat (LEDGER 4lm steps 1 to 3, 4kg)

Run on 16 Dec 2026.

## What the live run was

- The real chat loop (`packages/marketing/.../intake-chat*.ts`), the real
  survey (`survey.ts`) of a real public site, `https://frenchbakery.cafe/`
  (read only, 12 pages of 193, no social network touched), and the real
  gate checker (`tools/lib/intake-gate.mjs`).
- The agent and an invented client ("Mariam", made-up business, owner of
  that site for the exercise only) were models called through the metered
  gateway (`tools/lib/usage.mjs`, internal job `INT-intake-chat`, cap
  0.50 USD in `jobs/internal/INT-intake-chat/order-file/cap.json`, every
  call in its `usage.jsonl`).
- Not Sonnet: this container has no Anthropic key and the gateway meters
  no Anthropic host. The agent was `gemini-4-carbon`, the client
  `gemini-3.8-flash`, both through the Gemini relay. The agent's pack
  text was not given: the prompt in `intake-chat-agent.ts` only.

## Files

- `live/transcript.md`: the chat, 14 client turns.
- `live/signed-intake.json`: the output, the client brief with the website
  study attached; `signedIntakeProblems` returns `[]`.
- `live/chat-state.json`: the chat's record as the store held it.
- `live/first-attempt-transcript.md`: a first run that stopped because
  the model spent its output limit thinking (empty reply); the loop
  refused the turn loudly (`agent-refused`) and kept the chat. The second
  run set a thinking budget and retries a refused turn once with
  `resume`.
- `live/visual-flow-init.txt`: `visual-flow.mjs init` with this intake
  (opened), and without one, or with a missing stand-in (refused).
- Cost: 41 calls in two runs, USD 0.262 of the 0.50 cap.

## What the run showed

- The survey found 193 pages, one language, 11 legal pages, 4 linked
  accounts; the agent asked about languages, keep or replace text, who
  drafts the legal pages and the accounts, in the client's words, one
  question a turn. With no special need the legal answer went to the
  default (`agency-standard`), recorded with source `default`.
- The hand-over gate held: ready only when every required field was
  answered and every finding that asks had been put and answered.
- Weakness for the lead: the code can check that a finding was put and the
  client replied, not that the reply settled it. Here the agent closed the
  "accounts" finding on "I will check on that". Agents decide content
  (4le); a reviewer step would have to catch this.
- `signedAt` equals `clientConfirmedAt` because the in-memory host's
  clock stands still; a real host's clock moves.

## Planted faults (each: plant, record the failure, remove, pass)

- `faults-chat.txt`: seven faults in the chat's gates, each fails at
  least one test of `intake-chat.test.ts`.
- `faults-gate.txt`: five faults in the visual-flow intake gate.
- `fault-signup.txt`: the service not validated at sign-up.
- `fault-web.txt`: confirm without ready, caught by the web test.
- Repeat: `python3 lab/w-intake-chat/plant.py` and `plant-gate.py`.
