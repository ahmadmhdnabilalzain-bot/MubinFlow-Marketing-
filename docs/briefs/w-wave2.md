ROLE: WORKER

# W-WAVE2: what a paying client gains next (code only)

Read `docs/briefs/attachments/lean-rules.md` first and follow it. Your
lane is in the message that started you. Do the work yourself, start no
sub-sessions, skip any plugin set-up prompt. Never read `HANDOVER.md`
or `LEDGER.md`.

## What you never do

- You make no visual: no page design, section, picture, icon scene or
  3D object, and no sample of one. Screens reuse the app's own parts
  (`apps/web/src/ui`). Our own agents make every visual (rule 5ad).
- You write no text a client's customer will read beyond short, plain
  labels, and those go through the client-line files.

## Lanes

- `shop-pay`: online payment in a client's shop goes to the client's own
  Stripe account. `packages/host-prod/src/commerce-shop.ts` takes
  `doorFor`, and nobody passes it, so every shop is pay on delivery.
  Build the connection (the client links the account on the app's own
  settings screen, the secret kept in the secret store), pass the door,
  verify signed events, refund from the order, and fall back to pay on
  delivery with a true line when it is not linked. Money never passes
  through our account. A repeated event charges and mails once.
- `booking-calendar`: a booking on a client's site lands in the client's
  own Google Calendar and Outlook calendar, and busy times there close
  the slot. Two people on one slot: one wins, the other is told at once.
  A calendar that does not answer never loses a booking.
- `site-data`: every page a website order builds carries the structured
  data search engines read for its kind: the business, its place and
  hours, services, products with price and stock, questions, articles.
  Built by code from the order's facts through `packages/schema-ld`,
  never from a claim nobody filed; a wrong or empty field fails the
  build. English and Arabic pages point at each other.
- `batch`: steps that can wait an hour run through the provider's batch
  door at half price. The path exists and no step uses it. Mark the
  steps that hold no tool and that nobody waits for, send them as a
  batch, take the answers once over a restart, and fall back to a normal
  call when the batch is late. The answers are the same calls: guides,
  checks and usage records unchanged.

## Rules that hold

- Nothing goes live, nobody is contacted, nothing real is paid. Outside
  services answer from recorded or local stand-ins that follow their
  published documents; read those documents first.
- No limit on tokens, text or spend is added; nothing is cut silently.
- A client is never told something that is not true yet.
- New client lines are held in English in `org/client-arabic/held.json`
  and pinned in `held-list.json`. No Arabic in code files.
- Lines at most 80 characters, files about 300, functions about 30,
  British spelling, UAE only. The repository is public: no client name,
  contact detail or secret, no list of weaknesses in a pushed file.
- Never skip, loosen or delete a test. Never delete a folder. Do not
  edit `LEDGER.md`, `HANDOVER.md` or the ledger files in `org/`.

## Done when

The case runs from the client's screen to the result on the live host's
own code with a real database, a restart in the middle and a repeated
message change nothing, each new check has a planted fault, the tests
and `tsc --noEmit` of every package you touched pass, `npm run
gen:check` and `node tools/check-lines.mjs` pass, and the run is filed in
`docs/verification/wave2-<lane>.txt`.

## Report

Branch `claude/w-wave2-<lane>`, based on
`claude/dazzling-meitner-68qe52`: push there only, no pull request. Push
after each finished part, at least every 30 minutes. No date presses
you: right matters more than quick. Do not stop to ask: where the brief
is silent, decide and say so. Your last message is the report: what now
works, the proof, what is left, what the lead must check.
