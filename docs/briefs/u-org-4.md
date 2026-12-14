# U-org-4: org files agree with the protocol and the newest owner rules

ROLE: WORKER

Branch `claude/u-org-4`, made from `claude/adoring-franklin-htqrwx`.
Time limit 150 minutes. Push within 30 minutes and after each item.
Open no pull request. Report to the lead session
`session_01CnH9wt6XhAcUhHV3HNiWX3` with `send_message` when done or
blocked: each item, files and lines changed, checks run with output.

Read first: `CLAUDE.md` (Worker, Everyone); `LEDGER.md` 4fs to 4gc;
`protocol/operating-protocol.md` in full; `org/org.json`,
`org/artifacts.json`, `org/release-policy/*.json`,
`org/lifecycle/*.json`; how `packages/` read these files (grep for
`release-policy`, `artifacts.json`, `shown-to-client`) and their tests.
Skills: `superpowers:test-driven-development` for any code change.

## Why

An audit of the org files against the protocol and the owner rules of
13 December found these mismatches. Each is fixed at its source; the
protocol is the rule unless a decision below says otherwise.

## Decisions already made (do not re-open)

1. **Makers never show the client anything** (protocol, shown class).
   Shown classes held by makers move to the account manager, who shows
   the maker's signed document: the analyst's live dashboard share and
   routine weekly report, the social media manager's social report, the
   SEO ranking report, the PPC paid report, the project manager's
   service update, the creative director's decline note. The maker
   hands the document to the account manager (`handOff`). The client-
   onboarding agent's messages outside the intake flow follow the
   protocol's rule for it; where a class contradicts it, the class
   changes.
2. **Real-world work (4fz, 4gc)**: the costing analyst's cost model
   carries field-work lines (shoot at the shooter's price + 20%; other
   real-world services at the higher end of three dated UAE sources;
   UGC creators at the 4ga tiers; none x 5). The project manager books
   the shoot before the first piece that needs it. Every
   `agents/*/agent.md` "Owner rules" line that says the price is sheet
   x 5 gains: "except real-world work and creators, priced by the
   field-work card (LEDGER 4fz, 4ga, 4gc)".
3. **Previews (4ft)** go into the protocol: the first preview at least
   five days before the piece is due; the client has 48 hours; a
   revision back within 24 hours; 24 hours on the final preview;
   silence at either step is approval; a final "no" takes the piece
   off the schedule, no refund. The one free revision never includes a
   reshoot; a reshoot is a change order, paid first.
4. **The gulf reader** is listed as a reviewer of every deliverable
   that carries Arabic copy for the client, as the production flow in
   `org.json` already says.
5. **A logo-only client**: the Arabic brand sheet does not need a
   signed marketing strategy when the service bought is the logo alone;
   make that need conditional in the way the lifecycle files already
   express conditions (if they cannot, say so and leave it).
6. **A colourist, sound designer or compositor fix** names the open
   item it answers: give the envelope a field for it if the contract
   package defines the envelope; otherwise add the rule to the protocol
   section on the envelope. Keep every existing test green; add a test.
7. **The graphic designer** does not hold `media_make` act `make`
   (only the generation specialist makes generated media): remove it
   from its `agent.md` and any policy file that grants it.
8. **The MD passing an alarm to the operations manager**: name the
   existing tool that does it in the protocol line; if none exists, say
   so in the report and do not invent one.

## Scope

In: `org/`, `protocol/operating-protocol.md`, `agents/*/agent.md`
(owner-rules line and item 7 only), and the contract package files
and tests item 6 needs. Out: `skills/`, `evals/`, `apps/`, every
other package, `LEDGER.md`, `HANDOVER.md`.

## Checks (all must pass; paste output)

- `node tools/check-lines.mjs`; `node --test tools/*.test.mjs` (run
  `pnpm install` first).
- Every package whose source reads `org/` or `protocol/`: its tests,
  one package at a time (`pnpm --filter <pkg> test`).
- `pnpm -r --workspace-concurrency=1 --if-present typecheck` if it
  exists.
