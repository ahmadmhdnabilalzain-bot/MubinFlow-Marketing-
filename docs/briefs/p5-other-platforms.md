# Phase 5: the other platforms, one connector each

ROLE: WORKER

Six parts, one worker each; your kickoff message names your part
and branch. Time limit 180 minutes. `docs/briefs/p-common.md` binds
you (how you work, adapters from the provider's own pages read
today, no live call, keys only through the Secrets port and in
headers, checks, rules, report). Report to the lead (the session
named in your kickoff message).

| Part | Platform | Package | Branch |
|---|---|---|---|
| T | TikTok | `packages/connect-tiktok` | `claude/p5-tiktok` |
| Y | YouTube | `packages/connect-youtube` | `claude/p5-youtube` |
| G | Google Business Profile | `packages/connect-gbp` | `claude/p5-gbp` |
| L | LinkedIn | `packages/connect-linkedin` | `claude/p5-linkedin` |
| S | Snapchat | `packages/connect-snapchat` | `claude/p5-snapchat` |
| X | X | `packages/connect-x` | `claude/p5-x` |

Read first: `docs/briefs/p-common.md` and what it names;
`packages/connect-meta/` whole with its README: it is the model
for the shape of a connector (the seam for requests, the ledger
that makes a write act once, capability records, sign-in with a
single-use state, scrubbing of tokens from every message, strict
ids and cursors, paging with a cap, rate limits read from the
platform's answers, a live proof that is off unless switched on);
the contract's connector port; `packages/delivery-profiles/` (each
platform's delivery profile and the file checker; pass its check
before any upload); `LEDGER.md` 4be, 4bk.

## Goal

For your platform, as far as its own developer pages show how
today: link a client's own account by the platform's sign-in;
publish each kind of piece the platform takes (pictures, films,
short films, stories, posts with text, with cover and schedule
where offered); read the account's own results and each post's;
list and answer comments where offered; and say plainly what the
platform does not offer or what needs a review by the platform.

## Decisions already made

1. **Only your package** is added, with its tests and README, and
   the workspace and lock files that naming a package needs. The
   contract, the host and other packages do not change: where the
   port lacks something, refuse that case with a named reason and
   say so in the report.
2. **The Meta package is copied in shape, not imported.** Each
   connector stands alone; shared code is a later unit.
3. **Writes act once** through a ledger port with an in-memory
   default, as in the Meta package.
4. **A file is checked before it is sent**: the caller's `check`
   option (the delivery profile's checker) is run; with none, the
   write is refused.
5. **What a page does not show is refused** with
   `operation-not-offered`, and listed in the report with the page
   read and the day. Nothing is guessed from memory: a request's
   address, fields and limits come from a page read today.
6. **For the owner's steps**, the report lists: the kind of
   developer account and app, each permission or scope, which need
   the platform's review and how long its pages say that takes,
   quotas, cost, and anything in the platform's terms that bears on
   an agency publishing for clients.
7. **Proof, scripted, against a server the tests run**: sign-in
   with a wrong state refused; each kind of piece published once
   and a repeat with the same key touching nothing; a file that
   fails the profile refused before any request; results read with
   one missing figure shown as not given; a rate-limit answer
   honoured; tokens absent from every message.
8. **Part notes.** T: direct post and the audit TikTok's pages
   require before public posting; say what an unaudited app may
   do. Y: films, Shorts, thumbnails, schedule, comments; the quota
   cost of each call. G: posts, offers, events, photos, reviews
   read and answered; which interfaces need Google's approval. L:
   company page posts with pictures, films and documents; the
   products LinkedIn requires. S: what Snapchat's public pages
   offer for a business profile; refuse the rest. X: posts with
   media, the paid tiers and their limits.

## Out of scope

Paid campaigns; direct messages; the contract; the host; the
agents' tools; `HANDOVER.md`, `LEDGER.md`.
