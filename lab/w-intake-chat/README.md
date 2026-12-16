# Intake chat: proofs and live runs (LEDGER 4lm, 4lq, 4ls, 4kg)

Rework of 16 Dec 2026 after the owner's 4lq (agent converses freely,
cold reviewer gate), 4ls (scenario upgrade or new), site types and
uploads. The first version (fixed field list, Gemini live run) was
dropped; git history keeps it.

## What the code now holds (and nothing more)

- Floor: contact, language, site (an address or `none`). Nothing else
  is required by code; the agent writes the draft brief in its own
  headings.
- Scenario from the site fact: address = `upgrade` (the survey runs,
  its facts reach the agent), `none` = `new` (no survey).
- Hand-over: the account-manager agent reads the brief cold (no chat)
  and says enough yes/no with gaps; a no sends the gaps back to the
  intake agent as a notice and it asks in its own words; a yes is
  recorded for one brief version and one scenario; any later change of
  the brief or the site fact voids it. The client then confirms; only
  then is the intake signed.
- Uploads: files are kept, read by the intake reader and shown to the
  agent as data.
- Pack guidance (not code): `skills/client-onboarding/library/discovery/`
  (index, upgrade, new site, site types) and the standard legal pages in
  `skills/web-developer/library/legal/`.

## Proofs

- `faults-chat.txt`: 11 planted faults in the chat gates, each fails at
  least one test (`plant.py`).
- `faults-gate.txt`: 8 planted faults in the visual-flow intake gate
  (`plant-gate.py`).
- `fault-signup.txt`, `fault-web.txt` (from the first version, still
  valid: the signup service check; confirm without the gate).

## Live runs (runner + sdkSession, Sonnet agent and reviewer)

`live-run.ts <profile>` plays the chat against a hidden-profile client
(`profiles.ts`, a separate Haiku model) and scores how many hidden facts
reach the signed brief. Four profiles: e-commerce new (products.csv and
two drawn product images uploaded), law firm upgrade (real public UAE
site), salon new with bookings, portfolio new.

- `live/ecommerce-new/`: run stopped at the 0.40 USD guard after 9
  agent calls and 6 client turns: total 0.603 USD (agent and reviewer
  0.596, about 0.066 a call, nearly all of it the agent's own prompt
  read again on each turn). Not scored. The talk is good: the agent
  read its discovery pack files, read the uploads back, and the client
  surfaced delivery areas, minimum order, cut-off, payment, domain,
  Ramadan menu and photo quality when asked. No other runs were made:
  one run costs more than the 0.40 limit.

## After the lean prompts (w-knowledge-access, merged 16 Dec)

`intake-agents.ts` now uses the lean system prompt, the role file and
`knowledge_search`; its tool subset is named `intake-chat`
(`INTAKE_CHAT_TOOLSET`, `INTAKE_CHAT_TOOLS`: knowledge_search, read,
grep, and `reply` or `verdict`; no tool-host tools, the survey is run
by the chat's code). Offline test: `packages/runner/tests/
intake-agents.test.ts` (fault: `fault-runner.txt`). The remaining three
live runs wait for the tool-subset change and the lead's go.
