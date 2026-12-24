ROLE: WORKER

# No picture without a direction and the standard beside it

Read `docs/briefs/attachments/lean-rules.md` first and follow it.
Branch: `claude/w-picture-direction`, from the integration branch
`claude/adoring-rubin-ijyjx6`. Push only there. Open no pull request.
Time limit: 3 hours; report after step 1 (within 40 minutes).

## Why

The owner rejected a whole set of example pictures (`LEDGER.md` 5ck):
"This is definitely not how I'm expecting our visuals. And clearly the
agents or whatever are not actually using the standards." He is right.
What the lead found:

- `tools/lib/maker-write.mjs` `writerSystem` hands the prompt's writer the
  binding rules, a realism guide and the picture model's own guides. No
  idea, no study, no example of the level wanted.
- The set was asked for on plain briefs ("the product alone: one chair
  against a plain wall"). The pictures came out clean and ordinary, as
  asked. One take each, no reference, no judge beside a study.
- The website road already chooses studies (`tools/lib/studies-choice.mjs`).
  The picture roads have nothing like it.

## Goal

1. **Map.** Every road that pays for a picture (site, social post,
   carousel, campaign, advert, person, product, still for a film, our own
   examples, `tools/prompt-set.mjs`): what its writer is really handed
   (print one real assembled request per road with a stand-in, count the
   lines per source), who gives the idea, which studies, how many takes,
   who judges and beside what. File the table; send it to the lead.
2. **Direction.** Before any prompt is written the creative director files
   a direction for the picture: the idea in one sentence and why this
   client's customer stops; two to four studies chosen by meaning from the
   studied work, opened whole, with the exact moves taken (light, lens,
   distance, moment, colour, what is left out); the ordinary version of
   this picture, named, and how ours differs. Reuse `studies-choice.mjs`:
   one pattern, no second one.
3. **Writer.** `writeForMaker`, `prompt-set.mjs` and every road of step 1
   hand the writer that direction and the opened studies, whole.
4. **Judge.** At least two takes that differ in idea, not in seed, for a
   leading picture. The judge sees them beside the studies and answers:
   would this stand among them; what is ordinary; is anything visibly
   machine made. Clean but ordinary is refused, with what to change.
5. **Block.** A paid picture call without a filed direction that names
   opened studies is refused at the usage gateway, on every road, our own
   examples included. No way round by hand.

## Rules you need

- Checks go by meaning, by an agent reading, not by single words (5br).
- No frame cut from a film goes to Claude (4ox). No film is watched by
  Gemini: the owner has not said yes. The owner's 21 films are not studied
  in the repository yet: say so, invent nothing about them, and leave a
  named place in the direction for their study.
- Studies teach principles; no scene, text or layout is copied.
- No model is fixed to a kind of shot. No object is drawn by code (5bd).
- The holds in `org/judging-hold.json` stay as they are.
- No paid call. Stand-ins only; the lead starts the paid proof.
- Lines at most 80 characters; files under about 300 lines; British
  spelling; UAE only; no client names or figures.

## Checks

A planted case for each block (no direction; a direction naming a study
that was not opened; a take judged without studies beside it): each must
fail before your change and be refused after. The narrow tests, types of
the packages touched, `npm run -s pool:chk`, `node tools/check-lines.mjs`.

## Report

To the lead (the session that made you), by message: the table of step 1
first; at the end the commit, each check with its output, one assembled
request before and after, and what is not covered.
