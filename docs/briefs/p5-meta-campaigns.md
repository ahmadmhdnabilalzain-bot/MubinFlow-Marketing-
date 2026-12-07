# Phase 5: paid campaigns and boosts on Meta

ROLE: WORKER

Branch `claude/p5-meta-ads`, made from `origin/claude/p5-meta-write`
(it holds the reading, publishing and sign-in of the same package).
Time limit 180 minutes. `docs/briefs/p-common.md` binds you (how you
work, adapters from the provider's own pages read today, no live
call, keys only through the Secrets port, checks, rules, report).
Report to the lead (the session named in your kickoff message).

Read first: `docs/briefs/p-common.md` and what it names;
`packages/connect-meta/` whole, with its README (what is refused
today: campaigns, audiences, boosts, limits, spend, invoices);
the contract's connector port and its campaign, audience, spend
and limit records; `LEDGER.md` 4be, 4bh, 4bk; the PPC specialist's
pack for what a campaign plan names (`skills/ppc-specialist/`).

## Goal

The product can run paid work on a client's own Meta ad account
through the connector, as far as Meta's Marketing API pages show
how: boost a published post, create and change a campaign with its
ad sets and ads from a signed plan, set and read spending limits,
read spend and results by day, and pause anything at once.

## Decisions already made

1. **Only the package `packages/connect-meta`** and its tests and
   README change. Where the contract's port lacks a field Meta
   needs, do not change the contract: say so in the report and
   refuse that case with a named reason.
2. **Everything is created paused.** A campaign, ad set, ad or
   boost is made in the paused state; switching on is its own call
   with its own key. The connector never raises a budget or a
   limit by itself.
3. **Acts once.** Every write goes through the package's ledger
   with the caller's key, as publishing does: a repeat returns the
   first outcome, a stopped call resumes from its steps.
4. **Limits first.** Before any write that can spend, the account's
   spending limit and the campaign's budget are read; a write whose
   budget exceeds the limit the caller passed is refused before
   any request. Amounts are in the account's own currency as minor
   units, read from the account, never assumed.
5. **Special categories.** Meta's pages name categories of
   advertising with their own rules (credit, employment, housing,
   politics and what the pages list today). The caller must state
   the category or "none"; where the pages require a declared
   category the connector passes it and refuses audiences the pages
   bar for it.
6. **Reading spend**: spend, impressions, reach, clicks, results
   and cost per result by day, by campaign, ad set and ad, with the
   attribution setting stated as the pages name it; a figure the
   pages do not give is "not given", never zero.
7. **Audiences**: saved audiences from interests, places, ages and
   languages as the pages show. Customer lists (hashed uploads) are
   refused in this unit with the reason "needs the client's
   consent record"; say what it would take.
8. **Stop at once**: one call pauses every running campaign of the
   account and returns what it paused.
9. **Proof, scripted, against a server the tests run**: a boost of
   a post; a campaign with one ad set and two ads made paused, then
   switched on; a budget over the limit refused before any request;
   a repeat with the same key touching nothing; the stop-at-once
   call; spend read for seven days with one missing figure.
10. **What the pages do not show is refused** with
    `operation-not-offered`, and listed in the report with the page
    read. The permissions and the app review each call needs are
    listed for the owner's steps.

## Out of scope

Other platforms; the contract; the host; the agents' tools;
`HANDOVER.md`, `LEDGER.md`.
