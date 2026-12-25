# Phases 4 and 5: the application the client and the operator use

ROLE: WORKER

Two workers, one part each: your kickoff message says which part
and which branch. `docs/briefs/p-common.md` binds you (how you
work, checks, rules, report). Report to the lead (the session
named in your kickoff message).

Read first, both parts: `docs/briefs/p-common.md` and what it
names; `LEDGER.md` 4az, 4ba, 4bd, 4be; `docs/history/chat-owner-*` records 45
and 49; `org/product.json` (the client's screens as data: the
person, the verb, the gesture, the documents);
`packages/marketing/src/marketing/services/` (`queue*.ts`,
`intake*.ts`, `switches*.ts`, `plan*.ts`: what a person may do and
how it is refused); the ports `identity.ts`, `people.ts`,
`files.ts`, `store.ts`; `packages/pilot/src/page*.ts` (the page
that shows a run today) and `packages/pilot/README.md`.

## Why

The owner's plan: a client signs up, sets up once, and from then
on previews each piece in his application, approves it or says no
with a comment, and watches his figures every day. The operator
(the owner of the agency) sees every client and what each agent
did. Today there is one static page made from a run folder.

## Goal

A web application in this repository, `apps/web`, that a client
uses on a phone and an operator on a desk, over the product's own
services and ports. It is private: every page needs a signed-in
person; nothing is indexed.

## Decisions already made, both parts

1. **The stack.** Next.js (App Router, server components and
   server actions) in TypeScript; Tailwind with shadcn/ui
   components copied into the repository; lucide for icons;
   Recharts for charts; next-intl for English and Arabic. Each
   licence is MIT, ISC or Apache-2.0: pin every version. A new
   workspace `apps/*` joins the packages; `npm run check` covers
   it (lint by type-check, tests, the line rule).
2. **The application never reaches the database itself.** Every
   read and every act goes through the product's services and
   ports with the signed-in person's seat, so that every rule the
   services enforce holds here: who may approve, what is refused
   and why. A refusal is shown in the person's language with the
   service's own reason.
3. **A host is chosen by configuration**: the host on disk for
   development and tests (a run folder), the host on a database
   later (`claude/p6-host-pg`). No code of the application names
   a host.
4. **Signing in** goes through the Identity port. Two forms: a
   development form (a person from a list, behind a flag that is
   refused in production) and Supabase Auth (email link and
   Google), written from Supabase's own pages with a scripted
   seam; a person's role and client come from the product's own
   records, never from the token.
5. **Two languages from the first screen**: English and Arabic,
   with right-to-left layout that is designed, not mirrored by
   accident; numbers, dates and money in the reader's form; the
   product's documents are shown in the language they were
   written in.
6. **The look is of the first rank.** A calm, confident, premium
   product: one accent colour, generous space, real typography
   for Latin and Arabic, motion only where it explains. If your
   session lists skills for interface design or for React and
   Next.js, load them before you design and say which you used.
   Every screen is designed for a phone first and checked at 390
   and 1440 pixels wide; take the screenshots, look at them
   yourself, and send them with your report (outside the
   repository).
7. **Tests**: the pre-installed Chromium through Playwright
   against the application running on a made-up client's folder;
   each act a person can take is tried once allowed and once
   refused.
8. **You do not deploy.** The lead deploys.

## Part W1: the operator's console (`claude/p4-app-operator`)

Time limit 180 minutes. You own the application's skeleton (the
workspace, the layout, signing in, the language switch, the host
by configuration, the data functions over the ports). Part W2
builds on it: push the skeleton within 45 minutes and tell the
lead, so that W2 can merge it.

1. Clients: every client the operator may see, with what waits
   and for whom, the phase it is in, the last act and its hour.
2. One client: the documents in the order of work, each with its
   state, who made it, who reviewed it and what each said, who
   signed it; a document read as a page (its sections rendered
   from its body, tables as tables), every version kept; what
   waits now; the agents' runs in order with what ran beside
   what, the tools each called and what was refused; the looks at
   the client's site as pictures; the cost so far.
3. The rivals' study and anything marked internal is shown to
   the operator only (`LEDGER.md` 4ba); a test proves a client's
   person cannot open it.
4. Everything the static page shows today is shown here from the
   same records; say what you reused and what you left.

## Part W2: the client's side (`claude/p4-app-client`)

Time limit 180 minutes. First merge part W1's skeleton when the
lead tells you it is pushed; until then read, and design the
screens on paper.

1. Set-up, in steps a person finishes in five minutes on a
   phone: the business (names, what it does, where), papers to
   upload (licence, company profile: through the intake), the
   platforms it uses (ticks) with a place for each account's
   address and a "connect" step that is a labelled stand-in until
   the connections are built, the kinds of content or "let the
   experts decide", the two monthly sums (content, boosting: each
   may be left empty), who answers comments, and after how many
   hours silence counts as approval (24 if untouched). Each step
   writes through the services; a step can be left and resumed.
2. What waits for me: each thing the client is asked (approve a
   document, choose a tier, approve a piece), newest first, with
   the document or the piece shown as it will appear; approve
   with one touch; say no with a comment; choose a tier with what
   each buys beside it.
3. A piece's preview: a picture, a carousel or a film in the
   shape and frame of the platform it is for, with its caption
   and its hour; approve, or comment.
4. My figures: the targets beside the actual figures by day (the
   records come from another unit: draw from a made-up series and
   say what the screen needs from the store), each post with its
   figures, and in plain words whether the month is ahead, on
   course or behind.
5. A client's person sees only that client; a test proves it.

## Out of scope, both parts

The connections themselves; the worker that drives the agents;
notifications; payments; deployment; `HANDOVER.md`, `LEDGER.md`.
