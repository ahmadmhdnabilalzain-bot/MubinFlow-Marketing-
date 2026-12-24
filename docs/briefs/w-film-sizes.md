ROLE: WORKER

# W-FILM-SIZES: films in 1080p and 720p only

Read `docs/briefs/attachments/lean-rules.md` first. Do the work yourself,
start no sub-sessions. Never read `HANDOVER.md` or `LEDGER.md`.

## The rule (5ay)

The owner: "yea no 4k. 1080p and 720p". Films are made and delivered in
those two sizes only: short side 1080 or 720 for every shape (21:9 at
1080p: long side 1920 at most, as before). Nothing is enlarged past 1080p.

## Do

1. Find every door a film passes: the request to the maker (`org/
   gen-models.json`, `packages/media-gen`), enlargement (`packages/
   video-fx`, `lift`, `finish`, graphics jobs), export (`packages/edit`,
   `delivery-profiles`, `studio`), what a client can choose or is told in
   the app, prices and offers, and the skills that tell an agent to ask for
   4K. List them in your report.
2. One shared list of allowed film sizes, used by all those doors; a 4K
   film request, enlargement or export is refused with a plain reason
   before anything is spent. Failing test first for each door.
3. The switched-off 4K export stays in the code, off. A still picture may
   be made larger than 1080p when print or a crop needs it: this rule is
   about films.
4. Mend skills and client words that offer or ask for 4K films. English
   only; a client line that changes goes to the held Arabic list.
5. Do not edit `tools/lib/social-genfilm*.mjs`, `muse-prompting.md`,
   `photographed-people.md` or the maker guides: others are in them. Put
   what they need in the report.

## Checks and finish

The suites of what you touch, side by side; `npm run check`; `node
tools/weak-tests.mjs`; `node tools/check-lines.mjs`; `node
tools/regen-text.mjs --check`. Branch `claude/w-film-sizes`, from
`claude/adoring-rubin-ijyjx6`; push only there, open no pull request.
75 minutes. Report to session_013JoX2gufpA9B8Vif9hnGGA with send_message.
