ROLE: WORKER

# W-RECALL: the right page in the top three, on every machine

Read `docs/briefs/attachments/lean-rules.md` first and follow it. Do the
work yourself, start no sub-sessions, skip any plugin set-up prompt.

Goal: an agent that searches the knowledge pool finds the right section
in its first three hits at least 85 times in 100 on questions worded
unlike the page, and the live server has the search that does it.

## What stands

`tools/lib/hybrid.mjs`, `rerank-client.mjs`, `retrieval-set.mjs`,
`retrieval-corpus.mjs`, `tools/build-embeddings.mjs`,
`tools/retrieval-floor.test.mjs`, `docs/verification/retrieval.txt`
(what was tried, with numbers). The last run: 71.7 on held-out set 2.
Without the onnx runtime and the index a search uses words only.
Four rounds are written there: do not repeat them. Their finding: the
first list of 50 holds the right section for only about 87 of 100, so
the first list has to be better before the ranking can be. A stronger
free embedding model, sections indexed at more than one size, and the
pool's many near-equal sections counted as one are not tried yet.

## Work, in this order

1. Build the index and measure as it stands. Keep the number.
2. Read the misses of the TUNING questions only (never the held-out
   ones) and sort them by cause: the section says it poorly, two
   sections say the same, the label misleads, the first list lacks it,
   the reranker drops it, the marked answer is not the only right one.
3. Mend by cause, biggest first. Allowed: better labels, neighbouring or
   parent sections joined, more candidates to the reranker, another free
   local model with an open licence that runs on a plain CPU, duplicate
   pages merged through `node tools/pool.mjs ingest`. A held-out question
   is never read to tune, never reworded, never dropped; the bar of 85 is
   never lowered. A question whose marked answer is wrong goes in your
   report, unchanged.
4. When held-out set 2 reaches 85, remove the `todo` of the floor test.
   When it does not, leave it, and report the number and what is left.
5. The server. The image or set-up the platform is deployed with
   installs the runtime, holds the models and builds the index, pinned by
   version and hash, and a start without them says so loudly in the
   service's health answer: words-only search is never silent there. Add
   the step to `docs/plan/deploy-runbook.md`. Deploy nothing.
6. One dry order step, live: the hits before and after, filed in
   `docs/verification/recall.txt` with the numbers.

## Rules you need

- No paid model call, no key. Free local models only.
- The guides an action is handed (`org/actions.json`) do not change; no
  check or ceiling is weakened.
- Lines at most 80 characters, files about 300 lines, functions about 30;
  British spelling; UAE only; no claim of compliance. The repository is
  public: no client name or secret, no list of weaknesses in a file.

## Checks

`node --import tsx --test tools/retriev*.test.mjs
tools/knowledge*.test.mjs tools/pool*.test.mjs`,
`node tools/pool.mjs audit --full`, `node tools/check-lines.mjs`.

## Report

Push to your branch, `claude/w-recall`, only; no pull request; commit as
you go. Time limit 120 minutes. Last message: the number after each step,
what was kept, what is left, the checks' counts.
