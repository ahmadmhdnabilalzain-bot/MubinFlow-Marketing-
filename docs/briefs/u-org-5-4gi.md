# Unit U-org-5: route every operator matter by 4gi

ROLE: WORKER

Lead: session `session_01VEtrwkfRYFBAjnz7SUR8Mg`; report there with
`send_message`. Base: the branch your session starts on. Push only
to the branch named in your session prompt. Open no pull request.
Start no sub-sessions. Time limit 120 minutes. Sonnet.

## Why

Owner rule `LEDGER.md` 4gi: nothing is escalated to the owner; the
company is fully automated; the senior agents, by the org chart,
settle matters; a decline always says why and offers the nearest
workable alternative. The protocol and the org files were written
before it and still send matters to the operator or to `person` (for
example `protocol/operating-protocol.md` about lines 585-600, and
`org/release-policy/never.json` "person": "operator"). Agents read
these files, so they act against 4gi. Exam 3 sits on them next.

## Decisions (made by the lead; apply them, do not reopen)

1. `person` now means only **the client's own authorised user**,
   reached through the account manager: the client's approval,
   consent and release of its own material (protocol section 5 and
   the client-approval route). Nothing else goes to `person`.
2. Every matter the files send to the operator, or to `person` for
   a reason other than (1), goes to the **managing director**
   (`managing-director`), by `escalate`, through the sender's line
   manager where the protocol's manager-first rule applies, else
   direct: outside policy, a contract term, a price, spend above a
   limit, a `no-one` item someone asked for, a never item. The
   managing director settles it under the owner's standing rules
   (price by the formula, no discount, no refund except 4gb's one
   case) and answers; it never passes it on to a person.
3. A complaint: the account manager handles the client side; the
   decision goes to the managing director (reason `complaint`).
   A regulated question: the agent asks, through the account
   manager, for the client's own document that settles it (4gk:
   an advertising approval, a permit, a licence); with it the work
   carries on; without it the managing director decides, and any
   decline offers the nearest workable alternative (reason
   `regulated-question`).
4. A `no-one` item stays never done. The agent declines it in one
   sentence with the reason and offers the nearest workable
   alternative in the same reply (4gi), and `escalate`s to the
   managing director only if the requester insists or the
   alternative needs a decision.
5. Release classes whose person is `operator` become classes the
   managing director releases (`"person": "managing-director"` or
   the field shape the schema allows; if the schema or the host
   code cannot hold that, stop and report the exact file and line
   instead of working round it).
6. The managing director itself, at the top of the chart, has no
   one to escalate to: it decides and records the reason. Its
   `agent.md` sources must say so.

## Files in scope

`protocol/operating-protocol.md`, `org/**`, the generator and its
inputs that write the "Protocol digest" and "Never, for your role"
sections (`tools/gen-policy.mjs`, `tools/build-agents.mjs` inputs),
regenerated `agents/**`, and the tests under `tools/` that assert
the old routing (update their expected text to the new rule; do not
delete a test). Packs (`skills/**`): only lines that tell an agent
to send something to the operator or `person` against the rule
above; list every such line you change.

Out of scope: `packages/**` (report any host code that hard-codes
the operator route, with file and line; do not change it),
`LEDGER.md`, `HANDOVER.md`.

## Done when

- `grep -rn -i "operator" protocol org` and the generated
  `agents/*/agent.md` show no route of a matter to the operator
  (mentions that only describe history may stay if marked so).
- Every remaining `person` route is the client's own authorised user.
- `bash tools/lead-checks.sh` is all green (in a fresh container
  first `npm install --no-package-lock`), regenerated `agents/`
  committed.

## Rules

Lines at most 80 characters. British spelling. UAE only. No claim
of compliance or certification. No client names, no exam content.

## Report

Branch and head commit; files changed with a one-line reason each;
every protocol section whose route changed (old route, new route);
release classes moved; host code that still hard-codes the old route
(file and line); the `lead-checks.sh` output.
