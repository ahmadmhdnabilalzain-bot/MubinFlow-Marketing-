ROLE: WORKER

Lean rules: `docs/briefs/attachments/lean-rules.md`; read it first.

# W-CLIENT-MEMORY: a returning client never gets the same work twice

Goal: every new order for a client knows what that client already
received and how it performed, refuses work too close to it, and
states the results it must beat. Today: `tools/lib/order-context.mjs`
gives each step the signed brief, website study and business read;
`tools/lib/concept-distinct.mjs` and `concept-breadth.mjs` keep one
order's five concepts apart; `tools/lib/social-winners.mjs` seeds a
social brief from earlier post results. Nothing compares a new order
with the client's earlier orders, and only social reads results.

Build:

1. Client record, one per client, kept with the client's orders (not
   in this repository): every delivered piece as a fingerprint (the
   big idea, hook or headline, visual world, hero device, palette
   family, format, channel, date), a perceptual hash of each picture
   and key frame, and the results read for it when they exist.
2. The record's summary joins the order context, so the maker and the
   reviewer of every step read the same history (owner rule 4vc).
   Keep it short: the last 12 months, newest first, under 1,500
   tokens; older work is counted, not listed.
3. Novelty gate: extend the distinctness checks to compare each new
   concept or piece with the client's past pieces (same idea, hook,
   visual world or hero device, or a picture hash within a named
   distance, is refused in words with the earlier piece named).
   Rule: a format that won may be used again (reel length, carousel
   shape); the idea, hook, visuals and copy never repeat.
4. Beat the bar: when results exist, the brief of the next order
   states last period's figures per channel and the target to beat;
   the monthly report compares against them. With no results yet the
   brief says so plainly; no invented figures.
5. One fresh angle per order: the brief names at least one route the
   client has never had (from the record), so creativity is pushed
   away from the past, not only within the order.

Rules: no paid calls, no real orders, no client names or figures in
this repository (fixtures are labelled and invented). UAE only.
Lines at most 80 characters, files under about 300 lines, functions
under about 30. British spelling.

Done when: tests show a repeated idea, hook and near-identical
picture each refused, a winning format allowed again, the history
in the context of both maker and reviewer, the targets in the next
brief; a free dry run with a labelled fixture client of two orders
in a row is filed in docs/verification/client-memory.txt.

Checks: the new tests, `node --test tools/concept-*.test.mjs
tools/social-winners*.test.mjs tools/order-context*.test.mjs`,
`node tools/check-lines.mjs`.

Branch `claude/w-client-memory`; push there only; no pull request.
Time limit 90 minutes. Report: files, test output, the dry run.
