# Phase 5: publishing and answering through Meta, and the client's sign-in

ROLE: WORKER

Branch `claude/p5-meta-write`, made from `claude/p1-meta` (the
reading side, which you built). Time limit 180 minutes.
`docs/briefs/p-common.md` binds you (how you work, adapters,
checks, rules, report). Report to the lead (the session named in
your kickoff message).

Read first: `docs/briefs/p-common.md` and what it names;
`LEDGER.md` 4az, 4bd; your own report on the reading side; the
connector port's writing operations
(`packages/marketing/src/marketing/ports/connector.ts`) and how
the demonstration connector behaves for each
(`memory/connector.ts`); the action worker
(`services/worker*.ts`: it calls the connector, and when);
`docs/briefs/p3-delivery-profiles.md`.

## Why

The owner's plan: the product publishes for the client through
the platforms' own interfaces, at the hour it chose, and answers
the client's audience. The Meta connector reads and does not yet
write, and a client can hand over access only by pasting a token.

## Goal

In `packages/connect-meta`: the connector's writing operations
for Instagram and for a Facebook Page, each acting once however
often it is called; and the server's half of the sign-in by which
a client grants access without ever seeing a token.

## Decisions already made

1. **Publish** each kind the platform's interface offers today: a
   picture, a carousel, a reel and a story on Instagram; a
   picture, a film or reel and a plain post on a Page. With each:
   the caption, the cover of a reel (a picture or a moment of the
   film), whether a reel is also shown in the grid, alternative
   text, a place and other accounts tagged, where the pages offer
   them. What a page does not offer is refused
   `operation-not-offered` and named in your report.
2. **Acts once.** Every writing call carries a key. The adapter
   keeps, in the store, what each key has done so far; a call
   repeated with the same key returns the first outcome and
   touches the platform no more. Instagram publishes in two steps
   (a container, then the publication): a failure between them is
   resumed from the container, never begun again. A key reused
   for something else is refused.
3. **How the file reaches the platform.** Use the platform's
   upload that takes the bytes where the pages offer one; where
   only an address is taken, the adapter asks the host for a
   short-lived address of the file through an option and refuses
   when the host gives none. Before any upload it calls a checker
   given as an option (the delivery profiles' unit builds one) and
   refuses a file that fails it.
4. **The product keeps the hour.** No platform's own scheduling is
   used: the action worker calls publish when the hour comes.
5. **Limits are read and kept**: the account's publishing quota
   is read before a publication; a container is waited for with a
   bounded number of polls; `rate-limited` says when to return.
6. **Comments**: list those waiting, reply, hide, delete and
   report, as the port's `listConversations`, `reply` and
   `moderate`. Direct messages are out of this unit: say what
   they would need.
7. **Remove** a publication where the pages offer it; where they
   do not, refuse and say so.
8. **Campaigns, audiences, boosts and spending** stay refused in
   this unit (a later unit builds them); keep a test for each.
9. **The client's sign-in.** The server's half of the platform's
   sign-in for a business: the address to send the client to with
   the permissions asked for, the exchange of the code that comes
   back, the long-lived token, then `link` as today; the
   application's identifier and secret through the Secrets port
   under an operator's purpose; a `state` value checked on
   return; renewal before a token lapses. The screens are
   another unit's.
10. **Nothing is published by you.** Tests use the scripted seam.
    The live proof (`MARKETING_META_WRITE_LIVE=1`) publishes one
    picture to a named account and removes it; the lead runs it
    only on the owner's word, because it shows on a real page.

## Out of scope

The application's screens; the action worker itself; advertising;
`HANDOVER.md`, `LEDGER.md`.
