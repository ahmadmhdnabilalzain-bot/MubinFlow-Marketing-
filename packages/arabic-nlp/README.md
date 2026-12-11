# arabic-nlp

Routes Arabic comments by dialect and gives each a sentiment with a
confidence. A Python job (`py/`) uses CAMeL Tools (MIT, see `NOTICE`);
a TypeScript wrapper runs it and checks the answer with zod.

## What it gives

- Tokens for each comment (CAMeL Tools word tokeniser).
- A dialect route: `gulf`, `iraq`, `levant`, `egypt`, `sudan`,
  `maghreb`, `yemen`, `msa` or `unsure`, with a confidence. The model
  scores 26 cities; the scores of cities in one region are added up,
  so a comment split across Doha, Riyadh and Muscat still routes to
  `gulf`. A weak or close result routes to `unsure`.
- Sentiment (positive, negative, neutral) with a confidence and a
  `reliable` flag. Under three words, or under 0.60, it is not reliable.
- A `limits` list in every answer, to show beside any report.

## What it cannot tell apart

The dialect model (MADAR-26) names cities, and none is in the UAE.
Emirati Arabic cannot be told from Qatari, Omani or Saudi Gulf Arabic:
all of them route to `gulf`, and the route says nothing about where the
writer lives. Short comments, emoji-only comments and Arabizi are not
reliable inputs. The sentiment model is a baseline trained mostly on
Modern Standard Arabic and mixed text, so dialect, sarcasm and mixed
Arabic and English lower its accuracy. Treat it as a first sort, and
send `unsure` and unreliable comments to a reader.

## Model licences

The code is MIT. The weights are separate and are downloaded by you:

- Dialect identification Model-26 (camel_data `dialectid-model26`):
  the CAMeL Tools data catalogue lists it under the MIT licence
  (checked 2026-12-11), not Apache-2.0 as expected. It passes the
  round rule. It was trained on the MADAR corpus; that corpus has its
  own terms, which we have not reviewed. Read them before a paid use.
- Sentiment `CAMeL-Lab/bert-base-arabic-camelbert-mix-sentiment`: the
  model card lists Apache-2.0.

## Tests: what they do and do not show

Everything in `py/tests` and `tests/` runs offline. The tokeniser is
the real CAMeL Tools tokeniser. The dialect and sentiment scores are
recorded stand-ins in `tests/fixtures/gulf-comments.json`: hand-made
in the models' output shape, **not captured from the real models**.
The 24 comments in that file were written for the test, in Gulf,
Egyptian, Levantine, Maghrebi and Modern Standard Arabic, and no real
person wrote any of them. So the tests check the routing rules and the
wrapper (including two comments the rules get wrong, on purpose); they
do not measure how accurate the real models are on UAE comments.

To measure that, install the model pins, then run the same fixture
live and read `checkRouting`:

```
python3 -m venv .venv && .venv/bin/pip install -r py/requirements-models.txt
.venv/bin/camel_data -i dialectid-model26
ARABIC_NLP_PYTHON=$PWD/.venv/bin/python pnpm test   # offline set
```

then call `analyseComments(input)` with no `recorded` option and pass
the results to `checkRouting`. That number, not the offline one, is the
accuracy to quote. It has not been run in this round: no model
downloads were made.

## Input and output

In: `{ comments: [{ id, text }] }`. Out: see `src/schema.ts`.
