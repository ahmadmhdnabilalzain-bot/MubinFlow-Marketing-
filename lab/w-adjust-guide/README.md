# w-adjust-guide: adjustments through the chat; guides built by agents

LEDGER 4lo (adjustments), 4lq, 4lc, 4mb (a guide for each provider).

## Goal 1: the adjustment chat

- `packages/marketing/src/marketing/services/adjust-chat.ts`:
  `marketingAdjustChat(deps).reply(client, job, words, by)`. The agent
  (`runnerAdjustAgent`, the account manager, in `packages/runner`)
  says one request back; the code records it with
  `marketingAdjustmentAsked` only when the client's next message is
  confirmed. Code refuses: a confirmation with nothing said back, a
  request not said back word for word, a new request inside a
  confirmed turn, a withdrawn request confirmed later.
- `job-adjust.ts`: `marketingAdjustmentRefusal` (no build, approved
  already, rounds used up, a round still open), used by
  `marketingAdjustmentAsked`, so the job-page form and the chat share
  it. `MARKETING_ADJUSTMENT_ROUNDS = 1`: one free revision (LEDGER 4ea).
  In the chat the agent gives `points` (a delivered item and the
  change); the code runs the engine's `marketingRevisionCheck`: vague
  points are refused (the agent must ask the client), a rework or
  new direction or a second change is routed to a change order
  (`job-change-order.ts`: open, quoted at a price in fils the caller gives: the pricing rule is open, LEDGER 4ml,
  paid by the client's own sign-up order at the quoted price, then
  `marketingChangeOrderRound` opens the round). An unpaid one opens
  none. A paid round does not use the free one.
- The chain: asked -> round recorded -> web-developer make step opens
  (`marketingAdjustmentAsked`) -> `marketingAdjustmentMade` closes it
  and opens the roster's reviewer step (quality-reviewer) ->
  `marketingAdjustmentReviewed`: approved marks the round done and the
  changed build is back with the client; changes-asked leaves the
  round open (the launch gate keeps refusing).
- Contract: `marketing-product-adjust.ts`; collection `adjust-chat`.

## Goal 2: a guide for a provider that has none

- `domain-connect/src/guide-task.ts`: `marketingNeedGuide` opens one
  `guide-task` on the job when `marketingSetupGuide` refuses "guide
  needed"; `marketingKeptGuides` loads the checked guides kept under
  the operator's client; the client's plain sentence while waiting.
- `guide-check.ts`: code refuses a draft with a step citing no page,
  a page the agent did not read through the host, a short page, a
  step with no Arabic, an unknown placeholder, no per-record step, or
  `checked` set by the agent.
- `guide-build.ts`: `marketingBuildGuide`: drafter (web-developer) ->
  checker (the roster's reviewer, quality-reviewer) on every step; a
  step with no verdict fails; at most 2 rounds, then `held`. Only a
  passing guide is written to `provider-guide`, with
  `checked: true, built: true`.
- `guide.ts`: a built guide is served in Arabic only when
  `arabicApproved` (LEDGER 4me). The Arabic gate is injected
  (`BuildGuideDeps.arabic`); `marketingArabicApproved` is w-arabic's
  and had not landed on keen-hawking, so no built guide is served in
  Arabic yet. Wire it in `deps.arabic` when it lands.
- Wiring: the job page's `saveHosting` opens the task; `jobView`
  loads the kept guides (`HostingDeps.kept`). The page's existing
  "your guide is being made" sentence is what the client reads until
  the guide is checked.

## Proof

- `faults/faults.md` (script `faults/run-faults.mjs`): 25 faults, each
  planted alone and caught by a named test; none missed.
- `runs/guide-dynadot/`: live run, Dynadot (an accredited .ae
  registrar, with no guide before), both agents real. Round 1 was
  sent back (two steps the cited pages did not support), round 2
  passed. `task.json` (draft, both checks), `guide-en.html`,
  `summary.json`.
- `runs/adjust/chat-log.txt`: live run of the chat with the real
  account manager: one request confirmed and recorded (round 1, make
  step open), one dropped (nothing recorded).
- `ledger-map.json`: entries for the lead to merge into
  `org/ledger-map/`.

Run: `NODE_USE_ENV_PROXY=1 node --import tsx lab/w-adjust-guide/run-guide.mts <provider> <out>`
and `.../run-adjust.mts <out>`.

## Said plainly

- The make and review steps of a real change are recorded by the
  code's chain in tests; no real web-developer edited a real build in
  the live run.
- The Dynadot guide has no "tell us" step (the checker rejected it as
  unsupported by the pages). Its pictures are slots, not screenshots.
- Spend: guide run USD 0.28, chat run USD 0.10 (Agent SDK costs; the
  help pages were read through tools/web.mjs, which is free).

## The route (apps/web)

`apps/web/src/server/job-change.ts`, reached from the client's job page
(`client/job/[job]`, acts `adjustSay`, `quoteChange`, `payChange`,
`startChange` in `data/mine-job.ts`): the chat after delivery; a change
order opened by the chat is quoted at the OWNER's price
(`MARKETING_CHANGE_ORDER_PRICE_FILS`; none set: "no price: the owner
sets it" and the job waits, LEDGER 4mm); its sign-up order
`change-<job>-<n>` is paid on the existing checkout path (`flow.pay`);
`startChange` then pays the change order and opens the round.
`tests/job-change.test.ts` drives all of it through `jobAct` with the
scripted payment's call-back. The chat agent is `setAdjustAgent(...)` or
the runner's account manager when `MARKETING_CHAT_MODEL` is set.

## Open

- The operator's own way to set or show the owner's price: only the
  environment variable exists.
- The Arabic of the new page strings (`me.job.adjust`, `me.job.change`,
  `signup.checkout.tier.change`) is mine and has not passed the Arabic
  gate (LEDGER 4me).
- The make and review agents of a real change are not run live.
- A sign-up order record has no field for a reference, so a change
  order is tied to its payment by the order's id
  (`marketingChangeOrderOrderId`), made after the quote, at the
  quoted price, named by no job.
