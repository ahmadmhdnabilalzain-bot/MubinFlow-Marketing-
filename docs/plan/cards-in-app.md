# Cards in the app: the map (brief w-cards-app, step 1)

## How a website order runs today
- Sign-up app files a job; a verified payment opens the order file
  (`host-prod/src/website-open.ts`, flow `init`, brief signed).
- The worker ticks `worker-service/src/website-order.ts`; it asks the port
  `tools/lib/website-order-port.mjs` (wired by `host-prod/src/
  runner-orders.ts`) for state and runs one step at a time.
- State = `tools/lib/website-state.mjs` over `brand-source.mjs nextStep`:
  floor > council > website-concept (27 fields, five) > concept-preview
  > website-concept-pictures > pick > visuals > design > motion > build.
- Words and minutes per step: `order-steps.ts`, `step-times.ts`.
- Client page `apps/web .../client/job/[job]/concepts` reads store
  documents `concept-preview` + `website-concept-pictures`
  (`server/data/mine-concepts.ts`), files `concept-pick` (5 min to change).
- The port joins the locked pick to the order file (`pick-lock.mjs`).
- "Show me others" files `concept-more`; "change this one" is the chat
  (`mine-concept-chat.ts`), which reads the `website-concept` document.
- The card tools run only from `tools/visual-flow.mjs`.
- The app already imports `tools/lib` at run time: no code moves.

## The card path in the app
- An order opened by the app is marked `conceptPath: "cards"`. Orders
  without the mark (all old ones) keep the old path untouched.
- Steps: concept-cards > card-preview > pick > website-concept (the pick
  only) > the existing later steps. No floor run, council, or five-wide
  document on this path.
- Every model and picture answer is journalled beside the order before
  use, so a restart replays it and pays nothing twice.
- A picture that fails is retried alone; after the last try the step is
  held with its reasons, which the owner's board reads.
- The card records are filed as job documents `concept-cards` and
  `card-preview`; the client page reads those, never costs or faults.
