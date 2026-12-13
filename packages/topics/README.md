# topics

Keyword clusters, topical maps, monthly comment topics and near
duplicates. A Python job (`py/`) runs BERTopic (MIT) and datasketch
(MIT, see `NOTICE`); a TypeScript wrapper runs it and checks the answer
with zod.

## What it gives

- `clusterKeywords`: groups of keywords (or any short texts), each with
  a label, top terms, size, summed search volume and a representative
  item; items that fit no group are listed. A topical map joins the
  groups into pillars, each named after its biggest group.
- `commentTopics`: one fit over all comments, then per month the count,
  share and change of each topic, with a topic flagged `new` the first
  month it appears.
- `findDuplicates`: pages whose word-shingle overlap (MinHash, 128
  permutations) passes the threshold, with the weakest pair's
  similarity; and cannibalised keywords: variants that share words
  (one search intent) where two of the client's own pages rank.
- A trust note on every clustering: under 30 items, or when over 40 per
  cent of items fit no group, the verdict is `caution` with the reason.
  Under 10 items the job refuses. MinHash similarity is an estimate,
  not an exact overlap.

## Embedding model and its weights licence

`intfloat/multilingual-e5-small`: weights under the **MIT** licence
(read from its model card when this package was written; it is
multilingual and handles Arabic). The job adds the `query: ` prefix the
model expects. The weights download from the Hugging Face hub on first
use and are not stored in git. The `hash` embedder (character n-grams,
no weights) exists for tests and quick offline looks; it groups by
shared spelling, not meaning, so do not use it for a client result.

BERTopic's default language setting strips every non-Latin letter;
this job sets `multilingual` so Arabic terms survive.

## Run

```
python3 -m venv .venv && .venv/bin/pip install -r py/requirements.txt
TOPICS_PYTHON=$PWD/.venv/bin/python pnpm test
.venv/bin/python -m pytest py/tests
```

Without `TOPICS_PYTHON` the end-to-end tests skip when the packages are
missing; the input checks always run. All tests use small fixtures and
the offline `hash` embedder, so they need no network and no weights.
The model path was run once by hand on the Arabic keyword fixture and
gave the expected two groups; no test depends on it.
