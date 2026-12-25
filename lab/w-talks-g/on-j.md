# on-j.patch: talk mends, share G, on J a265964912

Apply on a clean checkout of a265964912:
`git apply --index lab/w-talks-g/on-j.patch`
`git write-tree` then gives cbdc1fec8cd83a610cd243a2ce127511ab92060b.

20 files. It deletes no file.

## Where both sides had changed the same lines

- `tools/lib/pair-talk.mjs`: kept J's lines. J already files the question
  as a fact of code (`event: 'opener'`). Not in the patch.
- `tools/lib/website-interaction.mjs`: kept J's lines, for the same
  reason. Not in the patch.
- `tools/lib/talk-seat.mjs`, the import from `talks.mjs`: kept mine. It
  adds `talkProblems`, which `unheld` needs, to J's `unsettled`.

## Left out

- `approval-run.mjs` and its test (E's), `approval-talks.mjs` (C's). The
  own-words test here checks neither.
- `talk-probes/chat-reply.mjs`: J already holds the same text.

## One row for the reviewer

- `tools/talk-act-null.test.mjs` lists `lib/film-bar.mjs`: its ruling
  stops the work, and `comparedWithBar` throws with the ruled words.
