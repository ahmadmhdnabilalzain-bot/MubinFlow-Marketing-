ROLE: WORKER

# W-RULE-CARDS: every rule of the owner reaches the agents it binds

Read `docs/briefs/attachments/lean-rules.md` first. This goes before all
other work. You may read `LEDGER.md` and `docs/history/chat*.md`.

## What is so

An agent is handed the owner's rules as cards (`org/ledger-scope.json`,
`tools/lib/ledger-scope.mjs`). All 121 entries from 4wj to 5az were filed
`lead`, so none reaches an agent as his rule; 99 or more rules about client
work have no card, and some cards still state what he has since replaced.

## Do

1. Read EVERY `lead` entry whole, 4wj to 5az first, then the older ones. If
   any part of it binds what is made, said, shown, sold or judged for a
   client, give it the services it binds and one card or more: his rule,
   plain, complete, at most 160 characters each (`more` for the rest).
   Never drop the part that bites. What is truly the lead's own (sessions,
   branches, reports) stays `lead`.
2. Correct or retire every card he has since replaced (your own list in
   `org/settled/owner-1.json`): the newest words win. Settled already:
   dialect only when asked (4rh, 4um); social and ads in English unless the
   brief asks (4yz); no price told but the two packages (4ro, 4vf);
   pictures Nano Banana 3, Flux 3.1 or Muse Image 2 (4zm), films Muse
   Video 2 or Happy Wan with no model fixed to a kind of shot (4zk, 5av);
   films 1080p and 720p (5ay); movement 30 to 60, cinematic films 24 (5ai).
   Where two of his decisions meet and the newest does not settle it, keep
   the newer card and list it.
3. The film guide (5ax, `docs/briefs/attachments/owner-film-guide.md`):
   cards for what every film agent must hold; the whole guide is opened by
   the film actions (branch `claude/w-film-method` wires it: do not repeat
   that work, say what is missing).
4. A check that fails when a ledger entry is filed `lead` without a written
   reason (one line, `why`), and when a card states what a later entry
   replaced (`tools/ledger-supersedes.test.mjs` is the place to extend).
   Give the reason for every entry that stays `lead`. Seen failing first.
5. PROVE it reaches the agent: build the real text handed to the maker, the
   writer and the judge of a social film, a carousel, a website, a logo and
   an ad, and search it for each rule that binds them. File the table
   (rule, service, seat, found or not) in
   `docs/verification/rule-reach.txt`: every binding rule found, and a
   test that keeps it so. A card in a file is not proof.
6. Raise a size ceiling by what the cards really add, no more; do not cut
   his rules to save size. Say how much each call grew.

## Checks and finish

`node tools/build-pool.mjs`, `node tools/regen-text.mjs --check`, the
ledger, pool and door suites side by side, `npm run check`, line length.
Branch as told in your message; push after each step; no pull request.
Report to session_013JoX2gufpA9B8Vif9hnGGA: rules now reaching agents, by
service; what stayed `lead`; the proof table; what you did not reach. First
push within 30 minutes: 4wj to 5az. The whole within 75.
