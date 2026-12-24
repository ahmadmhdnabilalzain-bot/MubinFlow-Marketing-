ROLE: WORKER

# W-EVERY-NO: what the owner refused, no agent can use

Read `docs/briefs/attachments/lean-rules.md`. Do the work yourself, no
sub-sessions. For this unit you read `LEDGER.md` whole, all of it, and
`docs/history/what-the-owner-shared.md`.

The owner (5bc): "when i say no to something then it should be enforced so
no agent can use it". A line of text in a guide is not enough: an agent can
miss it. A block is code that refuses the request, the tool or the piece
before anything is made, sent or shown.

1. **The list**: `org/owner-noes/<topic>.json`, each file under 300 lines:
   every no in the ledger that still stands (a tool, model, size, service,
   price, word, look, language, website, method, spending). Per no: its
   ledger number, his own words in short, what may be used in its place,
   the block (file and function), and the attempt that proves it. A no that
   a later entry took back is not listed: pure black is free (5bb), so
   check every one against the newest entries first.
2. **The reach**: for each, find every door through which an agent could
   still do it: the tools it calls, the request builders, the order steps,
   the gates before a piece is shown, the product routes. The block sits at
   the door, once, not in each guide. Reuse the gates we have.
3. **The gaps**: say which have no block, or a block that one road goes
   round. Close them, the most harmful first: paid models and sizes; what
   goes to a client or the public; what spends money; then looks and words.
   Where only judgement can tell (a look), the judge's fixed question that
   fails the piece is the block, and the attempt is a piece it failed.
4. **The check**: `tools/check-owner-noes.mjs`, in `npm run check`: fails
   when a standing no has no block, when the named function is not there, or
   when the attempt does not run or is not refused. The attempts run as
   tests: a real call into the real tool with the forbidden thing, no paid
   request sent.
5. **New entries**: the ledger check asks of each new entry whether it holds
   a no; one that does and is not in the list fails, with the same few days'
   grace a debt has.

Other units mend some gaps now; do not do them twice, name them as the
block to come: film sizes (`claude/w-film-sizes`), Emirati dress, music and
payment (`claude/w-settled-code`), black, 3D and speed (`claude/
w-site-rules`), film preparation (`claude/w-film-method`), drawn objects
(`claude/w-review-no-drawn`).

Tests first. Suites side by side, `npm run check`, line length. Never weaken
a test. Branch `claude/w-every-no` from `claude/adoring-rubin-ijyjx6`, push
only there, no pull request, push every 20 minutes; the list with its gaps
in 30 minutes, 90 in all. Do not commit regenerated pool files. Report to
session_013JoX2gufpA9B8Vif9hnGGA: how many noes stand, how many had a block,
how many had none, what you closed, what is left and why.
