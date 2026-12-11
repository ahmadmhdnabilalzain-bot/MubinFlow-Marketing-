# @payroll/marketing-social-chain

Steps 1 to 10 of the social workflow (LEDGER 4ez) as one call.

`runSocialChain(input, seams)` takes the client's site address, its
Instagram handle and the package (`twice-a-week` 9, `four-a-week` 17,
`daily` 30 posts) and runs, each step on the previous step's output:

1. `shop`: shop-read reads the site into a `ClientProfile`.
2. `rivals`: rival-find takes its brief from the profile (categories
   and product words) and ranks the verified UAE rivals. It keeps
   five plus `spare` (default 2) in reserve against a wall.
3. to 5. `study`: ig-study studies the client's and each rival's 30
   most recent posts, one dossier per piece and a report per account.
   Topics come from the profile's categories.
6. `bars`: per piece kind and dimension, beat-gate's rule (the best
   of the client's median and each rival's top quarter) over the
   dossier scores. The pieces are kept as a beat-gate `Comparison`,
   ready for `gate`.
7. and 8. `plan`: package-plan moves the mix by what the study found
   (`studyFindings`: rival weakness per kind, kinds the client rarely
   or never posts, under 10% of its posts) and writes every piece.
9. `spec`: the shot list and takes of every piece, at the network's
   best upload size.
10. `cost` and `price`: the cost sheet, and price = each piece's cost
    x 5 rounded up to the next AED 10; the month is the sum of the
    piece prices. No minimum (LEDGER 4cl). Pictures, carousels and
    motion pieces are costed by spec-cost as it stands.

Result: `{ ok: true, record }` or `{ ok: false, stopped, record }`.
`stopped` names the step and the reason; `record` holds every step
that ran. The `ChainRecord` keeps the profile, the shortlist with its
evidence and rejections, the study of each account (with the roster
of rivals: studied, walled, reserve), the bars, the plan, the shot
list and takes, the cost sheet, the price and `watchCost`, the cost
of watching the films for the proposal (the rate's own unit; cached
films cost nothing; it is not added to the price).

A stop is never papered over:

- a wall on a rival is recorded and the next ranked rival studied
  instead; fewer than five rivals studied stops the chain at `study`;
- fewer than five verified rivals stops it at `rivals`;
- a wall on the client's own account, or no posts at all, stops it
  at `study`;
- an account with fewer than 30 posts is studied in full and the
  record says so (`note`);
- a kind the plan needs that no studied account has a piece of
  stops it at `plan` (there is no bar to beat);
- beats the plan checker refuses stop it at `plan`.

Every outside service sits behind the seams in `ChainSeams` (shop
fetcher, rival search, site and Instagram readers, the post source
and media fetcher, audio, OCR and describer, the writer). Tests use
recorded adapters only. No live call is made here and no key is used.
Downloads go under `workDir`, which must be outside git.
