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

- Results of 16 Dec (lean prompts merged; Sonnet agent and reviewer,
  Haiku client and scorer; total 1.376 USD of 1.50). Each folder in
  `live/<profile>/` has `transcript.md`, `score.json` (cost per call,
  cache reads, reviewer verdicts), `chat-state.json`; `rescore.json`
  where scored afterwards. No run reached a signed intake: each hit its
  cost guard first (0.40 for the first, 0.25 for the rest, so that the
  four stay under 1.50), so scores are of the draft brief.

| run | hidden facts in the draft brief | cost USD | agent calls | reviewer |
|---|---|---|---|---|
| e-commerce, new | 7 of 8 (missed payment) | 0.467 | 10 | no, 12 gaps |
| law firm, upgrade | 7 of 8 (missed no privacy page) | 0.303 | 7 | not asked |
| salon, new | 8 of 8 | 0.326 | 9 | no, 14 gaps |
| portfolio, new | 6 of 8 (missed videos, seasons) | 0.280 | 8 | no, 13 gaps |

- Cost per turn grows from 0.012 (first turn) to 0.04 to 0.065; cache
  reads are 11k to 25k tokens a call. The growth is output: the agent
  writes 1.2k to 3.4k tokens a turn (long summaries and numbered
  questions), plus the transcript it carries. The loop takes no host
  tools, so the tool-subset change will not lower it.
- The cold reviewer said no every time it was asked, with 12 to 14
  gaps, many of them nitpicks (an exact go-live date, allergen wording,
  flavours). As built it will keep the chat running past a sensible
  hand-over; its prompt needs "enough to write concepts and build",
  not "complete". Not changed here: the lead decides.
- The upgrade run used the real survey of a real UAE law-firm site and
  the agent read `upgrade.md`; the new-site runs read `new-site.md` and
  `site-types.md` (knowledge hits in each `score.json`).

## After the lean prompts (w-knowledge-access, merged 16 Dec)

`intake-agents.ts` now uses the lean system prompt, the role file and
`knowledge_search`; its tool subset is named `intake-chat`
(`INTAKE_CHAT_TOOLSET`, `INTAKE_CHAT_TOOLS`: knowledge_search, read,
grep, and `reply` or `verdict`; no tool-host tools, the survey is run
by the chat's code). Offline test: `packages/runner/tests/
intake-agents.test.ts` (fault: `fault-runner.txt`). 

## Second round (reviewer capped at 3 gaps, short turns), 16 Dec

Spend 0.99 USD of 1.00: reviewer probe 0.18 (two rounds), salon 0.29
(+ about 0.02 for a side-model failure), law firm 0.50.

- `live/reviewer-probe.json` (`reviewer-probe.ts`): the cold reviewer
  gives YES to a sound brief with recorded open items and NO to a brief
  missing, each in turn, the business, the audience, the pages or the
  brand source (5 of 5 after tightening its rule: the first round let
  a missing business and a missing audience through because it guessed
  them from other lines).
- `live/salon-new/`: SIGNED. Reviewer yes at the first ask (6 "later"
  items that did not block). 4 of 8 hidden facts in the signed intake
  (missed bookings, deposit, hours, branch). Shorter turns surface fewer
  facts: the first-round run found 8 of 8 on 0.33 USD but never signed.
- `live/lawfirm-upgrade/`: not signed, stopped by the guard at 0.494
  USD after 13 agent calls (the real survey ran); 8 of 8 hidden facts
  in the draft brief; the reviewer was asked once: NO with 3 blocking
  gaps (and 7 "later"), then the guard stopped the run.
- Turn length (counted by `marketingChatTurnShape`, in
  `score.json` `turnShapes`): salon turns 4 to 8 sentences with 1 to 2
  questions, the read-back 14 sentences. Not enforced by code.
